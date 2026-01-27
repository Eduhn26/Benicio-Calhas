// src/domain/rules/rounding.js
import { nonNegativeNumber } from "./validators.js";

export function applyLoss(qty, lossPercent = 0) {
  nonNegativeNumber(lossPercent, "options.lossPercent");
  return qty * (1 + lossPercent);
}

export function roundToStep(value, step = 0) {
  if (!step || step <= 0) return value;
  // arredonda pra cima pro múltiplo do step
  return Math.ceil(value / step) * step;
}

export function applyMinCharge(totalCents, minChargeCents = 0) {
  if (!minChargeCents || minChargeCents <= 0) return totalCents;
  return Math.max(totalCents, minChargeCents);
}
