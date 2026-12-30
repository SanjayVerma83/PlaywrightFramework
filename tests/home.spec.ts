import { test, expect } from '../fixtures/test.fixture';

test('HOME-01 | Navigate to Signup / Login', { tag: ['@public', '@smoke', '@regression'] },
  async ({ homePage, loginPage, page }) => {
    await test.step('Open home and navigate to login', async () => {
      await homePage.navigate();
      await homePage.clickSignupLogin();
    });

    await test.step('Verify login screen', async () => {
      await expect(page).toHaveURL(/\/login(?:[?#].*)?$/);
      await expect(loginPage.emailInput).toBeVisible();
    });
  });
