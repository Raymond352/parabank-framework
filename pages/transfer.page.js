// Transfer Funds. The amount is typed as text, cents with a point (verified 2026-12-19, P2).
export class TransferPage {
  constructor(page) {
    this.page = page;
    this.form = page.locator('#rightPanel #transferForm');
    this.amount = this.form.locator('#amount');
    this.fromSelect = this.form.locator('#fromAccountId');
    this.toSelect = this.form.locator('#toAccountId');
    this.transferButton = this.form.getByRole('button', { name: 'Transfer' });
    this.result = page.locator('#rightPanel #showResult');
    this.error = page.locator('#rightPanel #showError');
    // P1, read from the page on 2026-12-20: the confirmation is a heading, then "<amount> has been transferred from
    // account #<from> to account #<to>." with each value in its own element.
    this.resultTitle = this.result.getByRole('heading');
    this.amountResult = this.result.locator('#amountResult');
    this.fromResult = this.result.locator('#fromAccountIdResult');
    this.toResult = this.result.locator('#toAccountIdResult');
    // The two messages above the fields (found in P2, hidden until shown; both have the id "amount.errors", so the
    // class is used). Their wording is not asserted (N2).
    this.fieldError = page.locator('#rightPanel #showForm > p.error');
    // Whichever of the result, the error section or a field message is shown (the others are hidden).
    this.outcome = this.result.or(this.error).or(this.fieldError).filter({ visible: true });
  }

  async open() {
    await this.page.goto('transfer.htm');
    await this.form.waitFor({ state: 'visible' });
  }

  // Both lists are filled after the page has loaded, with the customer's accounts.
  async waitForAccounts(...numbers) {
    for (const number of numbers) {
      await this.fromSelect.locator('option', { hasText: number }).first().waitFor({ state: 'attached' });
      await this.toSelect.locator('option', { hasText: number }).first().waitFor({ state: 'attached' });
    }
  }

  // `amount` is text such as "25.50".
  async transfer(amount, fromNumber, toNumber) {
    await this.waitForAccounts(fromNumber, toNumber);
    await this.amount.fill(amount);
    await this.fromSelect.selectOption({ label: fromNumber });
    await this.toSelect.selectOption({ label: toNumber });
    await this.transferButton.click();
  }
}
