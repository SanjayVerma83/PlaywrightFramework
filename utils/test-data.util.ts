import { randomUUID } from 'node:crypto';
import loginData from '../test-data/login-data.json';
import signupData from '../test-data/signup-data.json';

export const validLoginCases = loginData.valid;
export const invalidLoginCases = loginData.invalid;
export const signupCases = signupData;

// Different address per test, retry, process and Jenkins build. Never use a real email domain.
export function uniqueEmail(prefix: string): string {
  return `${prefix}-${randomUUID()}@example.invalid`;
}
