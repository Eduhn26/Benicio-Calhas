import { getServico } from "../domain/services/index.js";

export function calculateQuote(input) {
  const { serviceType } = input ?? {};
  const servico = getServico(serviceType);
  const result = servico.run(input);

  return {
    quote: {
      serviceType: result.serviceType,
      unitLabel: result.unitLabel,
      optionsUsed: result.optionsUsed,
      breakdown: result.breakdown
    },
    materials: result.materials
  };
}
