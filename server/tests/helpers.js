const noop = () => {};
export const silentLogger = {
  info: noop,
  warn: noop,
  error: noop,
  fatal: noop,
  debug: noop,
  trace: noop,
};
