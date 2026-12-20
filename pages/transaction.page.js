// Transaction Details (opened by clicking a transaction on the activity page, P5). The page is plain HTML
// with a heading "Transaction Details" and rows "Transaction ID", "Date", "Description", "Type" and "Amount".
export class TransactionPage {
  constructor(page) {
    this.page = page;
    this.heading = page.locator('#rightPanel').getByRole('heading', { name: 'Transaction Details' });
    this.amount = this.valueOf('Amount:');
    this.type = this.valueOf('Type:');
  }

  valueOf(label) {
    return this.page.locator('#rightPanel tr').filter({ has: this.page.locator('b', { hasText: label }) }).locator('td').nth(1);
  }
}
