import request from "supertest";
import app from "../src/app.js";

describe("Quote calculation - core engine", () => {
  test("RUFO 10m, 45/m, sem perda => 450", async () => {
    const res = await request(app)
      .post("/api/quotes/calculate")
      .send({
        serviceType: "RUFO",
        measurements: { meters: 10 },
        pricing: { pricePerMeter: 45 },
        options: { lossPercent: 0, roundTo: 0 }
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.quote.breakdown.total).toBe(450);
    expect(res.body.quote.breakdown.finalQty).toBe(10);
  });

  test("RUFO 10m, 45/m, perda 10% => 11m => 495", async () => {
    const res = await request(app)
      .post("/api/quotes/calculate")
      .send({
        serviceType: "RUFO",
        measurements: { meters: 10 },
        pricing: { pricePerMeter: 45 },
        options: { lossPercent: 0.1, roundTo: 0 }
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.quote.breakdown.finalQty).toBe(11);
    expect(res.body.quote.breakdown.total).toBe(495);
  });

  test("CONDUTOR 7.3m com roundTo 1 => 8m", async () => {
    const res = await request(app)
      .post("/api/quotes/calculate")
      .send({
        serviceType: "CONDUTOR",
        measurements: { meters: 7.3 },
        pricing: { pricePerMeter: 20 },
        options: { roundTo: 1 }
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.quote.breakdown.finalQty).toBe(8);
    expect(res.body.quote.breakdown.total).toBe(160);
  });

  test("ACESSORIO 6 un com 12/un => 72", async () => {
    const res = await request(app)
      .post("/api/quotes/calculate")
      .send({
        serviceType: "ACESSORIO",
        measurements: { pieces: 6 },
        pricing: { pricePerUnit: 12 }
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.quote.breakdown.finalQty).toBe(6);
    expect(res.body.quote.breakdown.total).toBe(72);
  });

  test("Erro: serviceType inválido", async () => {
    const res = await request(app)
      .post("/api/quotes/calculate")
      .send({
        serviceType: "NADA_A_VER",
        measurements: { meters: 10 },
        pricing: { pricePerMeter: 10 }
      });

    expect(res.statusCode).toBe(422);
  });

  test("Erro: meters faltando no RUFO", async () => {
    const res = await request(app)
      .post("/api/quotes/calculate")
      .send({
        serviceType: "RUFO",
        measurements: { },
        pricing: { pricePerMeter: 45 }
      });

    expect(res.statusCode).toBe(422);
  });

    test("RUFO defaults: 10.2m, 45/m, perda 5% e round 0.5 (default) => 11.0m => 495", async () => {
    const res = await request(app)
      .post("/api/quotes/calculate")
      .send({
        serviceType: "RUFO",
        measurements: { meters: 10.2 },
        pricing: { pricePerMeter: 45 }
        // sem options -> usa defaults do RUFO
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.quote.optionsUsed.lossPercent).toBe(0.05);
    expect(res.body.quote.optionsUsed.roundTo).toBe(0.5);
    expect(res.body.quote.breakdown.finalQty).toBe(11);
    expect(res.body.quote.breakdown.total).toBe(495);
  });

  test("RUFO minCharge: total menor que mínimo deve subir para minCharge", async () => {
    const res = await request(app)
      .post("/api/quotes/calculate")
      .send({
        serviceType: "RUFO",
        measurements: { meters: 1 }, // 1m
        pricing: { pricePerMeter: 10 },
        options: { lossPercent: 0, roundTo: 0, minCharge: 100 } // R$100 mínimo
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.quote.breakdown.total).toBe(100);
  });

  test("CONDUTOR defaults: 7.3m roundTo 1 (default) => 8m", async () => {
    const res = await request(app)
      .post("/api/quotes/calculate")
      .send({
        serviceType: "CONDUTOR",
        measurements: { meters: 7.3 },
        pricing: { pricePerMeter: 20 }
        // sem options -> usa roundTo 1 default
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.quote.optionsUsed.roundTo).toBe(1);
    expect(res.body.quote.breakdown.finalQty).toBe(8);
    expect(res.body.quote.breakdown.total).toBe(160);
  });

  test("CALHA defaults: 10.1m, 30/m, perda 3% e round 1 (default) => 11m => 330", async () => {
  const res = await request(app)
    .post("/api/quotes/calculate")
    .send({
      serviceType: "CALHA",
      measurements: { meters: 10.1 },
      pricing: { pricePerMeter: 30 }
      // sem options -> usa defaults da CALHA
    });

  expect(res.statusCode).toBe(200);
  expect(res.body.quote.optionsUsed.lossPercent).toBe(0.03);
  expect(res.body.quote.optionsUsed.roundTo).toBe(1);
  expect(res.body.quote.breakdown.finalQty).toBe(11);
  expect(res.body.quote.breakdown.total).toBe(330);
});

test("PINGADEIRA defaults: 10.1m, 35/m, perda 2% e round 0.5 (default) => 10.5m => 367.5", async () => {
  const res = await request(app)
    .post("/api/quotes/calculate")
    .send({
      serviceType: "PINGADEIRA",
      measurements: { meters: 10.1 },
      pricing: { pricePerMeter: 35 }
      // sem options -> usa defaults da PINGADEIRA
    });

  expect(res.statusCode).toBe(200);
  expect(res.body.quote.optionsUsed.lossPercent).toBe(0.02);
  expect(res.body.quote.optionsUsed.roundTo).toBe(0.5);
  expect(res.body.quote.breakdown.finalQty).toBe(10.5);
  expect(res.body.quote.breakdown.total).toBe(367.5);
});

test("ACESSORIO sem defaults: 6 un, 12/un => 72", async () => {
  const res = await request(app)
    .post("/api/quotes/calculate")
    .send({
      serviceType: "ACESSORIO",
      measurements: { pieces: 6 },
      pricing: { pricePerUnit: 12 }
    });

  expect(res.statusCode).toBe(200);
  expect(res.body.quote.optionsUsed.lossPercent).toBe(0);
  expect(res.body.quote.optionsUsed.roundTo).toBe(0);
  expect(res.body.quote.breakdown.finalQty).toBe(6);
  expect(res.body.quote.breakdown.total).toBe(72);
});


});
