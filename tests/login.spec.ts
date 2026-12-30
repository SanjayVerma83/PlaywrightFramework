import { test, expect } from '../fixtures/test.fixture';
import { invalidLoginCases, uniqueEmail, validLoginCases } from '../utils/test-data.util';

// Do not record traces containing real account input.
test.use({ trace: 'off', video: 'off' });

test.describe('Valid login', () => {
  for (const data of validLoginCases) {
    test(`${data.id} | Login with valid credentials`, { tag: ['@auth', '@smoke', '@regression'] },
      async ({ homePage, loginPage, credentials }) => {
        await test.step('Perform login', async () => {
          await homePage.navigate();
          await homePage.clickSignupLogin();
          await loginPage.login(credentials);
        });
        await test.step('Verify successful login', async () => {
          await expect(homePage.logoutLink).toBeVisible();
        });
      });
  }
});

test.describe('Invalid login (data driven)', () => {
  for (const data of invalidLoginCases) {
    test(`${data.id} | Reject invalid credentials`, { tag: ['@public', '@regression'] },
      async ({ homePage, loginPage }) => {
        await test.step('Perform login with synthetic data', async () => {
          await homePage.navigate();
          await homePage.clickSignupLogin();
          await loginPage.login({ email: uniqueEmail(data.emailPrefix), password: data.password });
        });
        await test.step('Verify invalid login error', async () => {
          await expect(loginPage.loginError).toBeVisible();
          await expect(homePage.logoutLink).not.toBeVisible();
        });
      });
  }
});
