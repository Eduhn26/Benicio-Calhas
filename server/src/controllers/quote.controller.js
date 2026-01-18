import { calculateQuote } from "../services/quote.service.js";

export function calculate(req, res, next) {
  try {
    const result = calculateQuote(req.body);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}
