// "Já comprados": todos os itens do histórico, por seção, para marcar vários de uma vez
// (bom para a compra do mês). Toque põe na lista; toque de novo tira.
(function () {
  "use strict";
  const L = window.Lista;
  if (!L) return;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let agora = new Set(); // nomes postos na lista enquanto o painel está aberto

  function desenha() {
    const S = L.S;
    const naLista = new Set(S.itens.map(i => L.norm(i.nome)));
    const nomes = Object.keys(S.historico);
    $("rcBusca").hidden = nomes.length < 15;
    const q = L.norm($("rcBusca").value || "");
    const grupos = {};
    for (const n of nomes) {
      if (q && !L.norm(n).includes(q)) continue;
      const cat = S.historico[n].cat || "Outros";
      (grupos[cat] = grupos[cat] || []).push(n);
    }
    const ordem = L.CATS.concat(Object.keys(grupos).filter(c => !L.CATS.includes(c)));
    let h = "";
    for (const c of ordem) {
      const g = grupos[c]; if (!g) continue;
      g.sort((a, b) => (S.historico[b].n - S.historico[a].n) || a.localeCompare(b, "pt-BR"));
      h += `<p class="rcsec">${esc(c)}</p><div class="rcchips">` + g.map(n =>
        `<button type="button" class="chip${naLista.has(L.norm(n)) ? " on" : ""}" data-n="${esc(n)}">${L.selo({ nome: n, cat: S.historico[n].cat })}${esc(L.maiuscula(n))}</button>`).join("") + "</div>";
    }
    $("rcLista").innerHTML = h || `<p class="cdvazio">Nada encontrado.</p>`;
    const k = agora.size;
    $("rcPronto").textContent = k ? `Pronto · ${k} ${k === 1 ? "item adicionado" : "itens adicionados"}` : "Pronto";
  }

  $("rcLista").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    const nome = b.dataset.n, k = L.norm(nome);
    const it = L.S.itens.find(i => L.norm(i.nome) === k);
    if (it) {
      L.S.itens = L.S.itens.filter(i => i !== it);
      if (agora.has(k)) { agora.delete(k); const h = L.S.historico[nome]; if (h && h.n > 1) h.n--; } // desfaz a contagem do toque errado
      L.salvar();
    } else {
      L.addItem(nome, 1, ""); agora.add(k);
    }
    const y = $("rcLista").scrollTop; desenha(); $("rcLista").scrollTop = y;
  });
  $("rcBusca").addEventListener("input", desenha);

  function abrir() { agora = new Set(); $("rcBusca").value = ""; desenha(); $("recentes").classList.add("on"); $("rcLista").scrollTop = 0; }
  function fechar() { $("recentes").classList.remove("on"); }
  $("verTodos").addEventListener("click", abrir);
  $("rcFechar").addEventListener("click", fechar);
  $("rcPronto").addEventListener("click", fechar);
  $("recentes").addEventListener("click", e => { if (e.target.id === "recentes") fechar(); });
})();
