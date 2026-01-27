import { describe, test, expect, beforeAll, afterAll } from "@jest/globals";
import { calculate } from "../src/domain/services/quote.service.js";
import services from "../src/domain/services/services.config.js";

const approx = (a, b, decimals = 2) => {
  const p = 10 ** decimals;
  return Math.round(a * p) === Math.round(b * p);
};

describe("quote.service.calculate (completo)", () => {
  test("deve lançar erro para serviceType inválido", () => {
    expect(() => calculate({ serviceType: "INVALIDO", meters: 10 })).toThrow("Serviço inválido.");
  });

  test("deve lançar erro para meters inválido", () => {
    expect(() => calculate({ serviceType: "RUFO", meters: 0 })).toThrow("Metragem/quantidade inválida.");
    expect(() => calculate({ serviceType: "RUFO", meters: -1 })).toThrow("Metragem/quantidade inválida.");
    expect(() => calculate({ serviceType: "RUFO", meters: NaN })).toThrow("Metragem/quantidade inválida.");
  });

  test("deve retornar estrutura básica esperada", () => {
    const r = calculate({ serviceType: "RUFO", meters: 10 });

    expect(r).toHaveProperty("service");
    expect(r).toHaveProperty("inputs");
    expect(r).toHaveProperty("finalPrice");
    expect(r).toHaveProperty("finalPricePerUnit");
    expect(r).toHaveProperty("materialsSuggested");
    expect(r).toHaveProperty("alerts");

    expect(r.service).toMatchObject({
      type: "RUFO",
      unit: "m",
      quantity: 10
    });

    expect(typeof r.finalPrice).toBe("number");
    expect(r.finalPrice).toBeGreaterThan(0);
  });

  test("finalPrice deve ser >= minimumPrice; minimumPriceApplied coerente", () => {
    // LIMPEZA tem mínimo 200 e base por metro 18 => 1m deve aplicar mínimo
    const low = calculate({ serviceType: "LIMPEZA", meters: 1 });
    expect(low.inputs.minimumPrice).toBeGreaterThan(0);
    expect(low.finalPrice).toBeGreaterThanOrEqual(low.inputs.minimumPrice);
    expect(low.minimumPriceApplied).toBe(true);
    expect(low.finalPrice).toBe(low.inputs.minimumPrice);

    // RUFO com 10m geralmente passa do mínimo 600 => não deve aplicar
    const ok = calculate({ serviceType: "RUFO", meters: 10 });
    expect(ok.finalPrice).toBeGreaterThanOrEqual(ok.inputs.minimumPrice);
    expect(ok.minimumPriceApplied).toBe(false);
  });

  test("finalPricePerUnit deve ser finalPrice / quantity (aprox.)", () => {
    const r = calculate({ serviceType: "PINGADEIRA", meters: 13 });
    const expected = r.finalPrice / r.service.quantity;
    expect(approx(r.finalPricePerUnit, expected, 2)).toBe(true);
  });

test("adjustmentsPercent deve aumentar com flags e respeitar teto de 0.15", () => {
  const base = calculate({ serviceType: "RUFO", meters: 10, flags: {} });

  const withSomeFlags = calculate({
    serviceType: "RUFO",
    meters: 10,
    flags: { metalRoof: true, manyJoints: true, difficultAccess: true, needRepair: true }
  });

  // 1) Deve aumentar em relação ao baseline
  expect(withSomeFlags.inputs.adjustmentsPercent).toBeGreaterThan(base.inputs.adjustmentsPercent);

  // 2) Deve respeitar o teto
  expect(withSomeFlags.inputs.adjustmentsPercent).toBeLessThanOrEqual(0.15);

  // 3) E deve gerar ajustes > 0
  expect(withSomeFlags.adjustments).toBeGreaterThan(0);
});



  describe("materiais sugeridos (materialsRules + when)", () => {
    test("RUFO sem flags não deve incluir FITA_BUTILICA", () => {
      const r = calculate({ serviceType: "RUFO", meters: 10, flags: {} });
      const ids = r.materialsSuggested.map((m) => m.id);
      expect(ids).not.toContain("FITA_BUTILICA");
    });

    test("RUFO com metalRoof deve incluir FITA_BUTILICA", () => {
      const r = calculate({ serviceType: "RUFO", meters: 10, flags: { metalRoof: true } });
      const ids = r.materialsSuggested.map((m) => m.id);
      expect(ids).toContain("FITA_BUTILICA");
    });

    test("RUFO com manyJoints deve incluir PARAFUSO", () => {
      const r = calculate({ serviceType: "RUFO", meters: 10, flags: { manyJoints: true } });
      const ids = r.materialsSuggested.map((m) => m.id);
      expect(ids).toContain("PARAFUSO");
    });

    test("RUFO com difficultAccess deve incluir SUPORTE_RUFO", () => {
      const r = calculate({ serviceType: "RUFO", meters: 10, flags: { difficultAccess: true } });
      const ids = r.materialsSuggested.map((m) => m.id);
      expect(ids).toContain("SUPORTE_RUFO");
    });

    test("quando quantity <= 0, materialsSuggested deve ser vazio (protegido por validação)", () => {
      expect(() => calculate({ serviceType: "RUFO", meters: 0 })).toThrow();
    });
  });

  describe("unidade 'un' (COIFA) deve usar qtyPerUnit", () => {
    test("COIFA 2 unidades => materiais por unidade (ceil quando indicado)", () => {
      const r = calculate({ serviceType: "COIFA", meters: 2, flags: {} });
      expect(r.service.unit).toBe("un");
      expect(r.service.quantity).toBe(2);

      const byId = Object.fromEntries(r.materialsSuggested.map((m) => [m.id, m]));

      // qtyPerUnit: 1 por unidade => 2
      expect(byId.COIFA_GALV).toBeDefined();
      expect(byId.COIFA_GALV.qty).toBe(2);

      // PU_CINZA: 0.5 por unidade => 1.0 => ceil => 1
      expect(byId.PU_CINZA).toBeDefined();
      expect(byId.PU_CINZA.qty).toBe(1);

      // REBITE_4MM: 12 por unidade => 24 => ceil => 24
      expect(byId.REBITE_4MM).toBeDefined();
      expect(byId.REBITE_4MM.qty).toBe(24);
    });
  });

  describe("laborOverride e alert de mão de obra abaixo da sugestão", () => {
    test("laborOverride=0 deve usar 0 e gerar warning de mão de obra abaixo da sugestão", () => {
      const r = calculate({
        serviceType: "RUFO",
        meters: 10,
        laborOverride: 0
      });

      expect(r.labor).toBe(0); // round2(0)
      expect(r.laborSuggested).toBeGreaterThan(0);

      const titles = r.alerts.map((a) => a.title);
      expect(titles).toContain("Mão de obra abaixo da sugestão");
    });

    test("laborOverride negativo deve ser ignorado (usa sugerido)", () => {
      const r = calculate({
        serviceType: "RUFO",
        meters: 10,
        laborOverride: -10
      });

      // Quando inválido (<0), cai no sugerido
      expect(approx(r.labor, r.laborSuggested, 2)).toBe(true);
    });
  });

  describe("alerts de margem (criando serviço fake só para testar limiares)", () => {
    const KEY = "__TEST_LOW_MARGIN__";
    const original = services[KEY];

    beforeAll(() => {
      services[KEY] = {
        name: "Serviço Teste (margem baixa)",
        complexity: "BAIXA",
        unit: "m",
        basePricePerMeter: 10,
        accessoriesPercent: 0,
        overheadPercent: 0,
        marginPercent: 0.15, // => profitPercent ~ 0.130, deve disparar "Margem muito baixa"
        minimumPrice: 0,
        materialsRules: []
      };
    });

    afterAll(() => {
      if (original) services[KEY] = original;
      else delete services[KEY];
    });

    test("deve gerar 'Margem muito baixa' quando profitPercent < 0.18", () => {
      const r = calculate({ serviceType: KEY, meters: 10 });
      const titles = r.alerts.map((a) => a.title);
      expect(titles).toContain("Margem muito baixa");
    });

    test("obra grande (>=50) com margem baixa deve gerar alerta específico", () => {
      const r = calculate({ serviceType: KEY, meters: 50 });
      const titles = r.alerts.map((a) => a.title);
      expect(titles).toContain("Obra grande com margem baixa");
    });
  });

  describe("cobertura ampla: todos os serviços do catálogo devem calcular", () => {
    test("para cada serviceType do services.config, deve retornar finalPrice > 0", () => {
      const keys = Object.keys(services);

      for (const serviceType of keys) {
        // Evita incluir o serviço fake se este teste rodar depois do describe de fake (ordem pode variar)
        if (serviceType.startsWith("__TEST_")) continue;

        const cfg = services[serviceType];
        const quantity = cfg.unit === "un" ? 2 : 10;

        const r = calculate({ serviceType, meters: quantity });
        expect(r.finalPrice).toBeGreaterThan(0);
        expect(r.service.type).toBe(serviceType);
        expect(r.service.unit).toBe(cfg.unit);
      }
    });
  });
});
