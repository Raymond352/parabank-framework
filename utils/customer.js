import { randomBytes, randomInt } from 'node:crypto';

const LETTERS = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS = '0123456789';
const ALNUM = LETTERS + DIGITS;

const pick = (chars, length) => Array.from({ length }, () => chars[randomInt(chars.length)]).join('');
const word = (prefix) => prefix + pick(LETTERS, 6);

// Unique across parallel workers and repeated runs: time plus random characters.
const unique = () => Date.now().toString(36) + randomBytes(3).toString('hex');

const FIELDS = ['firstName', 'lastName', 'address', 'city', 'state', 'zip', 'phone', 'ssn', 'username', 'password'];

// Test data rule: no non-empty value of a customer contains another of that customer's values.
// The confirmation is allowed to equal the password.
function followsDataRules(customer) {
  const values = FIELDS.map((f) => customer[f]);
  if (customer.confirmation !== customer.password) values.push(customer.confirmation);
  const lower = values.map((v) => v.toLowerCase());
  return lower.every((a, i) => lower.every((b, j) => i === j || !a.includes(b)));
}

function changeOneCharacter(text) {
  const last = text.at(-1);
  return text.slice(0, -1) + (last === 'x' ? 'y' : 'x');
}

// A password (letters and digits only) that is not the given one and does not contain it.
export function generateWrongPassword(password) {
  for (;;) {
    const wrong = 'Zz' + pick(ALNUM, 8);
    if (wrong !== password) return wrong;
  }
}

// A new value for one personal detail, different from the customer's own value. Used for "wrong X" lookups.
// For last name and SSN it comes from a newly generated customer, so it is unique too.
export function generateWrongDetail(customer, field) {
  for (;;) {
    const value = generateCustomer()[field];
    if (value !== customer[field]) return value;
  }
}

/**
 * A made-up customer with all 11 registration values.
 * confirmation: 'same' (default), 'different' (clearly different) or 'one-char' (differs in exactly one character).
 * username: pass one to reuse an existing username (Customer D in TC-PARA-13-29).
 */
export function generateCustomer({ confirmation = 'same', username } = {}) {
  for (;;) {
    const id = unique();
    const password = 'Pw' + pick(ALNUM, 8);
    const customer = {
      firstName: word('Fn'),
      lastName: `Ln${id}`,
      address: `${randomInt(10, 999)} ${word('Street')} Road`,
      city: word('City'),
      state: pick(LETTERS.toUpperCase(), 2),
      zip: pick(DIGITS, 5),
      phone: pick(DIGITS, 10),
      ssn: pick(DIGITS, 9),
      username: username ?? `u${id}`,
      password,
      confirmation: password,
    };
    if (confirmation === 'different') customer.confirmation = 'Zq' + pick(LETTERS, 3);
    if (confirmation === 'one-char') customer.confirmation = changeOneCharacter(password);
    if (followsDataRules(customer)) return customer;
  }
}
