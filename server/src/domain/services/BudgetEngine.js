class BudgetEngine {
  static round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  static calculate({
    basePricePerMeter,
    quantity,
    accessoriesPercent,
    adjustmentsPercent = 0,
    overheadPercent = 0.08,
    marginPercent,
    minimumPrice
  }) {
    const base = basePricePerMeter * quantity;
    const accessories = base * accessoriesPercent;
    const adjustments = (base + accessories) * adjustmentsPercent;
    const overhead = (base + accessories + adjustments) * overheadPercent;
    const subtotal = base + accessories + adjustments + overhead;
    const profit = subtotal * marginPercent;
    const calculatedPrice = subtotal + profit;
    const finalPrice = Math.max(calculatedPrice, minimumPrice);

    const roundedFinal = this.round2(finalPrice);

    return {
      base: this.round2(base),
      accessories: this.round2(accessories),
      adjustments: this.round2(adjustments),
      overhead: this.round2(overhead),
      profit: this.round2(profit),
      calculatedPrice: this.round2(calculatedPrice),
      finalPrice: roundedFinal,
      finalPricePerUnit: this.round2(roundedFinal / quantity)
    };
  }
}

module.exports = BudgetEngine;
