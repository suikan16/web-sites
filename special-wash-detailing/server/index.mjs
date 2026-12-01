import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.mjs';
import { createNotifier } from './notify.mjs';

const rootDir = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.env.PORT || 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be between 1 and 65535');
const notify = createNotifier(process.env);
const server = createServer(createApp({
  dataFile: resolve(rootDir, process.env.DATA_FILE || 'data/requests.json'),
  publicOrigin: process.env.PUBLIC_ORIGIN || undefined,
  notify,
}));
server.requestTimeout = 30_000;
server.headersTimeout = 10_000;
server.keepAliveTimeout = 5_000;
server.maxHeadersCount = 50;
const host = process.env.HOST || '127.0.0.1';
server.listen(port, host, () => {
  console.log(`Special Wash: http://${host}:${port}`);
  if (!notify.configured) console.log('Online requests are disabled until notification credentials are configured.');
});
server.on('error', error => { console.error('Server failed:', error.code || 'INTERNAL'); process.exitCode = 1; });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 35_000).unref();
});
