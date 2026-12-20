# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: para-14-login.spec.js >> PARA-14 AC5: login API >> TC-PARA-14-18 Wrong password returns an error
- Location: tests\para-14-login.spec.js:147:3

# Error details

```
Test timeout of 30000ms exceeded.
```

# Page snapshot

```yaml
- generic [ref=f1e1]:
  - generic [ref=f1e2]:
    - generic [ref=f1e3]:
      - link:
        - /url: /parabank/admin.htm
        - img [ref=f1e4] [cursor=pointer]
      - link "ParaBank":
        - /url: /parabank/index.htm
        - img "ParaBank" [ref=f1e5] [cursor=pointer]
      - paragraph [ref=f1e6]: Experience the difference
    - generic [ref=f1e7]:
      - list [ref=f1e8]:
        - listitem [ref=f1e9]: Solutions
        - listitem [ref=f1e10]:
          - link "About Us" [ref=f1e11] [cursor=pointer]:
            - /url: /parabank/about.htm
        - listitem [ref=f1e12]:
          - link "Services" [ref=f1e13] [cursor=pointer]:
            - /url: /parabank/services.htm
        - listitem [ref=f1e14]:
          - link "Products" [ref=f1e15] [cursor=pointer]:
            - /url: http://www.parasoft.com/jsp/products.jsp
        - listitem [ref=f1e16]:
          - link "Locations" [ref=f1e17] [cursor=pointer]:
            - /url: http://www.parasoft.com/jsp/pr/contacts.jsp
        - listitem [ref=f1e18]:
          - link "Admin Page" [ref=f1e19] [cursor=pointer]:
            - /url: /parabank/admin.htm
      - list [ref=f1e20]:
        - listitem [ref=f1e21]:
          - link "home" [ref=f1e22] [cursor=pointer]:
            - /url: /parabank/index.htm
        - listitem [ref=f1e23]:
          - link "about" [ref=f1e24] [cursor=pointer]:
            - /url: /parabank/about.htm
        - listitem [ref=f1e25]:
          - link "contact" [ref=f1e26] [cursor=pointer]:
            - /url: /parabank/contact.htm
    - generic [ref=f1e27]:
      - generic [ref=f1e28]:
        - heading "Customer Login" [level=2] [ref=f1e29]
        - generic [ref=f1e30]:
          - generic [ref=f1e31]:
            - paragraph [ref=f1e32]: Username
            - textbox [active] [ref=f1e34]
            - paragraph [ref=f1e35]: Password
            - textbox [ref=f1e37]
            - button "Log In" [ref=f1e39] [cursor=pointer]
          - paragraph [ref=f1e40]:
            - link "Forgot login info?" [ref=f1e41] [cursor=pointer]:
              - /url: /parabank/lookup.htm
          - paragraph [ref=f1e42]:
            - link "Register" [ref=f1e43] [cursor=pointer]:
              - /url: /parabank/register.htm
      - generic [ref=f1e44]:
        - heading "Error!" [level=1] [ref=f1e45]
        - paragraph [ref=f1e46]: An internal error has occurred and has been logged.
  - generic [ref=f1e48]:
    - list [ref=f1e49]:
      - listitem [ref=f1e50]:
        - link "Home" [ref=f1e51] [cursor=pointer]:
          - /url: /parabank/index.htm
        - text: "|"
      - listitem [ref=f1e52]:
        - link "About Us" [ref=f1e53] [cursor=pointer]:
          - /url: /parabank/about.htm
        - text: "|"
      - listitem [ref=f1e54]:
        - link "Services" [ref=f1e55] [cursor=pointer]:
          - /url: /parabank/services.htm
        - text: "|"
      - listitem [ref=f1e56]:
        - link "Products" [ref=f1e57] [cursor=pointer]:
          - /url: http://www.parasoft.com/jsp/products.jsp
        - text: "|"
      - listitem [ref=f1e58]:
        - link "Locations" [ref=f1e59] [cursor=pointer]:
          - /url: http://www.parasoft.com/jsp/pr/contacts.jsp
        - text: "|"
      - listitem [ref=f1e60]:
        - link "Site Map" [ref=f1e61] [cursor=pointer]:
          - /url: /parabank/sitemap.htm
        - text: "|"
      - listitem [ref=f1e62]:
        - link "Contact Us" [ref=f1e63] [cursor=pointer]:
          - /url: /parabank/contact.htm
    - paragraph [ref=f1e64]: © Parasoft. All rights reserved.
    - list [ref=f1e65]:
      - listitem [ref=f1e66]: "Visit us at:"
      - listitem [ref=f1e67]:
        - link "www.parasoft.com" [ref=f1e68] [cursor=pointer]:
          - /url: http://www.parasoft.com/
```