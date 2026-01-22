const services = require("../domain/services/services.config");

exports.list = (req, res) => {
  const list = Object.entries(services).map(([type, s]) => ({
    type,
    ...s, // ✅ manda completo (materialsRules, preços, percentuais, etc.)
  }));

  res.json(list);
};
