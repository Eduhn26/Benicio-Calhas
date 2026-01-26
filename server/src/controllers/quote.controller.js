import { calculate } from "../domain/services/quote.service.js";

export const create = (req, res) => {
  try {
    const { serviceType, meters, flags, laborOverride } = req.body ?? {};

    const result = calculate({
      serviceType,
      meters,
      flags: flags || {},
      laborOverride,
    });

    res.json(result);
  } catch (e) {
    res.status(400).json({ error: e?.message || "Erro ao calcular orçamento." });
  }
};
