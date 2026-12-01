import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer, request as httpRequest } from 'node:http';
import { mkdtemp, mkdir, writeFile, readFile, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../server/app.mjs';
import { createNotifier } from '../server/notify.mjs';

const fixedNow = () => new Date('2026-12-01T06:00:00Z');
const booking = (extra = {}) => ({
  type: 'booking', serviceId: 'wash-hand', carClass: 'sedan',
  date: '2026-12-02', time: '10:00', name: 'Иван', phone: '+79991234567',
  comment: '', consent: true, website: '', ...extra,
});

async function fixture(t, options = {}) {
  const dir = await mkdtemp(join(tmpdir(), 'special-wash-server-'));
  const publicDir = join(dir, 'public');
  const sharedDir = join(dir, 'shared');
  const dataFile = join(dir, 'data', 'requests.json');
  await Promise.all([mkdir(publicDir), mkdir(sharedDir)]);
  await Promise.all([
    writeFile(join(publicDir, 'index.html'), '<!doctype html><h1>Special Wash</h1>'),
    writeFile(join(sharedDir, 'content.mjs'), 'export const content = "public";'),
    writeFile(join(sharedDir, 'core.mjs'), 'export const core = true;'),
    writeFile(join(dir, '.env'), 'BOT_TOKEN=private-secret'),
    writeFile(join(sharedDir, 'private.mjs'), 'private-secret'),
  ]);
  const app = createApp({ publicDir, sharedDir, dataFile, notify: async () => {},
    now: fixedNow, rateLimit: { max: 100, windowMs: 60_000 }, logger: { error() {} }, ...options });
  const server = createServer(app);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  t.after(async () => {
    await new Promise(resolve => { server.close(resolve); server.closeAllConnections(); });
    await rm(dir, { recursive: true, force: true });
  });
  return { base, dir, dataFile, app, server };
}

async function submit(base, payload, options = {}) {
  return fetch(`${base}/api/request`, {
    method: 'POST', headers: { 'content-type': 'application/json', ...options.headers },
    body: JSON.stringify(payload), signal: options.signal,
  });
}

test('invalid input returns field errors without creating a reservation', async t => {
  const { base, dataFile } = await fixture(t);
  const response = await submit(base, booking({ phone: '123', consent: false }));
  assert.equal(response.status, 400);
  const body = await response.json();
  assert.equal(body.ok, false);
  assert.ok(body.errors.phone);
  assert.ok(body.errors.consent);
  await assert.rejects(readFile(dataFile), { code: 'ENOENT' });
});

test('unconfigured notification returns 503 and leaves no reservation', async t => {
  const { base, dataFile } = await fixture(t, { notify: undefined });
  const response = await submit(base, booking());
  assert.equal(response.status, 503);
  assert.equal((await response.json()).ok, false);
  const availability = await (await fetch(`${base}/api/availability?date=2026-12-02&serviceId=wash-hand&carClass=sedan`)).json();
  assert.equal(availability.configured, false);
  await assert.rejects(readFile(dataFile), { code: 'ENOENT' });
});

test('a submitted booking persists before delivery and removes overlapping slots', async t => {
  let persistedBeforeDelivery = false;
  let dataFile;
  const f = await fixture(t, { notify: async request => {
    const stored = JSON.parse(await readFile(dataFile, 'utf8'));
    persistedBeforeDelivery = stored.requests.some(row => row.id === request.id);
  } });
  dataFile = f.dataFile;
  const response = await submit(f.base, booking());
  assert.equal(response.status, 201);
  const result = await response.json();
  assert.equal(result.ok, true);
  assert.ok(result.id);
  assert.equal(persistedBeforeDelivery, true);
  const availability = await (await fetch(`${f.base}/api/availability?date=2026-12-02&serviceId=wash-contactless&carClass=sedan`)).json();
  assert.equal(availability.configured, true);
  assert.equal(availability.slots.includes('10:00'), false);
  assert.equal(availability.slots.includes('10:30'), false);
  assert.equal(availability.slots.includes('11:00'), true);
});

test('concurrent overlapping requests reserve the bay only once', async t => {
  const { base, dataFile } = await fixture(t);
  const responses = await Promise.all([submit(base, booking()), submit(base, booking({ time: '10:30' }))]);
  assert.deepEqual(responses.map(r => r.status).sort(), [201, 409]);
  assert.equal(JSON.parse(await readFile(dataFile, 'utf8')).requests.length, 1);
});

for (const deliveryFails of [false, true]) {
  test(`slow delivery does not block availability or lose a later booking on ${deliveryFails ? 'rollback' : 'success'}`, async t => {
    let releaseDelivery;
    let deliveryStarted;
    const deliveryGate = new Promise(resolve => { releaseDelivery = resolve; });
    const started = new Promise(resolve => { deliveryStarted = resolve; });
    const { base, dataFile } = await fixture(t, { notify: async record => {
      if (record.time !== '10:00') return;
      deliveryStarted();
      await deliveryGate;
      if (deliveryFails) throw Object.assign(new Error('rejected'), { uncertain: false });
    } });
    const firstRequest = submit(base, booking());
    await started;
    let firstResponse;
    try {
      const availability = await fetch(`${base}/api/availability?date=2026-12-02&serviceId=wash-contactless&carClass=sedan`, { signal: AbortSignal.timeout(1000) });
      assert.equal(availability.status, 200);
      const { slots } = await availability.json();
      assert.equal(slots.includes('10:00'), false);
      assert.equal(slots.includes('10:30'), false);
      assert.equal(slots.includes('11:00'), true);
      const overlap = await submit(base, booking({ time: '10:30' }), { signal: AbortSignal.timeout(1000) });
      assert.equal(overlap.status, 409);
      const later = await submit(base, booking({ time: '11:00' }), { signal: AbortSignal.timeout(1000) });
      assert.equal(later.status, 201);
    } finally {
      releaseDelivery();
      firstResponse = await firstRequest;
    }
    assert.equal(firstResponse.status, deliveryFails ? 502 : 201);
    const { requests } = JSON.parse(await readFile(dataFile, 'utf8'));
    assert.equal(requests.length, deliveryFails ? 1 : 2);
    assert.ok(requests.find(record => record.time === '11:00').deliveredAt);
  });
}

test('stored reservations remain effective after creating a fresh app', async t => {
  const first = await fixture(t);
  assert.equal((await submit(first.base, booking())).status, 201);
  const second = await fixture(t, { dataFile: first.dataFile });
  assert.equal((await submit(second.base, booking({ time: '10:30' }))).status, 409);
});

test('definite delivery failure rolls back the booking and never reports success', async t => {
  const { base, dataFile } = await fixture(t, { notify: async () => {
    throw Object.assign(new Error('secret remote details'), { uncertain: false });
  } });
  const response = await submit(base, booking());
  assert.equal(response.status, 502);
  const body = await response.json();
  assert.equal(body.ok, false);
  assert.equal(JSON.stringify(body).includes('secret'), false);
  assert.deepEqual(JSON.parse(await readFile(dataFile, 'utf8')).requests, []);
});

test('uncertain delivery keeps the interval reserved and reports no success', async t => {
  const { base, dataFile } = await fixture(t, { notify: async () => { throw new Error('timeout'); } });
  assert.equal((await submit(base, booking())).status, 502);
  const state = JSON.parse(await readFile(dataFile, 'utf8'));
  assert.equal(state.requests[0].status, 'delivery_failed');
  assert.equal((await submit(base, booking())).status, 409);
});

test('certificate requests are delivered without consuming a booking slot', async t => {
  const { base } = await fixture(t);
  const response = await submit(base, {
    type: 'certificate', certificateMode: 'amount', amount: 3000, recipient: 'Анна',
    name: 'Иван', phone: '+79991234567', consent: true, website: '', comment: '',
  });
  assert.equal(response.status, 201);
  assert.equal((await submit(base, booking())).status, 201);
});

test('private paths and encoded backslash traversal cannot be served', async t => {
  const { base } = await fixture(t);
  assert.equal((await fetch(base)).status, 200);
  assert.equal((await fetch(`${base}/shared/content.mjs`)).status, 200);
  for (const path of ['/.env', '/data/requests.json', '/server/app.mjs', '/shared/private.mjs', '/%2e%2e%5c.env', '/shared%5cprivate.mjs']) {
    const response = await fetch(`${base}${path}`);
    assert.ok([400, 403, 404].includes(response.status), `${path}: ${response.status}`);
    assert.equal((await response.text()).includes('private-secret'), false);
  }
});

test('cross-origin, non-JSON, oversized and honeypot requests are rejected', async t => {
  const { base, dataFile } = await fixture(t);
  assert.equal((await submit(base, booking(), { headers: { origin: 'https://other.invalid' } })).status, 403);
  assert.equal((await submit(base, booking(), { headers: { 'content-type': 'text/plain' } })).status, 415);
  assert.equal((await submit(base, booking({ comment: 'x'.repeat(20_000) }))).status, 413);
  assert.equal((await submit(base, booking({ website: 'bot.example' }))).status, 400);
  await assert.rejects(readFile(dataFile), { code: 'ENOENT' });
});

test('oversized chunked bodies receive a 413 response without writing a reservation', async t => {
  const { base, dataFile } = await fixture(t);
  const status = await new Promise((resolve, reject) => {
    const req = httpRequest(`${base}/api/request`, { method: 'POST', headers: { 'content-type': 'application/json' } }, res => {
      res.resume();
      res.on('end', () => resolve(res.statusCode));
    });
    req.on('error', reject);
    req.write(JSON.stringify(booking({ comment: 'x'.repeat(20_000) })));
    req.end();
  });
  assert.equal(status, 413);
  await assert.rejects(readFile(dataFile), { code: 'ENOENT' });
});

test('a symlink inside the public directory cannot expose files outside it', async t => {
  const { base, dir } = await fixture(t);
  await mkdir(join(dir, 'private'));
  await writeFile(join(dir, 'private', 'secret.txt'), 'private-secret');
  await symlink(join(dir, 'private'), join(dir, 'public', 'leak'), process.platform === 'win32' ? 'junction' : 'dir');
  const response = await fetch(`${base}/leak/secret.txt`);
  assert.equal(response.status, 404);
  assert.equal((await response.text()).includes('private-secret'), false);
});

test('HTML permits its JSON-LD by hash while ordinary inline scripts stay blocked', async t => {
  const { base, dir } = await fixture(t);
  await writeFile(join(dir, 'public', 'schema.html'), '<!doctype html><script type="application/ld+json">{"@context":"https://schema.org","@type":"LocalBusiness","name":"Special Wash"}</script><script type="application/ld+json">{"@context":"https://schema.org","@type":"FAQPage"}</script><script>window.blocked = true;</script>');
  const response = await fetch(`${base}/schema.html`);
  assert.equal(response.status, 200);
  const scriptPolicy = response.headers.get('content-security-policy').split(';').find(directive => directive.trim().startsWith('script-src'));
  assert.ok(scriptPolicy.includes("'sha256-ptqsO2uHQrUQD4XkxXJa3ffbMGRT7i1k0nkVZK7h4Y0='"));
  assert.ok(scriptPolicy.includes("'sha256-/OiYe3/NQCICvwd+iO12T5AD6jK4/cwMEbK2nkomwZY='"));
  assert.equal(scriptPolicy.includes('vQA0r8CogPoaOaMjMdPB23BvKU6uBgvOz6Yk+EBCHh8='), false);
  assert.equal(scriptPolicy.includes('unsafe-inline'), false);
});

test('bounded rate limiting rejects repeated submissions', async t => {
  const { base } = await fixture(t, { rateLimit: { max: 2, windowMs: 60_000 } });
  assert.equal((await submit(base, booking({ phone: 'bad' }))).status, 400);
  assert.equal((await submit(base, booking({ phone: 'bad' }))).status, 400);
  const response = await submit(base, booking());
  assert.equal(response.status, 429);
  assert.ok(response.headers.get('retry-after'));
});

test('API responses disable caching and corrupted storage fails closed', async t => {
  const { base, dataFile } = await fixture(t);
  await mkdir(join(dataFile, '..'), { recursive: true });
  await writeFile(dataFile, '{broken');
  const response = await fetch(`${base}/api/availability?date=2026-12-02&serviceId=wash-hand&carClass=sedan`);
  assert.equal(response.status, 503);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
});

const telegramEnv = { TELEGRAM_BOT_TOKEN: '123456:example-token', TELEGRAM_CHAT_ID: '-100123456' };
const smtpEnv = { SMTP_HOST: 'smtp.example.invalid', SMTP_FROM: 'site@example.invalid', SMTP_TO: 'owner@example.invalid' };

test('Telegram acknowledges a plain-text request without exposing bot credentials in its content', async () => {
  let outbound;
  const notify = createNotifier(telegramEnv, { fetchImpl: async (url, options) => {
    outbound = { url, ...JSON.parse(options.body) };
    return { ok: true, json: async () => ({ ok: true, result: { message_id: 1 } }) };
  } });
  await notify({ ...booking(), id: 'test-id' });
  assert.equal(notify.configured, true);
  assert.equal(outbound.chat_id, '-100123456');
  assert.ok(outbound.text.includes('+79991234567'));
  assert.ok(outbound.text.includes('2026-12-02'));
  assert.equal(outbound.text.includes(telegramEnv.TELEGRAM_BOT_TOKEN), false);
  assert.equal(outbound.parse_mode, undefined);
});

test('a definite Telegram rejection falls back to actual SMTP acceptance', async () => {
  let delivered;
  const notify = createNotifier({ ...telegramEnv, ...smtpEnv }, {
    fetchImpl: async () => ({ ok: false, status: 400, json: async () => ({ ok: false }) }),
    createTransport: settings => ({ sendMail: async mail => {
      assert.equal(settings.requireTLS, true);
      delivered = mail;
      return { accepted: ['owner@example.invalid'] };
    } }),
  });
  await notify({ ...booking(), id: 'test-id' });
  assert.equal(delivered.to, 'owner@example.invalid');
  assert.ok(delivered.text.includes('Иван'));
  assert.equal(delivered.disableFileAccess, true);
});

test('SMTP rejection and absent credentials cannot produce a successful notifier result', async () => {
  const empty = createNotifier({});
  assert.equal(empty.configured, false);
  await assert.rejects(empty({ ...booking(), id: 'test-id' }));
  const notify = createNotifier({ ...smtpEnv, DELIVERY_MODE: 'email' }, {
    createTransport: () => ({ sendMail: async () => ({ accepted: [], rejected: ['owner@example.invalid'] }) }),
  });
  await assert.rejects(notify({ ...booking(), id: 'test-id' }), error => error.uncertain === false);
});

test('a network timeout is classified as uncertain so it cannot free a possibly accepted booking', async () => {
  const notify = createNotifier(telegramEnv, { fetchImpl: async () => { throw new Error('timeout'); } });
  await assert.rejects(notify({ ...booking(), id: 'test-id' }), error => error.uncertain === true);
});

test('both mode attempts both channels and accepts the request when one confirms delivery', async () => {
  let emailSent = false;
  const notify = createNotifier({ ...telegramEnv, ...smtpEnv, DELIVERY_MODE: 'both' }, {
    fetchImpl: async () => { throw new Error('timeout'); },
    createTransport: () => ({ sendMail: async () => { emailSent = true; return { accepted: ['owner@example.invalid'] }; } }),
  });
  await notify({ ...booking(), id: 'test-id' });
  assert.equal(emailSent, true);
});
