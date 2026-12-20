// Open New Account. The app offers the types CHECKING and SAVINGS, takes a minimum of $100.00 from an
// existing account, and has no amount field (verified 2026-12-19, P2).
export class OpenAccountPage {
  constructor(page) {
    this.page = page;
    this.form = page.locator('#rightPanel #openAccountForm');
    this.typeSelect = this.form.locator('#type');
    this.fromAccountSelect = this.form.locator('#fromAccountId');
    this.openButton = this.form.getByRole('button', { name: 'Open New Account' });
    this.result = page.locator('#rightPanel #openAccountResult');
    this.newAccountLink = this.result.locator('#newAccountId');
    this.error = page.locator('#rightPanel #openAccountError');
    // Whichever of the two sections is shown (both exist in the page, the other one is hidden).
    this.outcome = this.result.or(this.error).filter({ visible: true });
  }

  async open() {
    await this.page.goto('openaccount.htm');
    await this.form.waitFor({ state: 'visible' });
  }

  // The source accounts are loaded after the page; choosing one before they are there would fail.
  async waitForSourceAccounts() {
    await this.fromAccountSelect.locator('option').first().waitFor({ state: 'attached' });
  }

  // Opens an account of `type` (the text of the option, for example "SAVINGS"), paid from the account `fromNumber`.
  async openAccount(type, fromNumber) {
    await this.waitForSourceAccounts();
    await this.typeSelect.selectOption({ label: type });
    await this.fromAccountSelect.selectOption({ label: fromNumber });
    await this.openButton.click();
  }
}
