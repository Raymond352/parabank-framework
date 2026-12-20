// The account activity page (reached by clicking an account number, P5). It holds an "Account Details"
// section and an "Account Activity" section with the filter. Both start hidden and are shown once loaded.
// The list is loaded by an Ajax call (services_proxy/.../transactions/month/<month>/type/<type>) on page load
// and on every Go. #noTransactions is always in the page, so it is shown or hidden (check its visibility).
export class ActivityPage {
  constructor(page) {
    this.page = page;
    this.accountDetails = page.locator('#rightPanel #accountDetails');
    this.accountActivity = page.locator('#rightPanel #accountActivity');
    this.accountNumber = this.accountDetails.locator('#accountId');
    this.accountType = this.accountDetails.locator('#accountType');
    this.balance = this.accountDetails.locator('#balance');
    this.availableAmount = this.accountDetails.locator('#availableBalance');

    this.monthSelect = this.accountActivity.locator('#month');
    this.typeSelect = this.accountActivity.locator('#transactionType');
    this.goButton = this.accountActivity.getByRole('button', { name: 'Go' });
    this.noTransactions = this.accountActivity.locator('#noTransactions');
    this.tbody = this.accountActivity.locator('#transactionTable tbody');
    // Rows of the list. The marker row (see filter) is not a transaction.
    this.rows = this.tbody.locator('tr:not([data-stale])');
    this.staleMarker = this.tbody.locator('tr[data-stale]');
  }

  // The request of the list for this month and type (P6).
  isListRequest(month, type) {
    return (message) => message.method() === 'GET' && message.url().includes(`/transactions/month/${month}/type/${type}`);
  }

  // Register before the action that triggers the call, so the answer cannot be missed.
  waitForListResponse(month, type) {
    const matches = this.isListRequest(month, type);
    return this.page.waitForResponse((response) => matches(response.request()));
  }

  // Waits until the page has had time to draw the answer (two frames), so the list is read after it. Not a timed wait.
  async settle(response) {
    await response.finished();
    await this.page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  }

  /**
   * Chooses month and type (the option texts, for example "All", "November", "Credit"), clicks Go and waits for
   * the result of that Go. A marker row is put into the list first. The page empties the list when the answer
   * to Go arrives, so the marker disappears only when the new list is drawn: the old list cannot be read.
   */
  async filter(month, type) {
    await this.monthSelect.selectOption({ label: month });
    await this.typeSelect.selectOption({ label: type });
    await this.tbody.evaluate((body) => {
      const marker = document.createElement('tr');
      marker.setAttribute('data-stale', 'true');
      body.append(marker);
    });
    const request = this.page.waitForRequest(this.isListRequest(month, type));
    await this.goButton.click();
    const response = await (await request).response();
    if (!response) throw new Error(`Go (${month}, ${type}) got no response.`);
    await response.finished();
    await this.staleMarker.waitFor({ state: 'detached' });
  }

  // Every listed transaction as { date, description, debit, credit } (text of the four cells).
  async readRows() {
    const result = [];
    for (const row of await this.rows.all()) {
      const cells = (await row.locator('td').allInnerTexts()).map((text) => text.trim());
      if (cells.length !== 4) throw new Error(`A transaction row has ${cells.length} cells, expected 4.`);
      result.push({ date: cells[0], description: cells[1], debit: cells[2], credit: cells[3] });
    }
    return result;
  }

  // The row whose credit or debit cell shows this amount exactly, for example rowWithAmount('Credit', '40.75').
  rowWithAmount(kind, amount) {
    const column = kind === 'Credit' ? 4 : 3;
    const exact = new RegExp(`^\\$${amount.replace('.', '\\.')}$`);
    return this.rows.filter({ has: this.page.locator(`td:nth-child(${column})`, { hasText: exact }) });
  }
}
