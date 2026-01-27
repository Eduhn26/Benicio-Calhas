import services from "../domain/services/services.config.js";

export const list = (req, res) => {
  const list = Object.entries(services).map(([type, s]) => ({ type, ...s }));
  res.json(list);
};
