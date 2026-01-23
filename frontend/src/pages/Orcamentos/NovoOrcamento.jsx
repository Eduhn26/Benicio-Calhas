import * as React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { toPng } from "html-to-image";
import OrcamentoExport from "../../components/OrcamentoExport";

function moneyBRL(n) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return "—";
  return Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function ceilQty(x) {
  const n = Number(x);
  if (!Number.isFinite(n)) return 0;
  return Math.ceil(n);
}

function meetsWhen(when, flags) {
  if (!when) return true;
  if (when.any && Array.isArray(when.any)) return when.any.some((k) => Boolean(flags?.[k]));
  if (when.all && Array.isArray(when.all)) return when.all.every((k) => Boolean(flags?.[k]));
  return true;
}

function computeMaterialsFromRules({ rules, quantity, unit, flags }) {
  if (!Array.isArray(rules)) return [];
  const q = Number(quantity);
  if (!Number.isFinite(q) || q <= 0) return [];

  return rules
    .filter((r) => meetsWhen(r.when, flags))
    .map((r) => {
      const base = unit === "m" ? (r.qtyPerM ?? 0) * q : (r.qtyPerUnit ?? 0) * q;
      const qty = r.round === "ceil" ? ceilQty(base) : base;
      return { id: r.id, name: r.name, unit: r.unit, qty };
    })
    .filter((x) => x.qty > 0);
}

function Field({ label, children, hint }) {
  return (
    <div>
      <div className="text-xs font-semibold text-slate-600 mb-2">{label}</div>
      {children}
      {hint ? <div className="mt-2 text-xs text-slate-500">{hint}</div> : null}
    </div>
  );
}

function Input({ value, onChange, placeholder, type = "text", rightAddon, readOnly }) {
  return (
    <div className="flex items-stretch rounded-2xl bg-white ring-1 ring-slate-200 overflow-hidden">
      <input
        type={type}
        className={[
          "w-full px-4 py-3 outline-none text-slate-900 placeholder:text-slate-400",
          readOnly ? "bg-slate-50" : "bg-white"
        ].join(" ")}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        readOnly={readOnly}
      />
      {rightAddon ? (
        <div className="px-3 grid place-items-center bg-slate-50 ring-1 ring-slate-200 text-slate-500 text-sm">
          {rightAddon}
        </div>
      ) : null}
    </div>
  );
}

function Toggle({ label, checked, onChange }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className="flex items-center justify-between gap-3 w-full rounded-2xl bg-white ring-1 ring-slate-200 px-4 py-3 hover:bg-slate-50 transition"
    >
      <div className="text-sm font-semibold text-slate-800">{label}</div>
      <div className={["h-6 w-11 rounded-full p-1 transition", checked ? "bg-yellow-400" : "bg-slate-200"].join(" ")}>
        <div
          className={[
            "h-4 w-4 rounded-full bg-white shadow transition",
            checked ? "translate-x-5" : "translate-x-0"
          ].join(" ")}
        />
      </div>
    </button>
  );
}

/** ✅ sem ícones/emoji (mais “forte” visualmente) */
function MaterialRow({ item }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-white ring-1 ring-slate-200 px-4 py-3">
      <div>
        <div className="text-sm font-bold text-slate-900">{item.name}</div>
        <div className="text-xs text-slate-500">{item.id}</div>
      </div>

      <div className="text-right">
        <div className="text-sm font-extrabold text-slate-900">
          {item.qty} <span className="text-slate-600 font-semibold">{item.unit}</span>
        </div>
        <div className="text-xs text-slate-500">sugerido</div>
      </div>
    </div>
  );
}

