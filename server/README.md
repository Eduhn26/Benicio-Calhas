# Budget Engine (ESM refactor)

Refatoração do MVP para **ESM** (`import/export`) sem alterar a lógica de cálculo.

## Rodar
```bash
npm install
npm run dev
```

## Endpoints
- `GET /health`
- `GET /api/services`
- `POST /api/quote`

### Exemplo (POST /api/quote)
```json
{
  "serviceType": "RUFO",
  "meters": 10,
  "flags": { "manyJoints": true },
  "laborOverride": 0
}
```
