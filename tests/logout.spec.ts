import { test, expect } from '../fixtures/test.fixture';

test.use({ trace: 'off', video: 'off' });

test('LOGOUT-01 | Logout of a valid session', { tag: ['@auth', '@smoke', '@regression'] },
  async ({ homePage, loginPage, credentials, page }) => {
    await test.step('Establish authenticated session', async () => {
      await homePage.navigate();
      await homePage.clickSignupLogin();
      await loginPage.login(credentials);
      await expect(homePage.logoutLink).toBeVisible();
    });
    await test.step('Logout and verify login page', async () => {
      await homePage.clickLogout();
      await expect(page).toHaveURL(/\/login(?:[?#].*)?$/);
      await expect(loginPage.emailInput).toBeVisible();
      await expect(homePage.logoutLink).not.toBeVisible();
    });
  });
