// The Log Out link is the sign of being logged in. It is there on every page.
export class Menu {
  constructor(page) {
    this.page = page;
    this.logOutLink = page.getByRole('link', { name: 'Log Out' });
  }

  async logOut() {
    await this.logOutLink.click();
  }
}
