type Level = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';

/** Minimal timestamped logger; DEBUG output only when DEBUG_LOGS=true. */
function write(level: Level, message: string, meta?: unknown) {
  if (level === 'DEBUG' && process.env.DEBUG_LOGS !== 'true') return;
  const line = `[${new Date().toISOString()}] [${level}] ${message}`;
  const out = level === 'ERROR' ? console.error : level === 'WARN' ? console.warn : console.log;
  meta === undefined ? out(line) : out(line, meta);
}

export const logger = {
  info: (msg: string, meta?: unknown) => write('INFO', msg, meta),
  warn: (msg: string, meta?: unknown) => write('WARN', msg, meta),
  error: (msg: string, meta?: unknown) => write('ERROR', msg, meta),
  debug: (msg: string, meta?: unknown) => write('DEBUG', msg, meta),
};
