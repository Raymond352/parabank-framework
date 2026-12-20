// The 7 pages of the Account Services menu (fact P3 in the test plan), with the element that identifies
// each page. The element is inside #rightPanel (the main content area). It identifies the page, it is not a requirement.
export const PROTECTED_PAGES = [
  { id: 'TC-PARA-14-10', title: 'Open New Account', address: 'openaccount.htm', identifier: 'openAccountForm' },
  { id: 'TC-PARA-14-11', title: 'Accounts Overview', address: 'overview.htm', identifier: 'accountTable' },
  { id: 'TC-PARA-14-12', title: 'Transfer Funds', address: 'transfer.htm', identifier: 'transferForm' },
  { id: 'TC-PARA-14-13', title: 'Bill Pay', address: 'billpay.htm', identifier: 'billpayForm' },
  { id: 'TC-PARA-14-14', title: 'Find Transactions', address: 'findtrans.htm', identifier: 'transactionForm' },
  { id: 'TC-PARA-14-15', title: 'Update Contact Info', address: 'updateprofile.htm', identifier: 'updateProfileForm' },
  { id: 'TC-PARA-14-16', title: 'Request Loan', address: 'requestloan.htm', identifier: 'requestLoanForm' },
];

export class ProtectedPage {
  constructor(page) {
    this.page = page;
    this.mainContent = page.locator('#rightPanel');
    // The app's internal error message ("An internal error has occurred and has been logged."), anywhere on the page.
    this.internalError = page.getByText(/internal error/i);
  }

  // Matches a URL whose path ends with the address, optionally followed by ;jsessionid=..., a query or a fragment.
  addressPattern(address) {
    const escaped = address.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`/${escaped}(;[^?#]*)?([?#].*)?$`);
  }

  // Opens the address directly (typed, not through the menu). goto returns once the page has loaded.
  async open(address) {
    await this.page.goto(address);
  }

  // The identifying element of a page, inside the main content area. Pages also hold hidden sections,
  // so tests check that it is visible, not just present.
  content(identifier) {
    return this.mainContent.locator(`[id="${identifier}"]`);
  }
}
