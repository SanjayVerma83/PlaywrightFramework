import dotenv from 'dotenv';

dotenv.config({ quiet: true });

function booleanEnv(name: string, fallback: boolean): boolean {
  const value = process.env[name];
  if (value === undefined || value === '') return fallback;
  if (value === 'true') return true;
  if (value === 'false') return false;
  throw new Error(`${name} must be true or false.`);
}

function positiveIntegerEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new Error(`${name} must be a positive integer.`);
  }
  return value;
}

const baseURL = new URL(process.env.BASE_URL || 'https://automationexercise.com/');
if (!['http:', 'https:'].includes(baseURL.protocol) || baseURL.username || baseURL.password) {
  throw new Error('BASE_URL must be an HTTP(S) URL without credentials.');
}

export const env = {
  baseURL: baseURL.href,
  ci: booleanEnv('CI', false),
  headless: booleanEnv('HEADLESS', true),
  workers: positiveIntegerEnv('WORKERS', process.env.CI === 'true' ? 1 : 2),
  chromiumExecutable: process.env.CHROMIUM_EXECUTABLE_PATH || undefined,
};

export interface Credentials {
  email: string;
  password: string;
}

export function getTestCredentials(): Credentials {
  const email = process.env.TEST_EMAIL;
  const password = process.env.TEST_PASSWORD;
  if (!email?.trim() || !password) {
    throw new Error('Authenticated tests require TEST_EMAIL and TEST_PASSWORD. Configure a dedicated test account in .env or Jenkins credentials, or run npm run test:public.');
  }
  return { email: email.trim(), password };
}
