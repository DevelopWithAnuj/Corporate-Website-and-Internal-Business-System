import { createApp } from '../src/app.js';

const noop = () => {};
export const silentLogger = {
  info: noop,
  warn: noop,
  error: noop,
  fatal: noop,
  debug: noop,
  trace: noop,
};

/** Starts the real app on a random local port for integration tests. */
export async function startTestServer() {
  const app = createApp({ logger: silentLogger });
  const server = await new Promise((resolve) => {
    const started = app.listen(0, '127.0.0.1', () => resolve(started));
  });
  const { port } = server.address();
  return {
    baseUrl: `http://127.0.0.1:${port}`,
    close: () =>
      new Promise((resolve, reject) => {
        server.closeAllConnections();
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  };
}