function AlertCard({ alert }) {
  const styles =
    alert.level === "danger"
      ? "bg-red-50 ring-red-200 text-red-900"
      : alert.level === "warning"
        ? "bg-yellow-50 ring-yellow-200 text-yellow-900"
        : "bg-blue-50 ring-blue-200 text-blue-900";

  const badge =
    alert.level === "danger" ? "URGENTE" : alert.level === "warning" ? "ATENÇÃO" : "INFO";

  return (
    <div className={`rounded-2xl ring-1 p-3 ${styles}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm font-extrabold">{alert.title}</div>
          <div className="mt-1 text-sm opacity-90">{alert.message}</div>
        </div>
        <span className="shrink-0 text-[10px] font-extrabold px-2 py-1 rounded-full bg-white/70 ring-1 ring-black/5">
          {badge}
        </span>
      </div>
    </div>
  );
}

export default function NovoOrcamento() {
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);

  const [loadingQuote, setLoadingQuote] = useState(false);
  const [quoteError, setQuoteError] = useState("");

  const [form, setForm] = useState({
    serviceType: "",
    meters: "10",
    laborOverride: "",
    flags: {
      metalRoof: false,
      manyJoints: false,
      difficultAccess: false
    }
  });

  const [result, setResult] = useState(null);

  const servicesList = useMemo(() => (Array.isArray(services) ? services : []), [services]);
  const selectedService = useMemo(
    () => servicesList.find((s) => s.type === form.serviceType),
    [servicesList, form.serviceType]
  );

  const quantity = Number(form.meters);
  const unit = selectedService?.unit || "m";

  const localMaterials = useMemo(() => {
    if (!selectedService?.materialsRules) return [];
    return computeMaterialsFromRules({
      rules: selectedService.materialsRules,
      quantity,
      unit,
      flags: form.flags
    });
  }, [selectedService, quantity, unit, form.flags]);

  const materialsToRender = useMemo(() => {
    if (Array.isArray(result?.materialsSuggested) && result.materialsSuggested.length > 0) return result.materialsSuggested;
    return localMaterials;
  }, [result, localMaterials]);

  // load services
  useEffect(() => {
    let mounted = true;

    (async () => {
      setLoadingServices(true);
      try {
        const res = await axios.get("/api/services");
        const data = res.data;
        if (!mounted) return;
        setServices(Array.isArray(data) ? data : []);
      } catch {
        if (!mounted) return;
        setServices([]);
      } finally {
        if (!mounted) return;
        setLoadingServices(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  // ORÇAMENTO AO VIVO (debounce + cancel) + mão de obra
  const debounceRef = useRef(null);
  const abortRef = useRef(null);
  const lastKeyRef = useRef("");

  useEffect(() => {
    if (!form.serviceType) {
      setResult(null);
      setQuoteError("");
      return;
    }
    if (!Number.isFinite(quantity) || quantity <= 0) {
      setResult(null);
      setQuoteError("");
      return;
    }

    const laborOverrideNumber =
      form.laborOverride === "" || form.laborOverride === null || form.laborOverride === undefined
        ? undefined
        : Number(form.laborOverride);

    const payload = {
      serviceType: form.serviceType,
      meters: quantity,
      flags: form.flags,
      laborOverride: Number.isFinite(laborOverrideNumber) ? laborOverrideNumber : undefined
    };

    const key = JSON.stringify(payload);
    if (key === lastKeyRef.current) return;
    lastKeyRef.current = key;

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(async () => {
      if (abortRef.current) abortRef.current.abort();
      abortRef.current = new AbortController();

      setLoadingQuote(true);
      setQuoteError("");

      try {
        const { data } = await axios.post("/api/quote", payload, {
          headers: { "Content-Type": "application/json" },
          signal: abortRef.current.signal
        });

        setResult(data);

        // Se o usuário ainda não digitou mão de obra, preenche com a sugestão do backend
        if ((form.laborOverride === "" || form.laborOverride === null) && data?.laborSuggested != null) {
          setForm((p) => ({ ...p, laborOverride: String(data.laborSuggested) }));
        }
      } catch (e) {
        if (e?.name === "CanceledError" || e?.code === "ERR_CANCELED") return;
        setResult(null);
        setQuoteError(e?.response?.data?.error || "Erro ao calcular orçamento.");
      } finally {
        setLoadingQuote(false);
      }
    }, 350);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [form.serviceType, form.meters, form.flags, form.laborOverride, quantity]);

  const headerHint =
    selectedService?.name
      ? `${selectedService.name} • unidade: ${selectedService.unit} • complexidade: ${selectedService.complexity}`
      : "Escolha um serviço para ver os materiais sugeridos e gerar um orçamento.";

  // =========
  // EXPORTAR PNG (Opção A)
  // =========
  const exportRef = useRef(null);
  const [savingImage, setSavingImage] = useState(false);

  async function handleSaveImage() {
    if (!result?.finalPrice) return;
    if (!exportRef.current) return;

    setSavingImage(true);
    try {
      const dataUrl = await toPng(exportRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#ffffff"
      });

      const a = document.createElement("a");
      a.href = dataUrl;
      const safeName = (selectedService?.name || "orcamento")
        .toLowerCase()
        .replace(/[^\w]+/g, "-");
      a.download = `orcamento-${safeName}.png`;
      a.click();
    } catch (e) {
      console.error(e);
      alert("Não foi possível gerar a imagem. Tente novamente.");
    } finally {
      setSavingImage(false);
    }
  }

  // =========
  // WHATSAPP (Opção A via wa.me)
  // =========
  function buildFlagsText(flags) {
    const parts = [];
    if (flags?.metalRoof) parts.push("Telha metálica");
    if (flags?.manyJoints) parts.push("Muitas emendas");
    if (flags?.difficultAccess) parts.push("Acesso difícil");
    return parts.length ? parts.join(", ") : "Nenhuma";
  }

  function handleWhatsApp() {
    if (!result?.finalPrice) return;

    const today = new Date().toLocaleDateString("pt-BR");
    const mats = Array.isArray(materialsToRender) ? materialsToRender.slice(0, 5) : [];
    const matsText =
      mats.length > 0
        ? mats.map((m) => `- ${m.name}: ${m.qty} ${m.unit}`).join("\n")
        : "- (sem materiais configurados)";

    const alerts = Array.isArray(result?.alerts) ? result.alerts : [];
    const alertsText =
      alerts.length > 0
        ? alerts.slice(0, 4).map((a) => `- ${a.title}`).join("\n")
        : "- Nenhum alerta";

    const text = `
Olá! 👋

Somos da *Benício Calhas* e agradecemos a sua preferência.
Segue seu *orçamento estimado* (${today}):

*Serviço:* ${selectedService?.name || "Serviço"}
*Quantidade:* ${quantity} ${unit}
*Valor por ${unit}:* ${result?.finalPricePerUnit ? moneyBRL(result.finalPricePerUnit) : "—"}
*Total estimado:* ${moneyBRL(result.finalPrice)}

*Mão de obra:* ${result?.labor ? moneyBRL(result.labor) : "—"}

*Condições consideradas:*
${buildFlagsText(form.flags)}

*Materiais sugeridos (prévia):*
${matsText}

*Alertas do sistema:*
${alertsText}

_Obs: valores estimados e sujeitos à conferência em obra._
    `.trim();

    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr,360px] gap-6">
        {/* ESQUERDA */}
        <div className="rounded-[26px] bg-white ring-1 ring-black/5 shadow-[0_10px_30px_rgba(0,0,0,0.10)] overflow-hidden">
          <div className="px-6 py-5">
            <div className="text-3xl font-extrabold">Novo Orçamento</div>
            <div className="mt-2 text-sm text-slate-500">
              <span className="font-semibold text-slate-700">Orçamentos</span>{" "}
              <span className="text-slate-400">/</span> Novo
            </div>
            <div className="mt-2 text-xs text-slate-500">{headerHint}</div>
          </div>

          <div className="px-6 pb-6">
            <Field label="Tipo de Serviço">
              <div className="rounded-2xl bg-white ring-2 ring-yellow-300 shadow-sm overflow-hidden">
                <select
                  className="w-full px-4 py-3 outline-none text-slate-900 bg-white"
                  value={form.serviceType}
                  onChange={(e) => setForm((p) => ({ ...p, serviceType: e.target.value }))}
                  disabled={loadingServices}
                >
                  <option value="">{loadingServices ? "Carregando..." : "Selecione"}</option>
                  {servicesList.map((s) => (
                    <option key={s.type} value={s.type}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </Field>

            <div className="mt-6 rounded-[22px] bg-slate-50/70 ring-1 ring-slate-200 p-4">
              <div className="flex items-center justify-between">
                <div className="text-lg font-extrabold text-slate-900">Dados do Orçamento</div>
                <div className="text-xs text-slate-500">
                  {loadingQuote ? "Atualizando..." : result?.finalPrice ? "Atualizado" : "—"}
                </div>
              </div>

              <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Metragem (m)" hint="Ao digitar, o orçamento é recalculado automaticamente.">
                  <Input
                    type="number"
                    value={form.meters}
                    onChange={(e) => setForm((p) => ({ ...p, meters: e.target.value }))}
                    placeholder="Ex: 10"
                    rightAddon="m"
                  />
                </Field>

                <Field label="Valor por metro" hint="Atualiza ao vivo conforme metragem e opções.">
                  <Input
                    value={result?.finalPricePerUnit ? String(result.finalPricePerUnit) : ""}
                    onChange={() => {}}
                    placeholder="—"
                    rightAddon="R$/m"
                    readOnly
                  />
                </Field>

                <Field
                  label="Mão de obra (editável)"
                  hint={result?.laborSuggested != null ? `Sugestão do sistema: ${moneyBRL(result.laborSuggested)}` : "O sistema sugere automaticamente."}
                >
                  <Input
                    type="number"
                    value={form.laborOverride}
                    onChange={(e) => setForm((p) => ({ ...p, laborOverride: e.target.value }))}
                    placeholder="Ex: 500"
                    rightAddon="R$"
                  />
                </Field>
              </div>

              <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                <Toggle
                  label="Telha metálica"
                  checked={form.flags.metalRoof}
                  onChange={() => setForm((p) => ({ ...p, flags: { ...p.flags, metalRoof: !p.flags.metalRoof } }))}
                />
                <Toggle
                  label="Muitas emendas"
                  checked={form.flags.manyJoints}
                  onChange={() => setForm((p) => ({ ...p, flags: { ...p.flags, manyJoints: !p.flags.manyJoints } }))}
                />
                <Toggle
                  label="Acesso difícil"
                  checked={form.flags.difficultAccess}
                  onChange={() => setForm((p) => ({ ...p, flags: { ...p.flags, difficultAccess: !p.flags.difficultAccess } }))}
                />
              </div>

              {quoteError ? <div className="mt-3 text-sm text-red-600 font-semibold">{quoteError}</div> : null}
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between">
                <div className="text-lg font-extrabold text-slate-900">Materiais sugeridos</div>
                <div className="text-xs text-slate-500">Atualiza conforme serviço e flags</div>
              </div>

              {!form.serviceType ? (
                <div className="mt-3 rounded-2xl bg-white ring-1 ring-slate-200 p-4 text-sm text-slate-600">
                  Selecione um serviço para ver a lista de materiais.
                </div>
              ) : (
                <div className="mt-3 space-y-3">
                  {materialsToRender.length === 0 ? (
                    <div className="rounded-2xl bg-white ring-1 ring-slate-200 p-4 text-sm text-slate-600">
                      Nenhum material configurado para este serviço.
                    </div>
                  ) : (
                    materialsToRender.map((m) => <MaterialRow key={m.id || m.name} item={m} />)
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* DIREITA */}
        <div className="rounded-[26px] bg-white ring-1 ring-black/5 shadow-[0_10px_30px_rgba(0,0,0,0.10)] overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100">
            <div className="text-xl font-extrabold">Resumo</div>
            <div className="text-sm text-slate-500 mt-1">Prévia do orçamento (ao vivo)</div>
          </div>

          <div className="p-6 space-y-4">
            <div className="rounded-2xl bg-yellow-50 ring-1 ring-yellow-200 p-4">
              <div className="text-xs font-semibold text-yellow-900/80">Total estimado</div>
              <div className="mt-2 text-3xl font-extrabold text-slate-900">
                {result?.finalPrice ? moneyBRL(result.finalPrice) : "—"}
              </div>
              <div className="mt-2 text-sm text-slate-600">
                {result?.finalPricePerUnit ? (
                  <>
                    <span className="font-bold">{moneyBRL(result.finalPricePerUnit)}</span> por {unit}
                  </>
                ) : (
                  "Selecione um serviço e preencha a metragem."
                )}
              </div>

              {/* BOTÃO SALVAR PNG */}
              <button
                type="button"
                onClick={handleSaveImage}
                disabled={!result?.finalPrice || savingImage}
                className={[
                  "mt-4 w-full rounded-2xl font-extrabold py-3 transition",
                  !result?.finalPrice || savingImage
                    ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                    : "bg-yellow-400 hover:bg-yellow-300 text-slate-900"
                ].join(" ")}
              >
                {savingImage ? "Gerando imagem..." : "Salvar como imagem (PNG)"}
              </button>

              {/* BOTÃO WHATSAPP */}
              <button
                type="button"
                onClick={handleWhatsApp}
                disabled={!result?.finalPrice}
                className={[
                  "mt-2 w-full rounded-2xl font-extrabold py-3 transition",
                  !result?.finalPrice
                    ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                    : "bg-green-600 hover:bg-green-500 text-white"
                ].join(" ")}
              >
                Enviar para WhatsApp
              </button>
            </div>

            <div className="rounded-2xl bg-white ring-1 ring-slate-200 p-4">
              <div className="text-sm font-extrabold text-slate-900">Itens do cálculo</div>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Base</span>
                  <span className="font-bold">{result?.base ? moneyBRL(result.base) : "—"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Acessórios (%)</span>
                  <span className="font-bold">{result?.accessories ? moneyBRL(result.accessories) : "—"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Ajustes</span>
                  <span className="font-bold">{result?.adjustments ? moneyBRL(result.adjustments) : "—"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Mão de obra</span>
                  <span className="font-bold">{result?.labor ? moneyBRL(result.labor) : "—"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Overhead</span>
                  <span className="font-bold">{result?.overhead ? moneyBRL(result.overhead) : "—"}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Lucro</span>
                  <span className="font-bold">{result?.profit ? moneyBRL(result.profit) : "—"}</span>
                </div>
              </div>
            </div>

            {Array.isArray(result?.alerts) && result.alerts.length > 0 ? (
              <div className="space-y-2">
                {result.alerts.map((a, idx) => (
                  <AlertCard key={idx} alert={a} />
                ))}
              </div>
            ) : null}

            <div className="text-xs text-slate-500">
              * Atualização automática com debounce para evitar recalcular a cada tecla.
            </div>
          </div>
        </div>
      </div>

      {/* TEMPLATE OFFSCREEN PARA EXPORTAÇÃO */}
      <div className="fixed -left-[99999px] top-0">
        <div ref={exportRef}>
          <OrcamentoExport
            companyName="Benício Calhas"
            companyTagline="Orçamento estimado — uso interno"
            result={result}
            serviceName={selectedService?.name}
            complexity={selectedService?.complexity}
            unit={unit}
            quantity={quantity}
            flags={form.flags}
          />
        </div>
      </div>
    </>
  );
}
