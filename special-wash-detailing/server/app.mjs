import { randomUUID, createHash } from 'node:crypto';
import { readFile, writeFile, rename, mkdir, realpath, stat, unlink } from 'node:fs/promises';
import { dirname, join, relative, isAbsolute, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateRequest, getAvailableSlots, getDuration } from '../shared/core.mjs';
import { services, carClasses } from '../shared/content.mjs';

const rootDir = fileURLToPath(new URL('../', import.meta.url));
const MAX_BODY_BYTES = 16_384;
const mimeTypes = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

class HttpError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

function sendJson(res, status, value) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(value));
}

function contentPolicy(scriptHashes = []) {
  return `default-src 'self'; script-src 'self'${scriptHashes.length ? ` ${scriptHashes.join(' ')}` : ''}; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src https://yandex.ru https://yandex.com; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`;
}

function securityHeaders(res) {
  res.setHeader('x-content-type-options', 'nosniff');
  res.setHeader('x-frame-options', 'DENY');
  res.setHeader('referrer-policy', 'strict-origin-when-cross-origin');
  res.setHeader('permissions-policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('content-security-policy', contentPolicy());
}

function rateLimiter({ max = 10, windowMs = 60_000, maxKeys = 5_000 } = {}) {
  const entries = new Map();
  return (key, time) => {
    // Prune expired keys and cap memory even if many distinct clients connect.
    for (const [ip, item] of entries) if (item.until <= time) entries.delete(ip);
    let entry = entries.get(key);
    if (!entry) {
      if (entries.size >= maxKeys) entries.delete(entries.keys().next().value);
      entry = { count: 0, until: time + windowMs };
      entries.set(key, entry);
    }
    entry.count++;
    return entry.count > max ? Math.max(1, Math.ceil((entry.until - time) / 1000)) : 0;
  };
}

async function readJsonBody(req) {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) {
    throw new HttpError(415, 'Отправьте данные в формате JSON.');
  }
  if (Number(req.headers['content-length'] || 0) > MAX_BODY_BYTES) {
    req.resume();
    throw new HttpError(413, 'Слишком большой объём данных.');
  }
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > MAX_BODY_BYTES) throw new HttpError(413, 'Слишком большой объём данных.');
    chunks.push(chunk);
  }
  let value;
  try { value = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new HttpError(400, 'Не удалось прочитать данные формы.'); }
  if (!value || Array.isArray(value) || typeof value !== 'object') throw new HttpError(400, 'Проверьте данные формы.');
  return value;
}

// Store only the supported fields, never arbitrary object keys from a request.
function cleanPayload(payload) {
  const keys = ['type', 'serviceId', 'carClass', 'date', 'time', 'name', 'phone', 'comment',
    'address', 'certificateMode', 'recipient'];
  const result = {};
  for (const key of keys) if (typeof payload[key] === 'string') result[key] = payload[key].trim();
  if (payload.type === 'certificate' && payload.certificateMode === 'amount') result.amount = Number(payload.amount);
  result.consent = true;
  return result;
}

async function readStore(dataFile) {
  let data;
  try { data = await readFile(dataFile, 'utf8'); }
  catch (error) {
    if (error.code === 'ENOENT') return { version: 1, requests: [] };
    throw error;
  }
  const state = JSON.parse(data);
  if (state.version !== 1 || !Array.isArray(state.requests)) throw new Error('Invalid booking storage');
  for (const item of state.requests) {
    if (!item || typeof item !== 'object' || typeof item.id !== 'string' || !['booking', 'certificate'].includes(item.type)) {
      throw new Error('Invalid stored request');
    }
    if (item.type === 'booking' && (!/^\d{4}-\d{2}-\d{2}$/.test(item.date || '') ||
      !/^\d{2}:\d{2}$/.test(item.time || '') || !Number.isFinite(item.duration) || item.duration <= 0)) {
      throw new Error('Invalid stored interval');
    }
  }
  return state;
}

async function writeStore(dataFile, state) {
  await mkdir(dirname(dataFile), { recursive: true, mode: 0o700 });
  const temporary = `${dataFile}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporary, `${JSON.stringify(state, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
    await rename(temporary, dataFile);
  } finally {
    await unlink(temporary).catch(error => { if (error.code !== 'ENOENT') throw error; });
  }
}

function isWithin(root, path) {
  const rel = relative(root, path);
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel));
}

