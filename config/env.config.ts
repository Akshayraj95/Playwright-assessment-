import * as dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Environment-based configuration.
 *
 * The active environment is chosen with TEST_ENV (default: "qa") and its
 * values are loaded from config/env/.env.<TEST_ENV>. Anything already set in
 * the process environment (e.g. CI secrets) wins over the file.
 */
export const TEST_ENV = (process.env.TEST_ENV ?? 'qa').toLowerCase();

const envFile = path.resolve(__dirname, 'env', `.env.${TEST_ENV}`);
if (!fs.existsSync(envFile)) {
  throw new Error(
    `Unknown TEST_ENV "${TEST_ENV}": expected config file ${envFile}. ` +
      `Available: ${fs
        .readdirSync(path.resolve(__dirname, 'env'))
        .filter((f) => f.startsWith('.env.') && f !== '.env.example')
        .map((f) => f.replace('.env.', ''))
        .join(', ')}`,
  );
}
dotenv.config({ path: envFile });

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable ${name} (TEST_ENV=${TEST_ENV})`);
  return value;
}

function num(name: string, fallback: number): number {
  const value = process.env[name];
  return value ? Number(value) : fallback;
}

function bool(name: string, fallback: boolean): boolean {
  const value = process.env[name];
  return value === undefined ? fallback : value.toLowerCase() === 'true';
}

export const env = {
  name: TEST_ENV,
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
} as const;

/** Where the setup project saves the logged-in admin session. */
export const ADMIN_STORAGE_STATE = path.resolve(__dirname, '..', '.auth', `admin.${TEST_ENV}.json`);
