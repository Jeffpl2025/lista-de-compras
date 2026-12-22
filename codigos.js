// "Meus produtos": produtos que o usuário já leu pelo código de barras.
// Lista simples com busca e botão de excluir; backup (salvar/importar) fica recolhido.
(function () {
  "use strict";
  const L = window.Lista;
  if (!L) return;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  const CAT_POR_NOME = {};
  L.CATS.forEach(c => { CAT_POR_NOME[norm(c)] = c; });

  const cods = () => L.S.codigos || (L.S.codigos = {});
  const total = () => Object.keys(cods()).length;
  function aviso(t, ok) { const a = $("cdAviso"); a.textContent = t; a.className = "cdaviso" + (ok ? " ok" : ""); }

  // ---------- Lista ----------
  function desenha() {
    const n = total();
    $("cdTotal").textContent = n === 0 ? "" : n === 1 ? "1 produto salvo. Ao ler o código de novo, ele entra direto na lista."
      : `${n} produtos salvos. Ao ler o código de novo, eles entram direto na lista.`;
    $("cdBusca").hidden = n < 6;
    const q = norm($("cdBusca").value);
    const itens = Object.entries(cods())
      .filter(([cod, p]) => !q || norm(p.nome || "").includes(q) || cod.includes(q))
      .sort((a, b) => (a[1].nome || "").localeCompare(b[1].nome || "", "pt-BR"));
    let h;
    if (n === 0) h = `<p class="cdvazio">Nenhum produto ainda.<br>Toque no botão de código de barras, ao lado do campo de digitar, e leia a embalagem de um produto.</p>`;
    else if (!itens.length) h = `<p class="cdvazio">Nenhum produto encontrado.</p>`;
    else h = itens.map(([cod, p]) => `<div class="cdit">${L.selo({ nome: p.nome, cat: p.cat })}<span class="cdtx"><span class="cdnm">${esc(L.maiuscula(p.nome || ""))}</span><span class="cdcod">${esc(cod)} · ${esc(p.cat || "Outros")}</span></span><button type="button" class="del" data-cod="${esc(cod)}" aria-label="Excluir">×</button></div>`).join("");
    $("cdLista").innerHTML = h;
  }
  $("cdLista").addEventListener("click", e => {
    const b = e.target.closest("[data-cod]"); if (!b) return;
    const cod = b.dataset.cod, p = cods()[cod]; if (!p) return;
    L.confirma(`Excluir "${L.maiuscula(p.nome || "")}"? Ao ler esse código de novo, o app vai perguntar o nome.`, () => {
      delete cods()[cod]; L.salvar(); desenha();
    });
  });
  $("cdBusca").addEventListener("input", desenha);

  function abrir() {
    $("cdBusca").value = ""; $("cdTexto").value = ""; $("cdRest").hidden = true; $("cdMais").open = false;
    aviso("", true); desenha(); $("painel").classList.add("on");
  }
  function fechar() { $("painel").classList.remove("on"); }

  // ---------- Backup ----------
  function textoBackup() {
    const linhas = ["codigo;nome;categoria"];
    for (const [cod, p] of Object.entries(cods())) linhas.push([cod, (p.nome || "").replace(/[;\n]/g, " "), p.cat || ""].join(";"));
    return linhas.join("\n");
  }
  async function salvarBackup() {
    if (!total()) { aviso("Ainda não há produtos para salvar.", false); return; }
    const t = textoBackup();
    if (navigator.share) {
      try {
        const arq = new File([t], "bipou-produtos.csv", { type: "text/csv" });
        if (navigator.canShare && navigator.canShare({ files: [arq] })) await navigator.share({ files: [arq], title: "Backup do Bipou" });
        else await navigator.share({ title: "Backup do Bipou", text: t });
        return;
      } catch (e) { if (e && e.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(t); aviso("Backup copiado. Cole num lugar seguro, como uma conversa sua no WhatsApp ou um e-mail.", true); }
    catch (e) { $("cdRest").hidden = false; $("cdTexto").value = t; $("cdTexto").select(); aviso("Copie o texto acima e guarde num lugar seguro.", true); }
  }
  function importar(texto) {
    let ok = 0, validas = 0, iguais = 0;
    for (const linha of String(texto).split(/\r?\n/)) {
      const partes = linha.trim().split(/[;\t,]/).map(x => x.trim());
      const cod = (partes[0] || "").replace(/\D/g, "");
      const nome = (partes[1] || "").replace(/^"|"$/g, "").trim();
      if (!/^\d{8,14}$/.test(cod) || !nome) continue;
      validas++;
      if (cods()[cod]) { iguais++; continue; } // já tem: mantém o seu nome
      cods()[cod] = { nome, cat: CAT_POR_NOME[norm(partes[2] || "")] || L.adivinha(nome) || "Outros" };
      ok++;
    }
    if (!validas) { aviso("Esse texto não parece um backup do Bipou.", false); return; }
    if (ok) L.salvar();
    $("cdTexto").value = ""; $("cdRest").hidden = true; desenha();
    const novos = ok === 0 ? "Nenhum produto novo" : ok === 1 ? "1 produto novo importado" : `${ok} produtos novos importados`;
    aviso(novos + (iguais ? ` · ${iguais} você já tinha` : "") + ".", true);
  }

  // ---------- Botões ----------
  $("btnMenu").addEventListener("click", abrir);
  $("cdFechar").addEventListener("click", fechar);
  $("cdSalvar").addEventListener("click", salvarBackup);
  $("cdRestaurar").addEventListener("click", () => { const r = $("cdRest"); r.hidden = !r.hidden; aviso("", true); if (!r.hidden) $("cdTexto").focus(); });
  $("cdImportar").addEventListener("click", () => {
    if (!$("cdTexto").value.trim()) { aviso("Cole o backup no campo acima ou abra o arquivo.", false); return; }
    importar($("cdTexto").value);
  });
  $("cdArquivo").addEventListener("change", e => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => importar(r.result);
    r.onerror = () => aviso("Não foi possível ler o arquivo.", false);
    r.readAsText(f, "utf-8");
    e.target.value = "";
  });
  $("painel").addEventListener("click", e => { if (e.target.id === "painel") fechar(); });
})();
