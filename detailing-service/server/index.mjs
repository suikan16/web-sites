import { createServer } from './app.mjs';
const port = Number(process.env.PORT || 4317);
createServer().listen(port, '127.0.0.1', () =>
	console.log(`Детейлинг-Сервис: http://127.0.0.1:${port}`),
);
