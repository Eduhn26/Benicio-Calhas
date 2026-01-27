import * as React from "react";
import NovoOrcamento from "./pages/Orcamentos/NovoOrcamento";

export default function App() {
  return (
    <div className="min-h-screen bg-yellow-400">
      {/* Topbar mais “pro” */}
      <header className="px-6 pt-6">
        <div className="mx-auto max-w-6xl rounded-3xl bg-yellow-400/70 ring-1 ring-black/5 shadow-[0_20px_60px_rgba(0,0,0,0.15)]">
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-white/70 ring-1 ring-black/10 grid place-items-center">
                <span className="text-xl">🏠</span>
              </div>
              <div className="leading-tight">
                <div className="text-2xl font-extrabold">Benício</div>
                <div className="-mt-1 text-2xl font-extrabold">Calhas</div>
              </div>
            </div>

            <nav className="hidden md:flex items-center gap-2">
              <button className="px-4 py-2 rounded-xl font-semibold text-slate-900 bg-white/40 ring-1 ring-black/5">
                Orçamentos
              </button>
              <button className="px-4 py-2 rounded-xl font-semibold text-slate-900/80 hover:text-slate-900">
                Materiais
              </button>
              <button className="px-4 py-2 rounded-xl font-semibold text-slate-900/80 hover:text-slate-900">
                Estoque
              </button>
            </nav>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-2xl bg-white/40 ring-1 ring-black/5 px-3 py-2">
                <div className="h-8 w-8 rounded-full bg-white/80 ring-1 ring-black/10 grid place-items-center text-xs font-bold">
                  J
                </div>
                <div className="text-sm font-semibold">Olá, João</div>
              </div>
              <button
                className="h-10 w-10 rounded-2xl bg-white/40 ring-1 ring-black/5 grid place-items-center hover:bg-white/60 transition"
                type="button"
                aria-label="Configurações"
              >
                ⚙️
              </button>
            </div>
          </div>

          <div className="h-1 bg-gradient-to-r from-transparent via-white/40 to-transparent" />
        </div>
      </header>

      {/* Conteúdo */}
      <main className="px-6 pb-14">
        <div className="mx-auto max-w-6xl mt-6 rounded-[28px] bg-paper bg-white/50 ring-1 ring-black/5 shadow-[0_20px_60px_rgba(0,0,0,0.15)] overflow-hidden">
          <div className="p-6">
            <NovoOrcamento />
          </div>
        </div>
      </main>
    </div>
  );
}
