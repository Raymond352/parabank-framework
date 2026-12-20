import { HomePage } from './home.page.js';

// Customer property -> id of the input on the registration form.
const INPUT_IDS = {
  firstName: 'customer.firstName',
  lastName: 'customer.lastName',
  address: 'customer.address.street',
  city: 'customer.address.city',
  state: 'customer.address.state',
  zip: 'customer.address.zipCode',
  phone: 'customer.phoneNumber',
  ssn: 'customer.ssn',
  username: 'customer.username',
  password: 'customer.password',
  confirmation: 'repeatedPassword',
};

export const REGISTRATION_FIELDS = Object.keys(INPUT_IDS);

export class RegisterPage {
  constructor(page) {
    this.page = page;
    this.home = new HomePage(page);
    this.registerButton = page.locator('#customerForm').getByRole('button', { name: 'Register' });
    this.mainContent = page.locator('#rightPanel');
    this.welcomeMessage = this.mainContent.getByRole('heading', { name: /welcome/i });
  }

  // The app does not link its labels to the inputs, so they are found by id.
  input(field) {
    return this.page.locator(`[id="${INPUT_IDS[field]}"]`);
  }

  // The form row of a field: label, input and error message share one table row.
  row(field) {
    return this.page.locator('#customerForm tr').filter({ has: this.input(field) });
  }

  // The error cell is the last cell of the field's own row.
  errorFor(field) {
    return this.row(field).locator('td').last();
  }

  // A message with this text anywhere on the page. Used to tell "not shown" from "shown in the wrong place".
  messageOnPage(text) {
    return this.page.getByText(text, { exact: true });
  }

  async openFromHome() {
    await this.home.open();
    await this.home.registerLink.click();
    await this.registerButton.waitFor();
  }

  // Fills every field of the customer, except the fields listed in `leaveEmpty`.
  async fill(customer, { leaveEmpty = [] } = {}) {
    for (const field of REGISTRATION_FIELDS) {
      if (!leaveEmpty.includes(field)) await this.input(field).fill(customer[field]);
    }
  }

  async submit() {
    await this.registerButton.click();
  }

  async register(customer, { leaveEmpty = [] } = {}) {
    await this.fill(customer, { leaveEmpty });
    await this.submit();
  }
}
