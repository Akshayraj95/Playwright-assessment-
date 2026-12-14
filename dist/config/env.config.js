"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ADMIN_STORAGE_STATE = exports.env = exports.TEST_ENV = void 0;
const dotenv = __importStar(require("dotenv"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
/**
 * Environment-based configuration.
 *
 * The active environment is chosen with TEST_ENV (default: "qa") and its
 * values are loaded from config/env/.env.<TEST_ENV>. Anything already set in
 * the process environment (e.g. CI secrets) wins over the file.
 */
exports.TEST_ENV = (process.env.TEST_ENV ?? 'qa').toLowerCase();
const envFile = path.resolve(__dirname, 'env', `.env.${exports.TEST_ENV}`);
if (!fs.existsSync(envFile)) {
    throw new Error(`Unknown TEST_ENV "${exports.TEST_ENV}": expected config file ${envFile}. ` +
        `Available: ${fs
            .readdirSync(path.resolve(__dirname, 'env'))
            .filter((f) => f.startsWith('.env.') && f !== '.env.example')
            .map((f) => f.replace('.env.', ''))
            .join(', ')}`);
}
dotenv.config({ path: envFile });
function required(name) {
    const value = process.env[name];
    if (!value)
        throw new Error(`Missing required environment variable ${name} (TEST_ENV=${exports.TEST_ENV})`);
    return value;
}
function num(name, fallback) {
    const value = process.env[name];
    return value ? Number(value) : fallback;
}
function bool(name, fallback) {
    const value = process.env[name];
    return value === undefined ? fallback : value.toLowerCase() === 'true';
}
exports.env = {
    name: exports.TEST_ENV,
    /** Must end with "/" so relative paths such as "auth/login" resolve under /web/index.php/. */
    baseURL: required('BASE_URL').replace(/\/?$/, '/'),
    admin: {
        username: required('ADMIN_USERNAME'),
        password: required('ADMIN_PASSWORD'),
    },
    headless: bool('HEADLESS', true),
    slowMo: num('SLOW_MO', 0),
    retries: num('RETRIES', process.env.CI ? 2 : 1),
    workers: num('WORKERS', 2),
    timeouts: {
        test: num('TEST_TIMEOUT', 120_000),
        expect: num('EXPECT_TIMEOUT', 15_000),
        action: num('ACTION_TIMEOUT', 15_000),
        navigation: num('NAVIGATION_TIMEOUT', 45_000),
    },
};
/** Where the setup project saves the logged-in admin session. */
exports.ADMIN_STORAGE_STATE = path.resolve(__dirname, '..', '.auth', `admin.${exports.TEST_ENV}.json`);
//# sourceMappingURL=env.config.js.map