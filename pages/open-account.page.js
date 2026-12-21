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
    this.confirmation = this.result.getByRole('heading', { level: 1 });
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

  // P3: the value the form sends for a type (the value of its option), for example the one of "SAVINGS".
  async typeValue(type) {
    const value = await this.typeSelect.locator('option', { hasText: type }).getAttribute('value');
    if (value === null) throw new Error(`The type list has no value for ${type}.`);
    return value;
  }

  // The new account number shown with the confirmation. Waits until it is visible, at most 10 s (a locator time
  // limit, not a wait), so that an error from the app fails the test quickly.
  async shownNumber() {
    await this.newAccountLink.waitFor({ state: 'visible', timeout: 10_000 });
    return (await this.newAccountLink.innerText()).trim();
  }

  // Opens an account of `type` (the text of the option, for example "SAVINGS"), paid from the account `fromNumber`.
  async openAccount(type, fromNumber) {
    await this.waitForSourceAccounts();
    await this.typeSelect.selectOption({ label: type });
    await this.fromAccountSelect.selectOption({ label: fromNumber });
    await this.openButton.click();
  }
}
