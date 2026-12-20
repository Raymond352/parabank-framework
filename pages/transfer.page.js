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
    // Whichever of the two sections is shown (both exist in the page, the other one is hidden).
    this.outcome = this.result.or(this.error).filter({ visible: true });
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
