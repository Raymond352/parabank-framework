# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: para-17-transactions-api.spec.js >> PARA-17 AC6: transactions API against the page >> TC-PARA-17-22 The API returns the same transactions as the page lists
- Location: tests\para-17-transactions-api.spec.js:27:3

# Error details

```
Error: amount, credit or debit and calendar day, response against page

expect(received).toEqual(expected) // deep equality

- Expected  - 3
+ Received  + 3

  Array [
-   "10000|Credit|2026-12-19",
-   "1530|Debit|2026-12-19",
-   "4075|Credit|2026-12-19",
+   "10000|Credit|2026-12-20",
+   "1530|Debit|2026-12-20",
+   "4075|Credit|2026-12-20",
  ]
```

# Page snapshot

```yaml
- generic [ref=f2e1]:
  - generic [ref=f2e2]:
    - generic [ref=f2e3]:
      - link:
        - /url: /parabank/admin.htm
        - img [ref=f2e4] [cursor=pointer]
      - link "ParaBank":
        - /url: /parabank/index.htm
        - img "ParaBank" [ref=f2e5] [cursor=pointer]
      - paragraph [ref=f2e6]: Experience the difference
    - generic [ref=f2e7]:
      - list [ref=f2e8]:
        - listitem [ref=f2e9]: Solutions
        - listitem [ref=f2e10]:
          - link "About Us" [ref=f2e11] [cursor=pointer]:
            - /url: /parabank/about.htm
        - listitem [ref=f2e12]:
          - link "Services" [ref=f2e13] [cursor=pointer]:
            - /url: /parabank/services.htm
        - listitem [ref=f2e14]:
          - link "Products" [ref=f2e15] [cursor=pointer]:
            - /url: http://www.parasoft.com/jsp/products.jsp
        - listitem [ref=f2e16]:
          - link "Locations" [ref=f2e17] [cursor=pointer]:
            - /url: http://www.parasoft.com/jsp/pr/contacts.jsp
        - listitem [ref=f2e18]:
          - link "Admin Page" [ref=f2e19] [cursor=pointer]:
            - /url: /parabank/admin.htm
      - list [ref=f2e20]:
        - listitem [ref=f2e21]:
          - link "home" [ref=f2e22] [cursor=pointer]:
            - /url: /parabank/index.htm
        - listitem [ref=f2e23]:
          - link "about" [ref=f2e24] [cursor=pointer]:
            - /url: /parabank/about.htm
        - listitem [ref=f2e25]:
          - link "contact" [ref=f2e26] [cursor=pointer]:
            - /url: /parabank/contact.htm
    - generic [ref=f2e27]:
      - generic [ref=f2e28]:
        - paragraph [ref=f2e29]: Welcome Fnojueeb Lnmxvevjpmfcb00d
        - heading "Account Services" [level=2] [ref=f2e30]
        - list [ref=f2e31]:
          - listitem [ref=f2e32]:
            - link "Open New Account" [ref=f2e33] [cursor=pointer]:
              - /url: /parabank/openaccount.htm
          - listitem [ref=f2e34]:
            - link "Accounts Overview" [ref=f2e35] [cursor=pointer]:
              - /url: /parabank/overview.htm
          - listitem [ref=f2e36]:
            - link "Transfer Funds" [ref=f2e37] [cursor=pointer]:
              - /url: /parabank/transfer.htm
          - listitem [ref=f2e38]:
            - link "Bill Pay" [ref=f2e39] [cursor=pointer]:
              - /url: /parabank/billpay.htm
          - listitem [ref=f2e40]:
            - link "Find Transactions" [ref=f2e41] [cursor=pointer]:
              - /url: /parabank/findtrans.htm
          - listitem [ref=f2e42]:
            - link "Update Contact Info" [ref=f2e43] [cursor=pointer]:
              - /url: /parabank/updateprofile.htm
          - listitem [ref=f2e44]:
            - link "Request Loan" [ref=f2e45] [cursor=pointer]:
              - /url: /parabank/requestloan.htm
          - listitem [ref=f2e46]:
            - link "Log Out" [ref=f2e47] [cursor=pointer]:
              - /url: /parabank/logout.htm
      - generic [ref=f2e49]:
        - generic [ref=f2e50]:
          - heading "Account Details" [level=1] [ref=f2e51]
          - table [ref=f2e52]:
            - rowgroup [ref=f2e53]:
              - row [ref=f2e54]:
                - cell "Account Number:" [ref=f2e55]
                - cell "94374" [ref=f2e56]
              - row [ref=f2e57]:
                - cell "Account Type:" [ref=f2e58]
                - cell "CHECKING" [ref=f2e59]
              - row [ref=f2e60]:
                - cell "Balance:" [ref=f2e61]
                - cell "$125.45" [ref=f2e62]
              - row [ref=f2e63]:
                - cell "Available:" [ref=f2e64]
                - cell "$125.45" [ref=f2e65]
        - generic [ref=f2e66]:
          - heading "Account Activity" [level=1] [ref=f2e67]
          - table [ref=f2e69]:
            - rowgroup [ref=f2e70]:
              - row [ref=f2e71]:
                - cell "Activity Period:" [ref=f2e72]
                - cell "All" [ref=f2e73]:
                  - combobox [ref=f2e74]:
                    - option "All" [selected]
                    - option "January"
                    - option "February"
                    - option "March"
                    - option "April"
                    - option "May"
                    - option "June"
                    - option "July"
                    - option "August"
                    - option "September"
                    - option "October"
                    - option "November"
                    - option "December"
              - row [ref=f2e75]:
                - cell "Type:" [ref=f2e76]
                - cell "All" [ref=f2e77]:
                  - combobox [ref=f2e78]:
                    - option "All" [selected]
                    - option "Credit"
                    - option "Debit"
              - row [ref=f2e79]:
                - cell [ref=f2e80]
                - cell [ref=f2e81]:
                  - button "Go" [active] [ref=f2e82] [cursor=pointer]
          - table [ref=f2e83]:
            - rowgroup [ref=f2e84]:
              - row [ref=f2e85]:
                - columnheader "Date" [ref=f2e86]
                - columnheader "Transaction" [ref=f2e87]
                - columnheader "Debit (-)" [ref=f2e88]
                - columnheader "Credit (+)" [ref=f2e89]
            - rowgroup [ref=f2e90]:
              - row [ref=f2e91]:
                - cell "12-19-2026" [ref=f2e92]
                - cell [ref=f2e93]:
                  - link "Funds Transfer Received" [ref=f2e94] [cursor=pointer]:
                    - /url: /parabank/transaction.htm?id=50107
                - cell [ref=f2e95]
                - cell "$100.00" [ref=f2e96]
              - row [ref=f2e97]:
                - cell "12-19-2026" [ref=f2e98]
                - cell [ref=f2e99]:
                  - link "Funds Transfer Received" [ref=f2e100] [cursor=pointer]:
                    - /url: /parabank/transaction.htm?id=50329
                - cell [ref=f2e101]
                - cell "$40.75" [ref=f2e102]
              - row [ref=f2e103]:
                - cell "12-19-2026" [ref=f2e104]
                - cell [ref=f2e105]:
                  - link "Funds Transfer Sent" [ref=f2e106] [cursor=pointer]:
                    - /url: /parabank/transaction.htm?id=50440
                - cell "$15.30" [ref=f2e107]
                - cell [ref=f2e108]
  - generic [ref=f2e110]:
    - list [ref=f2e111]:
      - listitem [ref=f2e112]:
        - link "Home" [ref=f2e113] [cursor=pointer]:
          - /url: /parabank/index.htm
        - text: "|"
      - listitem [ref=f2e114]:
        - link "About Us" [ref=f2e115] [cursor=pointer]:
          - /url: /parabank/about.htm
        - text: "|"
      - listitem [ref=f2e116]:
        - link "Services" [ref=f2e117] [cursor=pointer]:
          - /url: /parabank/services.htm
        - text: "|"
      - listitem [ref=f2e118]:
        - link "Products" [ref=f2e119] [cursor=pointer]:
          - /url: http://www.parasoft.com/jsp/products.jsp
        - text: "|"
      - listitem [ref=f2e120]:
        - link "Locations" [ref=f2e121] [cursor=pointer]:
          - /url: http://www.parasoft.com/jsp/pr/contacts.jsp
        - text: "|"
      - listitem [ref=f2e122]:
        - link "Site Map" [ref=f2e123] [cursor=pointer]:
          - /url: /parabank/sitemap.htm
        - text: "|"
      - listitem [ref=f2e124]:
        - link "Contact Us" [ref=f2e125] [cursor=pointer]:
          - /url: /parabank/contact.htm
    - paragraph [ref=f2e126]: © Parasoft. All rights reserved.
    - list [ref=f2e127]:
      - listitem [ref=f2e128]: "Visit us at:"
      - listitem [ref=f2e129]:
        - link "www.parasoft.com" [ref=f2e130] [cursor=pointer]:
          - /url: http://www.parasoft.com/
```

