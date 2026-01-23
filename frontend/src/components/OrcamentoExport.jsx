import * as React from "react";

function moneyBRL(n) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return "—";
  return Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function nowPtBr() {
  try {
    return new Date().toLocaleString("pt-BR");
  } catch {
    return "";
  }
}

function Row({ label, value, strong }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-slate-600">{label}</span>
      <span className={["text-slate-900", strong ? "font-extrabold" : "font-bold"].join(" ")}>
        {value}
      </span>
    </div>
  );
}

/**
 * Template “limpo” para exportação PNG.
 * Ele NÃO é a tela do calheiro — é só o layout final do orçamento.
 */
export default function OrcamentoExport({
  companyName = "Benício Calhas",
  companyTagline = "Orçamento estimado — sistema interno",
  result,
  serviceName,
  complexity,
  unit = "m",
  quantity,
  flags
}) {
  const dateStr = nowPtBr();

  const materials = Array.isArray(result?.materialsSuggested) ? result.materialsSuggested : [];
  const alerts = Array.isArray(result?.alerts) ? result.alerts : [];

  const flagBadges = [
    flags?.metalRoof ? "Telha metálica" : null,
    flags?.manyJoints ? "Muitas emendas" : null,
    flags?.difficultAccess ? "Acesso difícil" : null
  ].filter(Boolean);

  return (
    <div
      className="w-[980px] bg-white rounded-[28px] overflow-hidden ring-1 ring-black/10 shadow-2xl"
      style={{
        fontFamily:
          'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, "Noto Sans", "Liberation Sans", sans-serif'
      }}
    >
      {/* HEADER */}
      <div className="px-8 py-7 bg-gradient-to-r from-yellow-200 to-yellow-100">
        <div className="flex items-start justify-between gap-8">
          <div>
            <div className="text-3xl font-extrabold text-slate-900">{companyName}</div>
            <div className="mt-1 text-sm text-slate-700">{companyTagline}</div>

            <div className="mt-3 text-xs text-slate-600 space-y-1">
              <div>
                <span className="font-semibold text-slate-700">Data:</span> {dateStr}
              </div>
              <div>
                <span className="font-semibold text-slate-700">Serviço:</span>{" "}
                {serviceName || result?.service?.name || "—"}
                {" • "}
                <span className="font-semibold text-slate-700">Complexidade:</span>{" "}
                {complexity || result?.service?.complexity || "—"}
              </div>
              <div>
                <span className="font-semibold text-slate-700">Quantidade:</span>{" "}
                {Number.isFinite(Number(quantity)) ? Number(quantity) : result?.service?.quantity || "—"} {unit}
              </div>
            </div>

            {flagBadges.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {flagBadges.map((t) => (
                  <span
                    key={t}
                    className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-white/70 ring-1 ring-black/10 text-slate-800"
                  >
                    {t}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          <div className="text-right">
            <div className="text-xs font-semibold text-slate-700">Total estimado</div>
            <div className="mt-2 text-5xl font-extrabold text-slate-900">{moneyBRL(result?.finalPrice)}</div>
            <div className="mt-2 text-sm text-slate-700">
              {result?.finalPricePerUnit ? (
                <>
                  <span className="font-extrabold">{moneyBRL(result.finalPricePerUnit)}</span>{" "}
                  <span className="text-slate-600 font-semibold">/ {unit}</span>
                </>
              ) : (
                "—"
              )}
            </div>
          </div>
        </div>
      </div>

      {/* BODY */}
      <div className="p-8 grid grid-cols-[1fr,360px] gap-7">
        {/* MATERIAIS */}
        <div>
          <div className="flex items-center justify-between">
            <div className="text-xl font-extrabold text-slate-900">Materiais sugeridos</div>
            <div className="text-xs text-slate-500">gerado automaticamente</div>
          </div>

          <div className="mt-4 space-y-3">
            {materials.length === 0 ? (
              <div className="rounded-2xl bg-slate-50 ring-1 ring-slate-200 p-4 text-sm text-slate-600">
                Nenhum material configurado para este serviço.
              </div>
            ) : (
              materials.map((m, idx) => (
                <div
                  key={m.id || `${m.name}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-white ring-1 ring-slate-200 px-4 py-3"
                >
                  <div>
                    <div className="text-sm font-extrabold text-slate-900">{m.name}</div>
                    <div className="text-xs text-slate-500">{m.id}</div>
                  </div>

                  <div className="text-right">
                    <div className="text-sm font-extrabold text-slate-900">
                      {m.qty} <span className="text-slate-600 font-semibold">{m.unit}</span>
                    </div>
                    <div className="text-[11px] text-slate-500">sugerido</div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* ALERTAS */}
          {alerts.length > 0 ? (
            <>
              <div className="mt-8 flex items-center justify-between">
                <div className="text-xl font-extrabold text-slate-900">Alertas</div>
                <div className="text-xs text-slate-500">recomendações do sistema</div>
              </div>

              <div className="mt-4 space-y-2">
                {alerts.map((a, idx) => {
                  const styles =
                    a.level === "danger"
                      ? "bg-red-50 ring-red-200 text-red-900"
                      : a.level === "warning"
                      ? "bg-yellow-50 ring-yellow-200 text-yellow-900"
                      : "bg-blue-50 ring-blue-200 text-blue-900";

                  const badge =
                    a.level === "danger" ? "URGENTE" : a.level === "warning" ? "ATENÇÃO" : "INFO";

                  return (
                    <div key={idx} className={`rounded-2xl ring-1 p-3 ${styles}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-sm font-extrabold">{a.title}</div>
                          <div className="mt-1 text-sm opacity-90">{a.message}</div>
                        </div>
                        <span className="shrink-0 text-[10px] font-extrabold px-2 py-1 rounded-full bg-white/70 ring-1 ring-black/5">
                          {badge}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : null}
        </div>

        {/* RESUMO */}
        <div className="rounded-[24px] bg-slate-50 ring-1 ring-slate-200 p-5">
          <div className="text-lg font-extrabold text-slate-900">Resumo do cálculo</div>

          <div className="mt-4 space-y-2 text-sm">
            <Row label="Base" value={moneyBRL(result?.base)} />
            <Row label="Acessórios" value={moneyBRL(result?.accessories)} />
            <Row label="Ajustes" value={moneyBRL(result?.adjustments)} />
            <Row label="Mão de obra" value={moneyBRL(result?.labor)} />
            <Row label="Overhead" value={moneyBRL(result?.overhead)} />
            <div className="border-t border-slate-200 my-3" />
            <Row label="Lucro" value={moneyBRL(result?.profit)} strong />
          </div>

          <div className="mt-5 rounded-2xl bg-white ring-1 ring-slate-200 p-4">
            <div className="text-xs font-semibold text-slate-600">Preço final</div>
            <div className="mt-1 text-3xl font-extrabold text-slate-900">{moneyBRL(result?.finalPrice)}</div>
            <div className="mt-2 text-[11px] text-slate-500">
              * estimativa automática. Pode variar conforme medidas reais e condições da obra.
            </div>
          </div>

          <div className="mt-4 text-[11px] text-slate-500">
            Sistema interno • não é proposta final para cliente • valores aproximados
          </div>
        </div>
      </div>
    </div>
  );
}
