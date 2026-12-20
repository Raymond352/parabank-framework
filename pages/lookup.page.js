import { HomePage } from './home.page.js';

// Customer property -> id of the input on the customer lookup form.
const INPUT_IDS = {
  firstName: 'firstName',
  lastName: 'lastName',
  address: 'address.street',
  city: 'address.city',
  state: 'address.state',
  zip: 'address.zipCode',
  ssn: 'ssn',
};

export const LOOKUP_FIELDS = Object.keys(INPUT_IDS);

export class LookupPage {
  constructor(page) {
    this.page = page;
    this.home = new HomePage(page);
    this.forgotLink = page.getByRole('link', { name: /forgot login info/i });
    this.findButton = page.getByRole('button', { name: 'Find My Login Info' });
    this.mainContent = page.locator('#rightPanel');
    // An error message in the main content area (not tied to one field).
    this.errorInMainContent = this.mainContent.locator('.error');
  }

  // The app does not link its labels to the inputs, so they are found by id.
  input(field) {
    return this.page.locator(`[id="${INPUT_IDS[field]}"]`);
  }

  // The form row of a field: label, input and error message share one table row.
  row(field) {
    return this.page.locator('#lookupForm tr').filter({ has: this.input(field) });
  }

  // The error cell is the last cell of the field's own row.
  errorFor(field) {
    return this.row(field).locator('td').last();
  }

  async openFromHome() {
    await this.home.open();
    await this.forgotLink.click();
    await this.findButton.waitFor();
  }

  // Fills the 7 details, except the fields listed in `leaveEmpty`.
  async fill(details, { leaveEmpty = [] } = {}) {
    for (const field of LOOKUP_FIELDS) {
      if (!leaveEmpty.includes(field)) await this.input(field).fill(details[field]);
    }
  }

  async submit() {
    await this.findButton.click();
  }

  async lookup(details, { leaveEmpty = [] } = {}) {
    await this.fill(details, { leaveEmpty });
    await this.submit();
  }
}
