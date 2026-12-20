// Amounts are compared as whole cents, so rounding of decimals in JavaScript cannot cause or hide a difference.
// Currency symbol and thousands separators are ignored (D11). Text that is not an amount throws an error.
export function toCents(value) {
  const text = String(value ?? '').trim();
  const match = /^(-)?\s*\$?\s*(-)?(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2})0*)?$/.exec(text);
  if (!match) throw new Error(`Cannot read "${text}" as an amount.`);
  const [, signBefore, signAfter, whole, fraction = ''] = match;
  const cents = Number(whole.replace(/,/g, '')) * 100 + Number(fraction.padEnd(2, '0'));
  return signBefore || signAfter ? -cents : cents;
}
