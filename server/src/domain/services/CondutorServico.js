import { BaseServico } from "./BaseServico.js";
import { requireFields, positiveNumber } from "../rules/validators.js";

export class CondutorServico extends BaseServico {
  constructor() {
    super("CONDUTOR");
  }

  getDefaultOptions() {
    return {
      lossPercent: 0,
      roundTo: 1, // barras/tubos -> arredonda pra 1m
      minCharge: 0
    };
  }

  getUnitLabel() {
    return "m";
  }

  validate(input) {
    requireFields(input, ["measurements", "pricing"], "input");
    requireFields(input.measurements, ["meters"], "measurements");
    requireFields(input.pricing, ["pricePerMeter"], "pricing");
    positiveNumber(input.measurements.meters, "measurements.meters");
    positiveNumber(input.pricing.pricePerMeter, "pricing.pricePerMeter");
  }

  getBaseQty(input) {
    return input.measurements.meters;
  }

  getUnitPrice(input) {
    return input.pricing.pricePerMeter;
  }

  getMaterials(_input, finalQty) {
    return [{ sku: "CONDUTOR", name: "Condutor", unit: "m", qty: finalQty }];
  }
}
