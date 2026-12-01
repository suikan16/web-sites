import { business, services, carClasses } from '../shared/content.mjs';

function deliveryError(uncertain) {
  return Object.assign(new Error('Notification delivery failed'), { uncertain });
}

function notificationText(request) {
  const serviceName = services.find(item => item.id === request.serviceId)?.name || request.serviceId;
  const className = carClasses.find(item => item.id === request.carClass)?.name || request.carClass;
  const rows = [
    business.name,
    request.type === 'booking' ? 'Новая заявка на запись (требуется подтверждение)' : 'Заявка на подарочный сертификат',
    `Номер: ${request.id}`,
    `Имя: ${request.name}`,
    `Телефон: ${request.phone}`,
  ];
  if (request.type === 'booking') {
    rows.push(`Услуга: ${serviceName}`, `Автомобиль: ${className}`,
      `Дата и время: ${request.date}, ${request.time} (Москва)`, `Длительность: ${request.duration || 0} мин.`);
    if (request.address) rows.push(`Адрес выезда: ${request.address}`);
  } else {
    rows.push(request.certificateMode === 'amount' ? `Номинал: ${request.amount} ₽` : `Услуга: ${serviceName}`);
    if (request.recipient) rows.push(`Получатель: ${request.recipient}`);
  }
  rows.push('Согласие на обработку данных: получено');
  if (request.comment) rows.push(`Комментарий: ${request.comment}`);
  // Telegram accepts at most 4096 characters; keep room for Unicode and future labels.
  return rows.join('\n').slice(0, 3500);
}

/** Injectable boundaries keep tests offline; actual sends always require configured credentials. */
export function createNotifier(env = process.env, { fetchImpl = globalThis.fetch, createTransport, timeoutMs = 10_000 } = {}) {
  const mode = env.DELIVERY_MODE || 'telegram';
  const telegramReady = /^\d+:[\w-]+$/.test(env.TELEGRAM_BOT_TOKEN || '') &&
    /^(?:-?\d+|@[A-Za-z0-9_]{5,})$/.test(env.TELEGRAM_CHAT_ID || '');
  const port = Number(env.SMTP_PORT || 587);
  const smtpReady = Boolean(env.SMTP_HOST && env.SMTP_FROM && env.SMTP_TO) &&
    !/[\r\n]/.test(`${env.SMTP_HOST}${env.SMTP_FROM}${env.SMTP_TO}`) &&
    Number.isInteger(port) && port > 0 && port <= 65535 && Boolean(env.SMTP_USER) === Boolean(env.SMTP_PASS);
  let transport;

  async function telegram(request) {
    let response;
    let data;
    try {
      response = await fetchImpl(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: notificationText(request), link_preview_options: { is_disabled: true } }),
        signal: AbortSignal.timeout(timeoutMs), redirect: 'error',
      });
      data = await response.json();
    } catch { throw deliveryError(true); }
    if (!response.ok || data.ok !== true) {
      // An explicit Bot API rejection is a definite failure; an unreadable reply is uncertain.
      throw deliveryError(data.ok !== false);
    }
    return 'telegram';
  }

  async function email(request) {
    try {
      if (!transport) {
        const factory = createTransport || (await import('nodemailer')).default.createTransport;
        transport = factory({
          host: env.SMTP_HOST, port, secure: env.SMTP_SECURE === 'true', requireTLS: env.SMTP_SECURE !== 'true',
          ...(env.SMTP_USER ? { auth: { user: env.SMTP_USER, pass: env.SMTP_PASS } } : {}),
          connectionTimeout: timeoutMs, greetingTimeout: timeoutMs, socketTimeout: timeoutMs,
          tls: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
          disableFileAccess: true, disableUrlAccess: true,
        });
      }
      const result = await transport.sendMail({
        from: env.SMTP_FROM, to: env.SMTP_TO,
        subject: `${business.shortName}: ${request.type === 'booking' ? 'запись' : 'сертификат'} ${request.id}`,
        text: notificationText(request), disableFileAccess: true, disableUrlAccess: true,
      });
      if (!Array.isArray(result.accepted) || result.accepted.length === 0) throw deliveryError(false);
      return 'email';
    } catch (error) {
      if (typeof error.uncertain === 'boolean') throw error;
      const definite = Number(error.responseCode) >= 400 || ['EAUTH', 'ENOTFOUND', 'ECONNREFUSED', 'ERR_MODULE_NOT_FOUND'].includes(error.code);
      throw deliveryError(!definite);
    }
  }

  const channels = mode === 'email' ? (smtpReady ? [email] : [])
    : ['telegram', 'both'].includes(mode) ? [telegramReady && telegram, smtpReady && email].filter(Boolean) : [];
  const notify = async request => {
    if (!channels.length) throw deliveryError(false);
    if (mode === 'both') {
      const results = await Promise.allSettled(channels.map(channel => channel(request)));
      if (results.some(result => result.status === 'fulfilled')) return;
      throw deliveryError(results.some(result => result.reason?.uncertain !== false));
    }
    let uncertain = false;
    for (const channel of channels) {
      try { await channel(request); return; }
      catch (error) { uncertain ||= error.uncertain !== false; }
    }
    throw deliveryError(uncertain);
  };
  notify.configured = channels.length > 0;
  return notify;
}
