import { applyLoss, roundToStep, applyMinCharge } from "../rules/rounding.js";
import { isObject } from "../rules/validators.js";
import { mulMoney, fromCents, toCents } from "../../utils/money.js";

export class BaseServico {
  constructor(serviceType) {
    this.serviceType = serviceType;
  }

  // Override nas classes filhas (opcional)
  getDefaultOptions() {
    return {
      lossPercent: 0, // ex: 0.05 = 5%
      roundTo: 0,     // ex: 0.5, 1
      minCharge: 0    // em reais
    };
  }

  // Cada classe filha implementa:
  validate(_input) {}
  getBaseQty(_input) {
    return 0;
  }
  getUnitPrice(_input) {
    return 0;
  }
  getUnitLabel() {
    return "qty";
  }
  getMaterials(_input, _finalQty) {
    return [];
  }

  run(input) {
    isObject(input, "input");
    this.validate(input);

    const baseQty = this.getBaseQty(input);
    const unitPrice = this.getUnitPrice(input);

    const defaults = this.getDefaultOptions();
    const options = input.options ?? {};

    // options do usuário sobrescrevem defaults do serviço
    const lossPercent = options.lossPercent ?? defaults.lossPercent ?? 0;
    const roundTo = options.roundTo ?? defaults.roundTo ?? 0;
    const minCharge = options.minCharge ?? defaults.minCharge ?? 0;

    const qtyWithLoss = applyLoss(baseQty, lossPercent);
    const finalQty = roundToStep(qtyWithLoss, roundTo);

    const subtotalCents = mulMoney(finalQty, unitPrice);
    const totalCents = applyMinCharge(subtotalCents, toCents(minCharge));

    const materials = this.getMaterials(input, finalQty);

    return {
      serviceType: this.serviceType,
      unitLabel: this.getUnitLabel(),
      optionsUsed: { lossPercent, roundTo, minCharge },
      breakdown: {
        baseQty,
        qtyWithLoss,
        finalQty,
        unitPrice,
        subtotal: fromCents(subtotalCents),
        total: fromCents(totalCents),
        totalCents
      },
      materials
    };
  }
}
