import { BaseServico } from "./BaseServico.js";
import { requireFields, positiveNumber } from "../rules/validators.js";

export class CalhaServico extends BaseServico {
  constructor() {
    super("CALHA");
  }

  getDefaultOptions() {
    return {
      lossPercent: 0.03, // 3% perda padrão
      roundTo: 1,        // arredonda para 1m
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
    const rebites = Math.ceil(finalQty * 6); // exemplo: 6 por metro
    return [
      { sku: "CALHA", name: "Calha", unit: "m", qty: finalQty },
      { sku: "REBITE", name: "Rebite", unit: "un", qty: rebites }
    ];
  }
}
