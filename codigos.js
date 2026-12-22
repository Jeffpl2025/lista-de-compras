// Produtos lidos pelo código de barras: importar e exportar a lista (código;nome;categoria).
// Serve para trazer uma lista pronta (de uma planilha, por exemplo) e para backup.
(function () {
  "use strict";
  const L = window.Lista;
  if (!L) return;
  const $ = id => document.getElementById(id);
  const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  const CAT_POR_NOME = {};
  L.CATS.forEach(c => { CAT_POR_NOME[norm(c)] = c; });

  function total() { return Object.keys(L.S.codigos || {}).length; }
  function atualizaContagem() {
    const n = total();
    $("cdTotal").textContent = n === 0 ? "Nenhum produto salvo ainda." : n === 1 ? "1 produto salvo." : `${n} produtos salvos.`;
  }
  function aviso(t, ok) { const a = $("cdAviso"); a.textContent = t; a.className = "cdaviso" + (ok ? " ok" : ""); }

  function abrir() { $("cdTexto").value = ""; aviso("", true); atualizaContagem(); $("painel").classList.add("on"); }
  function fechar() { $("painel").classList.remove("on"); }

  // ---------- Exportar ----------
  function textoExportado() {
    const linhas = ["codigo;nome;categoria"];
    for (const [cod, p] of Object.entries(L.S.codigos || {})) {
      linhas.push([cod, (p.nome || "").replace(/[;\n]/g, " "), p.cat || ""].join(";"));
    }
    return linhas.join("\n");
  }
  async function copiar() {
    if (!total()) { aviso("Ainda não há produtos para copiar.", false); return; }
    const t = textoExportado();
    try { await navigator.clipboard.writeText(t); aviso(`Lista copiada (${total()} produtos). Cole onde quiser guardar.`, true); }
    catch (e) { $("cdTexto").value = t; $("cdTexto").select(); aviso("Não deu para copiar sozinho: a lista está no campo acima, copie de lá.", false); }
  }
  async function compartilhar() {
    if (!total()) { aviso("Ainda não há produtos para compartilhar.", false); return; }
    try { await navigator.share({ title: "Produtos do Bipou", text: textoExportado() }); }
    catch (e) { /* cancelado */ }
  }

  // ---------- Importar ----------
  function importar(texto) {
    let ok = 0, ignoradas = 0;
    for (const linha of String(texto).split(/\r?\n/)) {
      const l = linha.trim();
      if (!l) continue;
      const partes = l.split(/[;\t,]/).map(x => x.trim());
      const cod = (partes[0] || "").replace(/\D/g, "");
      const nome = (partes[1] || "").replace(/^"|"$/g, "").trim();
      if (!/^\d{8,14}$/.test(cod) || !nome) { ignoradas++; continue; } // cabeçalho ou linha inválida
      const catInformada = CAT_POR_NOME[norm(partes[2] || "")];
      L.S.codigos[cod] = { nome, cat: catInformada || L.adivinha(nome) || "Outros" };
      ok++;
    }
    if (ok) L.salvar();
    atualizaContagem();
    if (ok) aviso(`${ok} ${ok === 1 ? "produto importado" : "produtos importados"}${ignoradas ? ` · ${ignoradas} ${ignoradas === 1 ? "linha ignorada" : "linhas ignoradas"}` : ""}.`, true);
    else aviso("Nenhuma linha válida. Use o formato: código;nome do produto", false);
  }

  // ---------- Tela ----------
  $("btnMenu").addEventListener("click", abrir);
  $("cdFechar").addEventListener("click", fechar);
  $("cdImportar").addEventListener("click", () => {
    const t = $("cdTexto").value;
    if (!t.trim()) { aviso("Cole a lista no campo acima ou abra um arquivo.", false); $("cdTexto").focus(); return; }
    importar(t); $("cdTexto").value = "";
  });
  $("cdArquivo").addEventListener("change", e => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => importar(r.result);
    r.onerror = () => aviso("Não foi possível ler o arquivo.", false);
    r.readAsText(f, "utf-8");
    e.target.value = "";
  });
  $("cdCopiar").addEventListener("click", copiar);
  if (navigator.share) $("cdCompartilhar").addEventListener("click", compartilhar);
  else $("cdCompartilhar").hidden = true;
  $("painel").addEventListener("click", e => { if (e.target.id === "painel") fechar(); });
})();
