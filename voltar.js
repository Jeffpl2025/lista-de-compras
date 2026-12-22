// Botão / gesto "voltar" do Android:
// - com o leitor, a confirmação do produto ou uma pergunta abertos -> fecha só essa janela;
// - sem nada aberto -> sai do app (comportamento normal).
// Funciona no app Android (Capacitor) e no app instalado pelo Chrome (PWA).
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  // Da mais "de cima" para a mais "de baixo": [elemento, como fechar]
  const CAMADAS = [
    ["modal", () => $("mnao").click()],
    ["painel", () => $("cdFechar").click()],
    ["recentes", () => $("rcFechar").click()],
    ["achado", () => $("achCancelar").click()],
    ["scan", () => $("scanFechar").click()]
  ];
  const aberta = () => CAMADAS.find(([id]) => { const el = $(id); return el && el.classList.contains("on"); });
  function fechaTopo() { const c = aberta(); if (c) { c[1](); return true; } return false; }

  const C = window.Capacitor;
  const nativo = !!(C && C.isNativePlatform && C.isNativePlatform());

  if (nativo) {
    const App = C.Plugins && C.Plugins.App;
    if (!App) return;
    App.addListener("backButton", () => { if (!fechaTopo()) App.exitApp(); });
    return;
  }

  // PWA: cria uma "página" no histórico enquanto houver janela aberta,
  // assim o voltar do Android fecha a janela em vez de sair do app.
  let temEntrada = false, ignorar = false;
  function sincroniza() {
    const algo = !!aberta();
    if (algo && !temEntrada) { history.pushState({ camada: true }, ""); temEntrada = true; }
    else if (!algo && temEntrada) { temEntrada = false; ignorar = true; history.back(); }
  }
  window.addEventListener("popstate", () => {
    if (ignorar) { ignorar = false; return; }
    if (temEntrada) { temEntrada = false; fechaTopo(); sincroniza(); }
  });
  const obs = new MutationObserver(sincroniza);
  CAMADAS.forEach(([id]) => { const el = $(id); if (el) obs.observe(el, { attributes: true, attributeFilter: ["class"] }); });
})();
