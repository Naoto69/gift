type LoggerPayload = Record<string, unknown>;

function log(level: "info" | "warn" | "error", message: string, payload?: LoggerPayload) {
  const line = payload ? { level, message, ...payload } : { level, message };
  console[level](JSON.stringify(line));
}

export const logger = {
  info(message: string, payload?: LoggerPayload) {
    log("info", message, payload);
  },
  warn(message: string, payload?: LoggerPayload) {
    log("warn", message, payload);
  },
  error(message: string, payload?: LoggerPayload) {
    log("error", message, payload);
  },
};
