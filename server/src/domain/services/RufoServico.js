import { BaseServico } from "./BaseServico.js";
import { requireFields, positiveNumber } from "../rules/validators.js";

export class RufoServico extends BaseServico {
  constructor() {
    super("RUFO");
  }

  getDefaultOptions() {
    return {
      lossPercent: 0.05, // 5% perda padrão
      roundTo: 0.5,      // arredonda para 0,5m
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
    const siliconeTubes = Math.max(1, Math.ceil(finalQty / 10));
    return [
      { sku: "CHAPA", name: "Chapa galvanizada", unit: "m", qty: finalQty },
      { sku: "SILICONE_PU", name: "Silicone PU", unit: "tubo", qty: siliconeTubes }
    ];
  }
}
