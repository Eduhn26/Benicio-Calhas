import { BaseServico } from "./BaseServico.js";
import { requireFields, positiveNumber } from "../rules/validators.js";

export class PingadeiraServico extends BaseServico {
  constructor() {
    super("PINGADEIRA");
  }

  getDefaultOptions() {
    return {
      lossPercent: 0.02, // 2% perda padrão
      roundTo: 0.5,      // arredonda para 0,5m (se preferir 1m, mude aqui)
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
    return [{ sku: "CHAPA", name: "Chapa galvanizada", unit: "m", qty: finalQty }];
  }
}
