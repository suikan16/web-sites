import { createApp } from './app.mjs';

const port = Number(process.env.PORT || 4326);
const server = createApp();
server.listen(port, '127.0.0.1', () =>
	console.log(`Виктория: http://127.0.0.1:${port}/viktoriya/`),
);
server.on('error', (error) => {
	console.error(error.message);
	process.exitCode = 1;
});