# Test source

```ts
  1  | // PARA-17 AC6: GET /accounts/{accountId}/transactions returns the same transactions as the page lists (D7).
  2  | // The page is read first, in the same test. accountId is the account number on the page (P7).
  3  | // Status code and format of the response are not asserted (Q11).
  4  | import { test, expect } from '../fixtures/test.js';
  5  | import { generateCustomer } from '../utils/customer.js';
  6  | import { toCents } from '../utils/amount.js';
  7  | import { buildDs3, buildDs5 } from '../utils/accounts-setup.js';
  8  | import { logInToOverview, openActivity } from '../utils/session.js';
  9  | import { transactionsViaApi } from '../utils/transactions-api.js';
  10 | import { parseRows, dayOfDate } from '../utils/activity-list.js';
  11 | 
  12 | // One entry per transaction as { cents, kind, description, day }, for the page and for the response alike.
  13 | const fromPage = (rows) =>
  14 |   rows.map((row) => ({
  15 |     cents: row.creditCents ?? row.debitCents,
  16 |     kind: row.creditCents !== null ? 'Credit' : 'Debit',
  17 |     description: row.description,
  18 |     day: dayOfDate(row.date),
  19 |   }));
  20 | 
  21 | // Lists are compared as sorted lists of text, so a value that occurs twice must occur twice on the other side.
  22 | const list = (items, pick) => items.map(pick).sort();
  23 | 
  24 | test.describe('PARA-17 AC6: transactions API against the page', () => {
  25 |   test.describe.configure({ timeout: 90_000 });
  26 | 
  27 |   test('TC-PARA-17-22 The API returns the same transactions as the page lists', async ({ browser, baseURL, request, pages }) => {
  28 |     const customer = generateCustomer();
  29 |     const ds = await buildDs3(browser, baseURL, customer);
  30 |     const { activityPage } = pages;
  31 | 
  32 |     await logInToOverview(pages, customer);
  33 |     await openActivity(pages, ds.T.number);
  34 |     await activityPage.filter('All', 'All');
  35 |     const page = fromPage(parseRows(await activityPage.readRows()));
  36 |     const api = await transactionsViaApi(request, ds.T.number);
  37 | 
  38 |     const x = toCents(ds.X);
  39 |     const y = toCents(ds.Y);
  40 |     const has = (items, cents, kind) => items.some((item) => item.cents === cents && item.kind === kind);
  41 | 
  42 |     expect.soft(api.length, 'number of transactions in the response equals the number of rows on the page').toBe(page.length);
  43 |     expect.soft(has(page, x, 'Credit') && has(page, y, 'Debit'), `the page holds the credit ${ds.X} and the debit ${ds.Y}`).toBe(true);
  44 |     expect.soft(has(api, x, 'Credit') && has(api, y, 'Debit'), `the response holds the credit ${ds.X} and the debit ${ds.Y}`).toBe(true);
  45 |     expect.soft(list(api, (t) => t.cents), 'amounts in cents, response against page').toEqual(list(page, (t) => t.cents));
  46 |     expect.soft(list(api, (t) => `${t.cents}|${t.kind}`), 'amount and credit or debit, response against page').toEqual(list(page, (t) => `${t.cents}|${t.kind}`));
  47 |     expect.soft(api.filter((t) => t.description === ''), 'no description in the response is empty').toEqual([]);
  48 |     expect.soft(list(api, (t) => `${t.cents}|${t.kind}|${t.description}`), 'amount, credit or debit and description, response against page').toEqual(
  49 |       list(page, (t) => `${t.cents}|${t.kind}|${t.description}`),
  50 |     );
> 51 |     expect.soft(list(api, (t) => `${t.cents}|${t.kind}|${t.day}`), 'amount, credit or debit and calendar day, response against page').toEqual(
     |                                                                                                                                       ^ Error: amount, credit or debit and calendar day, response against page
  52 |       list(page, (t) => `${t.cents}|${t.kind}|${t.day}`),
  53 |     );
  54 |   });
  55 | 
  56 |   test('TC-PARA-17-23 An account without transactions: the API returns an empty list', async ({ browser, baseURL, request, pages }) => {
  57 |     const customer = generateCustomer();
  58 |     const ds = await buildDs5(browser, baseURL, customer);
  59 |     const { activityPage } = pages;
  60 | 
  61 |     await logInToOverview(pages, customer);
  62 |     await openActivity(pages, ds.A.number);
  63 |     await activityPage.filter('All', 'All');
  64 |     const rows = await activityPage.readRows();
  65 |     const api = await transactionsViaApi(request, ds.A.number);
  66 | 
  67 |     expect.soft(api, 'the response is a readable list of transactions and it is empty').toEqual([]);
  68 |     expect.soft(rows, 'the page lists no transaction row').toEqual([]);
  69 |   });
  70 | });
  71 | 
```