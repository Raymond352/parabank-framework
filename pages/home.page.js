export class HomePage {
  constructor(page) {
    this.page = page;
    this.loginHeading = page.getByRole('heading', { name: 'Customer Login' });
    // The app does not link its labels to these inputs, so getByLabel cannot find them.
    this.username = page.locator('input[name="username"]');
    this.password = page.locator('input[name="password"]');
    this.loginButton = page.getByRole('button', { name: 'Log In' });
    this.registerLink = page.getByRole('link', { name: 'Register' });
    // The error shown in the main content area after a refused login.
    this.loginError = page.locator('#rightPanel .error');
  }

  // A message with this text anywhere on the page. Used to tell "not shown" from "shown in the wrong place".
  messageOnPage(text) {
    return this.page.getByText(text, { exact: true });
  }

  // The same message, only in the main content area (not the menu, header or footer).
  messageInMainContent(text) {
    return this.page.locator('#rightPanel').getByText(text, { exact: true });
  }

  async open() {
    await this.page.goto('index.htm');
  }

  // A fresh browser session: the old session cookie is dropped, then the home page is opened.
  // The same page is kept, so the screenshot and video show the whole test.
  async openFresh() {
    await this.page.context().clearCookies();
    await this.open();
  }

  async login(username, password) {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.loginButton.click();
  }
}
