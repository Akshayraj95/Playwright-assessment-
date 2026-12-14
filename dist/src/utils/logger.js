"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
/** Minimal timestamped logger; DEBUG output only when DEBUG_LOGS=true. */
function write(level, message, meta) {
    if (level === 'DEBUG' && process.env.DEBUG_LOGS !== 'true')
        return;
    const line = `[${new Date().toISOString()}] [${level}] ${message}`;
    const out = level === 'ERROR' ? console.error : level === 'WARN' ? console.warn : console.log;
    meta === undefined ? out(line) : out(line, meta);
}
exports.logger = {
    info: (msg, meta) => write('INFO', msg, meta),
    warn: (msg, meta) => write('WARN', msg, meta),
    error: (msg, meta) => write('ERROR', msg, meta),
    debug: (msg, meta) => write('DEBUG', msg, meta),
};
//# sourceMappingURL=logger.js.map