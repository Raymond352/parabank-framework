// Decision D3: the meaning "the login was refused / invalid" is checked, not exact text.
// Only wording that says the credentials were refused counts. Loose words such as "fail" or "wrong"
// are left out on purpose: an internal error or crash message could contain them.
export const LOGIN_REFUSED =
  /could not be verified|invalid (username|password|login|credentials)|incorrect (username|password|login|credentials)|login (failed|refused|denied)|unauthori[sz]ed|access denied/i;
