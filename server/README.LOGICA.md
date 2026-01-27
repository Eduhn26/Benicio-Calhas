# Catálogo de Lógica de Orçamentos (Benicio Calhas)

Este documento descreve o motor de cálculo (POO) usado em `src/domain/services`.

## Estrutura do input (padrão)
```json
{
  "serviceType": "RUFO",
  "measurements": { "meters": 10, "pieces": 0 },
  "pricing": { "pricePerMeter": 45, "pricePerUnit": 0 },
  "options": { "lossPercent": 0.05, "roundTo": 0.5, "minCharge": 0 }
}
