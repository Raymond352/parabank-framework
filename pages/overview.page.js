export class OverviewPage {
  constructor(page) {
    this.page = page;
    // Identifies Accounts Overview (heading "Accounts Overview"). It identifies the page, it is not a requirement.
    this.accountTable = page.locator('#rightPanel #accountTable');
    this.bodyRows = this.accountTable.locator('tbody tr');
    // V1: the app adds the Total row last, with the word "Total" in bold in its first cell.
    this.totalRow = this.bodyRows.filter({ has: page.locator('td:first-child b', { hasText: /^Total$/ }) });
  }

  async open() {
    await this.page.goto('overview.htm');
  }

  // The link on an account number. Account rows are the only rows that hold a link (V1).
  accountLink(number) {
    return this.accountTable.getByRole('link', { name: number, exact: true });
  }

  /**
   * Reads the table once it has finished loading (the Total row is shown). V1: an account row is a body row
   * whose first cell holds a link, the Total row is the one whose first cell is "Total". A row that is
   * neither is returned in `unclassified` (never skipped), so the test can fail on it.
   * Returns { accounts: [{ number, balanceText, availableText }], totalText, unclassified: [text] }.
   */
  async readTable() {
    await this.totalRow.first().waitFor({ state: 'visible' });
    const rows = await this.bodyRows.all();
    const accounts = [];
    const unclassified = [];
    let totalText = null;
    for (const row of rows) {
      const cells = (await row.locator('td').allInnerTexts()).map((text) => text.trim());
      const hasLink = (await row.locator('td:first-child a').count()) === 1;
      const isTotal = !hasLink && cells[0] === 'Total';
      if (hasLink && cells.length === 3) {
        accounts.push({ number: cells[0], balanceText: cells[1], availableText: cells[2] });
      } else if (isTotal && totalText === null) {
        totalText = cells[1];
      } else {
        unclassified.push(cells.join(' | '));
      }
    }
    return { accounts, totalText, unclassified };
  }
}
