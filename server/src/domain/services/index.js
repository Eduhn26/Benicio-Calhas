// src/domain/services/index.js
import { RufoServico } from "./RufoServico.js";
import { PingadeiraServico } from "./PingadeiraServico.js";
import { CalhaServico } from "./CalhaServico.js";
import { CondutorServico } from "./CondutorServico.js";
import { AcessorioServico } from "./AcessorioServico.js";

const registry = {
  RUFO: new RufoServico(),
  PINGADEIRA: new PingadeiraServico(),
  CALHA: new CalhaServico(),
  CONDUTOR: new CondutorServico(),
  ACESSORIO: new AcessorioServico()
};

export function getServico(serviceType) {
  const svc = registry[serviceType];
  if (!svc) {
    const err = new Error(`serviceType inválido: ${serviceType}`);
    err.statusCode = 422;
    throw err;
  }
  return svc;
}
