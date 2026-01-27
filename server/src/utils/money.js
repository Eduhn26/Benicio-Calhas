// src/utils/money.js
export function toCents(amount) {
  // amount em reais
  return Math.round(amount * 100);
}

export function fromCents(cents) {
  return cents / 100;
}

export function mulMoney(qty, unitPrice) {
  // qty em número, unitPrice em reais
  return toCents(qty * unitPrice);
}