async function staticFile(req, res, pathname, publicDir, sharedDir) {
  if (pathname.includes('\\') || /[\x00-\x1f\x7f:]/.test(pathname) ||
    pathname.split('/').some(part => part.startsWith('.'))) throw new HttpError(404, 'Страница не найдена.');
  let base = publicDir;
  let filename;
  if (pathname.startsWith('/shared/')) {
    if (!['/shared/content.mjs', '/shared/core.mjs'].includes(pathname)) throw new HttpError(404, 'Страница не найдена.');
    base = sharedDir;
    filename = join(base, pathname.slice('/shared/'.length));
  } else {
    filename = join(base, pathname.endsWith('/') ? `${pathname}index.html` : pathname);
  }
  try {
    const root = await realpath(base);
    let resolved;
    try { resolved = await realpath(filename); }
    catch (error) {
      if (error.code !== 'ENOENT' || extname(filename)) throw error;
      resolved = await realpath(`${filename}.html`);
    }
    if (!isWithin(root, resolved)) throw new HttpError(404, 'Страница не найдена.');
    const info = await stat(resolved);
    const contentType = mimeTypes[extname(resolved).toLowerCase()];
    if (!info.isFile() || !contentType) throw new HttpError(404, 'Страница не найдена.');
    const data = await readFile(resolved);
    if (contentType.startsWith('text/html')) {
      const hashes = [];
      // These pages contain trusted structured data. Permit only their exact JSON-LD blocks.
      const html = data.toString('utf8').replace(/\r\n?/g, '\n');
      for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
        if (/(?:^|\s)type\s*=\s*(["'])application\/ld\+json\1(?:\s|$)/i.test(match[1])) {
          hashes.push(`'sha256-${createHash('sha256').update(match[2]).digest('base64')}'`);
        }
      }
      res.setHeader('content-security-policy', contentPolicy([...new Set(hashes)]));
    }
    res.writeHead(200, {
      'content-type': contentType, 'content-length': data.length,
      'cache-control': contentType.startsWith('text/') ? 'no-cache' : 'public, max-age=3600',
    });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch (error) {
    if (['ENOENT', 'ENOTDIR', 'EACCES'].includes(error.code)) throw new HttpError(404, 'Страница не найдена.');
    throw error;
  }
}

/** One server process owns the JSON store. Pending and uncertain deliveries hold the bay.
 * An administrator resolves a request by setting status to confirmed/cancelled in the file.
 * There is intentionally no automatic expiry that could silently overbook a confirmed visit.
 */
export function createApp({
  publicDir = join(rootDir, 'public'), sharedDir = join(rootDir, 'shared'),
  dataFile = join(rootDir, 'data', 'requests.json'), notify,
  now = () => new Date(), rateLimit, publicOrigin, logger = console,
} = {}) {
  dataFile = resolve(dataFile);
  publicDir = resolve(publicDir);
  sharedDir = resolve(sharedDir);
  if (isWithin(publicDir, dataFile) || isWithin(sharedDir, dataFile)) throw new Error('Booking storage must be outside public directories');
  if (publicOrigin) publicOrigin = new URL(publicOrigin).origin;
  const configured = typeof notify === 'function' && notify.configured !== false;
  const limitPost = rateLimiter(rateLimit);
  const limitRead = rateLimiter({ max: 120 });
  let pending = Promise.resolve();
  const serialize = task => {
    const next = pending.then(task, task);
    pending = next.catch(() => {});
    return next;
  };

  async function handle(req, res) {
    securityHeaders(res);
    let pathname;
    let url;
    try {
      if (!req.url?.startsWith('/') || req.url.startsWith('//')) throw new Error();
      url = new URL(req.url, 'http://localhost');
      pathname = decodeURIComponent(url.pathname);
    } catch { throw new HttpError(400, 'Некорректный адрес.'); }

    if (pathname.startsWith('/api/')) {
      res.setHeader('cache-control', 'no-store');
      const currentTime = now();
      const delay = (req.method === 'POST' ? limitPost : limitRead)(req.socket.remoteAddress || 'unknown', currentTime.getTime());
      if (delay) {
        res.setHeader('retry-after', delay);
        throw new HttpError(429, 'Слишком много запросов. Попробуйте чуть позже.');
      }
      if (pathname === '/api/availability' && req.method === 'GET') {
        const date = url.searchParams.get('date') || '';
        const serviceId = url.searchParams.get('serviceId') || '';
        const carClass = url.searchParams.get('carClass') || '';
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !services.some(item => item.id === serviceId) || !carClasses.some(item => item.id === carClass)) {
          throw new HttpError(400, 'Выберите дату, услугу и класс автомобиля.');
        }
        const slots = await serialize(async () => {
          const state = await readStore(dataFile);
          return getAvailableSlots({ date, serviceId, carClass, bookings: state.requests.filter(item => item.type === 'booking'), now: currentTime });
        });
        sendJson(res, 200, { slots, configured });
        return;
      }
      if (pathname === '/api/request' && req.method === 'POST') {
        const origin = req.headers.origin;
        const expectedOrigin = publicOrigin || `${req.socket.encrypted ? 'https' : 'http'}://${req.headers.host}`;
        if ((origin && origin !== expectedOrigin) || req.headers['sec-fetch-site'] === 'cross-site') {
          throw new HttpError(403, 'Отправка с другого сайта запрещена.');
        }
        const input = await readJsonBody(req);
        const errors = validateRequest(input, currentTime);
        if (input.website) errors.website = 'Не удалось отправить форму.';
        if (Object.keys(errors).length) throw new HttpError(400, 'Проверьте поля формы.', errors);
        if (!configured) throw new HttpError(503, 'Онлайн-заявки пока недоступны. Позвоните нам, чтобы записаться.');

        const record = await serialize(async () => {
          const state = await readStore(dataFile);
          const payload = cleanPayload(input);
          if (payload.type === 'booking') {
            const slots = getAvailableSlots({ ...payload, bookings: state.requests.filter(item => item.type === 'booking'), now: now() });
            if (!slots.includes(payload.time)) throw new HttpError(409, 'Это время уже занято или недоступно. Выберите другой слот.', { time: 'Обновите список свободного времени.' });
          }
          const record = {
            ...payload, id: randomUUID(), status: 'pending', createdAt: now().toISOString(),
            ...(payload.type === 'booking' ? { duration: getDuration(payload.serviceId, payload.carClass) } : {}),
          };
          state.requests.push(record);
          await writeStore(dataFile, state);
          return record;
        });
        // The persisted reservation protects the bay while network delivery runs outside the store lock.
        try {
          await notify(record);
        } catch (error) {
          await serialize(async () => {
            const state = await readStore(dataFile);
            if (error.uncertain === false) state.requests = state.requests.filter(item => item.id !== record.id);
            else {
              const stored = state.requests.find(item => item.id === record.id);
              if (!stored) throw new Error('Pending request not found');
              stored.status = 'delivery_failed';
              stored.deliveryUncertain = true;
            }
            await writeStore(dataFile, state);
          });
          logger.error?.('Request notification failed', { id: record.id, uncertain: error.uncertain !== false });
          throw new HttpError(502, error.uncertain === false
            ? 'Не удалось передать заявку. Попробуйте позже или позвоните нам.'
            : 'Доставку заявки не удалось подтвердить. Пожалуйста, позвоните нам для проверки записи.');
        }
        await serialize(async () => {
          const state = await readStore(dataFile);
          const stored = state.requests.find(item => item.id === record.id);
          if (!stored) throw new Error('Pending request not found');
          stored.deliveredAt = now().toISOString();
          // A write failure here must not cause another slot to be offered: the initial reservation is durable.
          await writeStore(dataFile, state);
        });
        sendJson(res, 201, { ok: true, id: record.id,
          message: record.type === 'booking' ? 'Заявка отправлена. Администратор позвонит и подтвердит запись.' : 'Заявка на сертификат отправлена. Мы свяжемся с вами для оформления.' });
        return;
      }
      if (['/api/request', '/api/availability'].includes(pathname)) {
        res.setHeader('allow', pathname === '/api/request' ? 'POST' : 'GET');
        throw new HttpError(405, 'Метод не поддерживается.');
      }
      throw new HttpError(404, 'Адрес не найден.');
    }
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.setHeader('allow', 'GET, HEAD');
      throw new HttpError(405, 'Метод не поддерживается.');
    }
    await staticFile(req, res, pathname, publicDir, sharedDir);
  }

  return (req, res) => {
    handle(req, res).catch(error => {
      if (res.headersSent) { res.destroy(); return; }
      const status = error instanceof HttpError ? error.status : 503;
      if (!(error instanceof HttpError)) logger.error?.('Request processing failed', { code: error.code || 'INTERNAL' });
      sendJson(res, status, { ok: false, message: error instanceof HttpError ? error.message : 'Сервис временно недоступен. Позвоните нам.', ...(error.errors ? { errors: error.errors } : {}) });
    });
  };
}
