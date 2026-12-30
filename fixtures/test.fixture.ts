import { test as base } from '@playwright/test';
import { HomePage } from '../pages/home.page';
import { LoginPage } from '../pages/login.page';
import { SignUpPage } from '../pages/signup.page';
import { getTestCredentials, type Credentials } from '../config/environment';

interface FrameworkFixtures {
  homePage: HomePage;
  loginPage: LoginPage;
  signUpPage: SignUpPage;
  credentials: Credentials;
}

// Playwright creates a fresh browser context/page for every test and closes it automatically.
export const test = base.extend<FrameworkFixtures>({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  signUpPage: async ({ page }, use) => {
    await use(new SignUpPage(page));
  },
  credentials: async ({}, use) => {
    await use(getTestCredentials());
  },
});

export { expect } from '@playwright/test';
