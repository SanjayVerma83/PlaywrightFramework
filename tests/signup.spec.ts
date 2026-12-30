import { test, expect } from '../fixtures/test.fixture';
import { signupCases, uniqueEmail } from '../utils/test-data.util';

test.describe('Signup initiation (data driven)', () => {
  for (const data of signupCases) {
    test(`${data.id} | Open account information form`, { tag: ['@public', '@regression'] },
      async ({ homePage, signUpPage, page }) => {
        const email = uniqueEmail('signup');
        await test.step('Submit name and unique email', async () => {
          await homePage.navigate();
          await homePage.clickSignupLogin();
          await signUpPage.startSignup(data.name, email);
        });
        await test.step('Verify account information form and prefilled values', async () => {
          await expect(page).toHaveURL(/\/signup(?:[?#].*)?$/);
          await expect(signUpPage.accountInformation).toBeVisible();
          await expect(signUpPage.accountName).toHaveValue(data.name);
          await expect(signUpPage.accountEmail).toHaveValue(email);
        });
        // This matches the original signup initiation; no permanent account is created.
      });
  }
});
