import { type Locator, type Page } from '@playwright/test';

export class HomePage {
  readonly signupLoginLink: Locator;
  readonly logoutLink: Locator;

  constructor(private readonly page: Page) {
    this.signupLoginLink = page.getByRole('link', { name: 'Signup / Login' });
    this.logoutLink = page.locator('a[href="/logout"]');
  }

  async navigate(): Promise<void> {
    await this.page.goto('/', { waitUntil: 'domcontentloaded' });
  }

  async clickSignupLogin(): Promise<void> {
    await this.signupLoginLink.click();
  }

  async clickLogout(): Promise<void> {
    await this.logoutLink.click();
  }
}
