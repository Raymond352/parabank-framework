export class OverviewPage {
  constructor(page) {
    this.page = page;
    // Identifies Accounts Overview (heading "Accounts Overview"). It identifies the page, it is not a requirement.
    this.accountTable = page.locator('#rightPanel #accountTable');
  }
}
