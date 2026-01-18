// src/domain/services/AcessorioServico.js
import { BaseServico } from "./BaseServico.js";
import { requireFields, positiveNumber } from "../rules/validators.js";

export class AcessorioServico extends BaseServico {
  constructor() {
    super("ACESSORIO");
  }

  validate(input) {
    requireFields(input, ["measurements", "pricing"], "input");
    requireFields(input.measurements, ["pieces"], "measurements");
    requireFields(input.pricing, ["pricePerUnit"], "pricing");
    positiveNumber(input.measurements.pieces, "measurements.pieces");
    positiveNumber(input.pricing.pricePerUnit, "pricing.pricePerUnit");
  }

  getBaseQty(input) {
    return input.measurements.pieces;
  }

  getUnitPrice(input) {
    return input.pricing.pricePerUnit;
  }

  getMaterials(_input, finalQty) {
    return [
      { sku: "ACESSORIO", name: "Acessório", unit: "un", qty: finalQty }
    ];
  }
  // adicione isso dentro da classe AcessorioServico (se ainda não tiver)
getUnitLabel() {
  return "un";
}

}
