import services from "./services.config.js";

const DEFAULTS = {
  overheadPercent: 0.08,
  laborPercentByComplexity: { BAIXA: 0.25, BAIXA_MEDIA: 0.3, MEDIA: 0.35, ALTA: 0.5 },
  adjustmentsByFlag: { metalRoof: 0.03, manyJoints: 0.03, difficultAccess: 0.04, needRepair: 0.02 },
  maxAdjustmentsPercent: 0.15,
};

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

const ceilQty = (x) => {
  const n = Number(x);
  return Number.isFinite(n) ? Math.ceil(n) : 0;
};

const meetsWhen = (when, flags) => {
  if (!when) return true;
  if (Array.isArray(when.any)) return when.any.some((k) => Boolean(flags?.[k]));
  if (Array.isArray(when.all)) return when.all.every((k) => Boolean(flags?.[k]));
  return true;
};

const computeMaterialsFromRules = ({ rules, quantity, unit, flags }) => {
  const q = Number(quantity);
  if (!Array.isArray(rules) || !Number.isFinite(q) || q <= 0) return [];

  return rules
    .filter((r) => meetsWhen(r.when, flags))
    .map((r) => {
      const base = unit === "m" ? (r.qtyPerM ?? 0) * q : (r.qtyPerUnit ?? 0) * q;
      const qty = r.round === "ceil" ? ceilQty(base) : base;
      return { id: r.id, name: r.name, unit: r.unit, qty };
    })
    .filter((x) => x.qty > 0);
};

const computeAdjustmentsPercent = (flags = {}) => {
  let total = 0;
  for (const [flag, pct] of Object.entries(DEFAULTS.adjustmentsByFlag)) if (flags[flag]) total += pct;
  return Math.min(total, DEFAULTS.maxAdjustmentsPercent);
};

const computeAlerts = ({ service, quantity, calculatedPrice, minimumPriceApplied, profitPercent, laborSuggested, laborChosen }) => {
  const alerts = [];

  if (minimumPriceApplied) {
    alerts.push({
      level: "info",
      title: "Preço mínimo aplicado",
      message: `O cálculo ficou abaixo do mínimo do serviço. Foi aplicado o mínimo de R$ ${round2(service.minimumPrice)}.`,
    });
  }

  if (profitPercent < 0.18) {
    alerts.push({
      level: "danger",
      title: "Margem muito baixa",
      message: `Sua margem ficou em ${(profitPercent * 100).toFixed(1)}%. Ajuste mão de obra, margem ou revise o preço base.`,
    });
  } else if (profitPercent < 0.25) {
    alerts.push({
      level: "warning",
      title: "Margem apertada",
      message: `Sua margem ficou em ${(profitPercent * 100).toFixed(1)}%. Pode valer a pena revisar mão de obra ou margem.`,
    });
  }

  if (laborChosen < laborSuggested * 0.8) {
    alerts.push({
      level: "warning",
      title: "Mão de obra abaixo da sugestão",
      message: `Você colocou R$ ${round2(laborChosen)} mas o sugerido é ~R$ ${round2(laborSuggested)}. Risco de subestimar tempo.`,
    });
  }

  if (Number(quantity) >= 50 && profitPercent < 0.22) {
    alerts.push({
      level: "warning",
      title: "Obra grande com margem baixa",
      message: "Em metragem alta, pequenas variações viram prejuízo. Considere subir a mão de obra ou revisar percentuais.",
    });
  }

  return alerts;
};

export const calculate = ({ serviceType, meters, flags = {}, laborOverride }) => {
  const cfg = services[serviceType];
  if (!cfg) throw new Error("Serviço inválido.");

  const quantity = Number(meters);
  if (!Number.isFinite(quantity) || quantity <= 0) throw new Error("Metragem/quantidade inválida.");

  const unit = cfg.unit || "m";

  const basePricePerUnit = Number(cfg.basePricePerMeter ?? cfg.basePricePerUnit ?? 0);
  const base = basePricePerUnit * quantity;

  const accessoriesPercent = Number(cfg.accessoriesPercent ?? 0);
  const accessories = base * accessoriesPercent;

  const adjustmentsPercent = computeAdjustmentsPercent(flags);
  const adjustments = (base + accessories) * adjustmentsPercent;

  const complexity = cfg.complexity || "BAIXA";
  const laborPct = DEFAULTS.laborPercentByComplexity[complexity] ?? 0.3;
  const laborSuggested = (base + accessories) * laborPct;

  const laborChosen = Number.isFinite(Number(laborOverride)) && Number(laborOverride) >= 0 ? Number(laborOverride) : laborSuggested;

  const subtotal = base + accessories + adjustments + laborChosen;

  const overheadPercent = Number(cfg.overheadPercent ?? DEFAULTS.overheadPercent);
  const overhead = subtotal * overheadPercent;

  const marginPercent = Number(cfg.marginPercent ?? 0.35);
  const profit = (subtotal + overhead) * marginPercent;

  const calculatedPrice = subtotal + overhead + profit;

  const minimumPrice = Number(cfg.minimumPrice ?? 0);
  const finalPrice = Math.max(minimumPrice, calculatedPrice);
  const minimumPriceApplied = finalPrice > calculatedPrice;

  const finalPricePerUnit = finalPrice / quantity;

  const materialsSuggested = computeMaterialsFromRules({ rules: cfg.materialsRules, quantity, unit, flags });

  const profitPercent = finalPrice > 0 ? profit / finalPrice : 0;

  const alerts = computeAlerts({
    service: cfg,
    quantity,
    calculatedPrice,
    minimumPriceApplied,
    profitPercent,
    laborSuggested,
    laborChosen,
  });

  return {
    service: { type: serviceType, name: cfg.name, unit, quantity, complexity },
    inputs: {
      basePricePerUnit,
      accessoriesPercent,
      adjustmentsPercent,
      overheadPercent,
      marginPercent,
      minimumPrice,
      laborSuggested: round2(laborSuggested),
      laborChosen: round2(laborChosen),
    },
    base: round2(base),
    accessories: round2(accessories),
    adjustments: round2(adjustments),
    labor: round2(laborChosen),
    laborSuggested: round2(laborSuggested),
    overhead: round2(overhead),
    profit: round2(profit),
    profitPercent: round2(profitPercent),
    calculatedPrice: round2(calculatedPrice),
    finalPrice: round2(finalPrice),
    finalPricePerUnit: round2(finalPricePerUnit),
    minimumPriceApplied,
    materialsSuggested,
    alerts,
  };
};
