import { type Locator, type Page } from '@playwright/test';

export class SignUpPage {
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly signupButton: Locator;
  readonly accountInformation: Locator;
  readonly accountName: Locator;
  readonly accountEmail: Locator;

  constructor(page: Page) {
    this.nameInput = page.getByTestId('signup-name');
    this.emailInput = page.getByTestId('signup-email');
    this.signupButton = page.getByTestId('signup-button');
    this.accountInformation = page.getByText('Enter Account Information', { exact: true });
    this.accountName = page.getByTestId('name');
    this.accountEmail = page.getByTestId('email');
  }

  async startSignup(name: string, email: string): Promise<void> {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
    await this.signupButton.click();
  }
}
