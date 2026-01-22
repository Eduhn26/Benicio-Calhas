const quoteService = require("../domain/services/quote.service");

exports.create = (req, res) => {
  try {
    const { serviceType, meters, flags, laborOverride } = req.body || {};

    const result = quoteService.calculate({
      serviceType,
      meters,
      flags: flags || {},
      laborOverride,
    });

    res.json(result);
  } catch (e) {
    res.status(400).json({ error: e.message || "Erro ao calcular orçamento." });
  }
};
