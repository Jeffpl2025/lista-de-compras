(function () {
  "use strict";
  const CHAVE = "lista-compras";
  const CATS = ["Hortifrúti", "Padaria", "Carnes e peixes", "Laticínios e frios", "Mercearia", "Bebidas", "Congelados", "Limpeza", "Higiene", "Outros"];
  const DIC = {
    "Hortifrúti": ["banana", "maçã", "laranja", "limão", "tomate", "cebola", "alho", "batata", "cenoura", "alface", "fruta", "verdura", "legume", "mamão", "abacate", "uva", "morango", "melão", "melancia", "pimentão", "abobrinha", "brócolis", "couve", "cheiro", "ovo", "ovos"],
    "Padaria": ["pão", "bisnaguinha", "bolo", "torrada", "tapioca"],
    "Carnes e peixes": ["carne", "frango", "peixe", "patinho", "alcatra", "linguiça", "salsicha", "bife", "peito de frango", "coxa", "tilápia", "salmão", "acém", "moída", "bacon"],
    "Laticínios e frios": ["leite", "queijo", "iogurte", "manteiga", "requeijão", "presunto", "peito de peru", "creme de leite", "muçarela", "mussarela"],
    "Mercearia": ["arroz", "feijão", "macarrão", "açúcar", "sal", "óleo", "azeite", "café", "farinha", "molho", "aveia", "granola", "tempero", "biscoito", "bolacha", "atum", "sardinha", "milho", "ervilha", "pasta de amendoim", "mel", "chocolate", "whey"],
    "Bebidas": ["água", "refrigerante", "suco", "cerveja", "vinho", "chá", "energético", "isotônico"],
    "Congelados": ["sorvete", "pizza", "lasanha", "congelado", "polpa", "hambúrguer", "nugget"],
    "Limpeza": ["detergente", "sabão", "amaciante", "desinfetante", "água sanitária", "esponja", "papel toalha", "saco de lixo", "multiuso", "álcool"],
    "Higiene": ["papel higiênico", "sabonete", "shampoo", "xampu", "condicionador", "pasta de dente", "creme dental", "escova", "desodorante", "fio dental", "absorvente", "barbeador", "cotonete", "hidratante", "protetor"]
  };

  const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
  function adivinha(n) {
    const x = norm(n); let best = null, len = 0;
    for (const c in DIC) for (const k of DIC[c]) {
      const kk = norm(k);
      if ((x === kk || x.startsWith(kk) || x.includes(" " + kk)) && kk.length > len) { best = c; len = kk.length; }
    }
    return best;
  }

  // Emoji de cada item (pelo nome; se não achar, pelo da categoria)
  const EMOJI = {
    "banana": "🍌", "maçã": "🍎", "maca": "🍎", "laranja": "🍊", "limão": "🍋", "tomate": "🍅", "cebola": "🧅", "alho": "🧄",
    "batata doce": "🍠", "batata": "🥔", "cenoura": "🥕", "alface": "🥬", "couve": "🥬", "brócolis": "🥦", "milho": "🌽",
    "pimentão": "🫑", "pimenta": "🌶️", "pepino": "🥒", "abacate": "🥑", "uva": "🍇", "morango": "🍓", "melão": "🍈",
    "melancia": "🍉", "abacaxi": "🍍", "manga": "🥭", "pera": "🍐", "pêssego": "🍑", "kiwi": "🥝", "coco": "🥥",
    "cereja": "🍒", "mirtilo": "🫐", "cogumelo": "🍄", "ovo": "🥚", "ovos": "🥚",
    "pão": "🍞", "baguete": "🥖", "bolo": "🍰", "croissant": "🥐", "tapioca": "🫓", "torrada": "🍞",
    "carne": "🍖", "picanha": "🥩", "alcatra": "🥩", "patinho": "🥩", "bife": "🥩", "frango": "🍗", "peito de frango": "🍗",
    "coxa": "🍗", "bacon": "🥓", "linguiça": "🌭", "salsicha": "🌭", "hambúrguer": "🍔", "peixe": "🐟", "tilápia": "🐟",
    "salmão": "🐟", "camarão": "🦐", "atum": "🐟", "sardinha": "🐟",
    "leite": "🥛", "queijo": "🧀", "mussarela": "🧀", "muçarela": "🧀", "requeijão": "🧀", "manteiga": "🧈", "iogurte": "🥛",
    "presunto": "🥓", "peito de peru": "🦃", "blanquet": "🦃", "copa": "🍖", "pastrami": "🥩", "burrata": "🧀", "doce de leite": "🍯", "goiabada": "🍬", "nutella": "🍫", "creme de avelã": "🍫", "batata palha": "🥔", "salgadinho": "🍿", "nozes": "🌰", "picolé": "🍦", "coxinha": "🍗", "pastel": "🥟", "esfiha": "🥙", "waffle": "🧇", "panetone": "🍞", "wrap": "🌯", "rap10": "🌯", "cuscuz": "🌽", "canjica": "🌽", "flocão": "🌽", "espumante": "🍾", "gin": "🍸", "whisky": "🥃", "licor": "🍸", "cogumelo": "🍄", "champignon": "🍄", "figo": "🍈", "framboesa": "🍓", "romã": "🍎", "aspargo": "🥬", "lula": "🦑", "polvo": "🐙", "kani": "🦀", "vela": "🕯️", "carvão": "🔥", "isqueiro": "🔥", "repelente": "🦟", "perfume": "🧴", "esmalte": "💅", "pente": "🪮", "termômetro": "🌡️", "dipirona": "💊", "paracetamol": "💊", "antiácido": "💊", "vitamina": "💊", "luva": "🧤", "prendedor": "🧺", "pernil": "🍖", "lombo": "🍖", "costela": "🍖", "creme de leite": "🥛",
    "arroz": "🍚", "feijão": "🫘", "macarrão": "🍝", "açúcar": "🍬", "sal": "🧂", "azeite": "🫒", "óleo": "🫗",
    "café": "☕", "farinha": "🌾", "aveia": "🌾", "granola": "🥣", "biscoito": "🍪", "bolacha": "🍪", "chocolate": "🍫",
    "mel": "🍯", "pasta de amendoim": "🥜", "amendoim": "🥜", "pipoca": "🍿", "molho": "🥫", "whey": "💪",
    "água": "💧", "refrigerante": "🥤", "suco": "🧃", "cerveja": "🍺", "vinho": "🍷", "chá": "🍵", "energético": "⚡",
    "sorvete": "🍦", "pizza": "🍕", "lasanha": "🍝", "gelo": "🧊",
    "detergente": "🧴", "sabão": "🧼", "esponja": "🧽", "papel toalha": "🧻", "saco de lixo": "🗑️", "vassoura": "🧹",
    "papel higiênico": "🧻", "sabonete": "🧼", "shampoo": "🧴", "xampu": "🧴", "condicionador": "🧴", "pasta de dente": "🪥",
    "abobrinha": "🥒", "abóbora": "🎃", "acelga": "🥬", "agrião": "🌿", "aipim": "🥔", "mandioca": "🥔", "inhame": "🥔",
    "ameixa": "🍑", "berinjela": "🍆", "caqui": "🍊", "cebolinha": "🌿", "cheiro-verde": "🌿", "coentro": "🌿", "salsinha": "🌿",
    "hortelã": "🌿", "manjericão": "🌿", "espinafre": "🥬", "repolho": "🥬", "rúcula": "🥬", "gengibre": "🫚", "mexerica": "🍊",
    "tangerina": "🍊", "vagem": "🫛", "ervilha": "🫛",
    "bisnaguinha": "🍞", "broa": "🍞", "rosca": "🍩", "sonho": "🍩",
    "contrafilé": "🥩", "fraldinha": "🥩", "acém": "🥩", "músculo": "🥩", "cupim": "🥩", "maminha": "🥩", "coxão": "🥩",
    "bisteca": "🥩", "sobrecoxa": "🍗", "costelinha": "🍖", "merluza": "🐟", "bacalhau": "🐟",
    "salame": "🍖", "mortadela": "🍖", "margarina": "🧈", "cream cheese": "🧀", "ricota": "🧀", "coalhada": "🥛",
    "bebida láctea": "🥛", "nata": "🥛",
    "vinagre": "🍶", "fubá": "🌽", "cereal": "🥣", "achocolatado": "🍫", "geleia": "🫙", "ketchup": "🍅", "maionese": "🫙",
    "mostarda": "🫙", "shoyu": "🫙", "tempero": "🧂", "caldo": "🍲", "sopa": "🍲", "orégano": "🌿", "colorau": "🌶️",
    "canela": "🌿", "azeitona": "🫒", "grão-de-bico": "🫘", "lentilha": "🫘", "gelatina": "🍮", "pudim": "🍮",
    "castanha": "🌰", "chia": "🌾", "linhaça": "🌾", "barra de cereal": "🌾", "miojo": "🍜",
    "kombucha": "🍵", "cachaça": "🥃", "vodka": "🥃",
    "nuggets": "🍗", "empanado": "🍗", "açaí": "🫐", "legumes": "🥦",
    "amaciante": "🧴", "desinfetante": "🧴", "multiuso": "🧴", "álcool": "🧴", "pano": "🧽", "guardanapo": "🧻",
    "inseticida": "🦟", "fósforo": "🔥", "pilha": "🔋", "lâmpada": "💡",
    "fio dental": "🦷", "enxaguante": "🦷", "fralda": "👶", "curativo": "🩹", "barbear": "🪒", "lenço": "🧻",
    "creme dental": "🪥", "escova": "🪥", "desodorante": "🧴", "barbeador": "🪒", "hidratante": "🧴", "protetor": "🧴"
  };
  const EMOJI_CAT = { "Hortifrúti": "🧺", "Padaria": "🥖", "Carnes e peixes": "🍖", "Laticínios e frios": "🧀", "Mercearia": "🥫",
    "Bebidas": "🥤", "Congelados": "🧊", "Limpeza": "🧽", "Higiene": "🧴", "Outros": "🛒" };
  const TEM_EMOJI = /\p{Extended_Pictographic}/u;
  function casa(x, k) { return x === k || x.startsWith(k + " ") || x.endsWith(" " + k) || x.includes(" " + k + " "); }
  // Ícone do item: emoji do celular; se não houver, desenho próprio (icones.js); senão, emoji da categoria
  function iconeDe(item) {
    const proprio = item.nome.match(/\p{Extended_Pictographic}\uFE0F?/u);
    if (proprio) return proprio[0]; // emoji digitado pela pessoa
    const x = norm(item.nome).replace(/-/g, " "); let best = "", len = 0;
    for (const k in EMOJI) {
      const kk = norm(k).replace(/-/g, " ");
      if (casa(x, kk) && kk.length > len) { best = EMOJI[k]; len = kk.length; }
    }
    if (best) return best;
    const IC = window.ICONES || {};
    for (const k in IC) if (casa(x, k) && k.length > len) { best = IC[k]; len = k.length; }
    return best || EMOJI_CAT[item.cat] || "🛒";
  }
  const emojiDe = iconeDe;
  const COR_CAT = { "Hortifrúti": 0, "Padaria": 1, "Carnes e peixes": 2, "Laticínios e frios": 3, "Mercearia": 4, "Bebidas": 5, "Congelados": 6, "Limpeza": 7, "Higiene": 8, "Outros": 9 };
  function selo(item) {
    const c = COR_CAT[item.cat] ?? 9;
    const ic = iconeDe(item);
    return ic ? `<span class="selo s${c}">${ic}</span>` : "";
  }
  const semEmoji = s => s.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "").replace(/\s+/g, " ").trim();
  const maiuscula = s => { s = semEmoji(s) || s; return s.charAt(0).toLocaleUpperCase("pt-BR") + s.slice(1); };

  // Catálogo de produtos (catalogo.js) para sugestões ao digitar
  const PRODUTOS = [];
  const CAT_DE = {};
  for (const c in (window.CATALOGO || {})) for (const n of window.CATALOGO[c].split("|")) { PRODUTOS.push({ nome: n, cat: c }); CAT_DE[norm(n)] = c; }

  let S = { itens: [], historico: {} };
  try { const s = localStorage.getItem(CHAVE); if (s) S = JSON.parse(s); } catch (e) { /* sem armazenamento */ }
  S.itens = S.itens || []; S.historico = S.historico || {}; S.codigos = S.codigos || {};

  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  $("cat").innerHTML = '<option value="">Categoria automática</option>' + CATS.map(c => `<option>${c}</option>`).join("");

  function render() {
    const tot = S.itens.length, ok = S.itens.filter(i => i.ok).length;
    $("resumo").textContent = tot ? `${ok} de ${tot} no carrinho` : "Nenhum item ainda";
    $("prog").setAttribute("stroke-dasharray", `${tot ? ok / tot * 94.25 : 0} 100`);
    $("limpar").disabled = !ok; $("limpar").textContent = ok ? `Limpar comprados (${ok})` : "Limpar comprados";
    $("zerar").disabled = !tot;
    const L = $("lista");
    if (!tot) {
      L.innerHTML = '<div class="empty">Sua lista está vazia.<br>Adicione o primeiro item acima.</div>';
    } else {
      const grupos = {};
      for (const i of S.itens) (grupos[i.cat] = grupos[i.cat] || []).push(i);
      let h = "";
      for (const c of CATS) {
        const g = grupos[c]; if (!g) continue;
        g.sort((a, b) => (a.ok - b.ok) || a.nome.localeCompare(b.nome, "pt"));
        const f = g.filter(i => !i.ok).length;
        h += `<div class="sec"><h2><span>${c}</span><span>${f ? f + " faltando" : "✓"}</span></h2><div class="list">`;
        for (const i of g) h += `<div class="item${i.ok ? " done" : ""}" data-id="${i.id}"><button class="ck" data-a="ck" aria-label="Marcar"><svg width="14" height="14" viewBox="0 0 24 24"><path d="M5 12l5 5 9-10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${selo(i)}<span class="nm">${esc(maiuscula(i.nome))}</span><span class="q"><button data-a="menos" aria-label="Menos">−</button><span>${i.qtd}</span><button data-a="mais" aria-label="Mais">+</button></span><button class="del" data-a="del" aria-label="Remover">×</button></div>`;
        h += "</div></div>";
      }
      L.innerHTML = h;
    }
    const naLista = new Set(S.itens.map(i => norm(i.nome)));
    const freq = Object.entries(S.historico).filter(([k]) => !naLista.has(norm(k))).sort((a, b) => b[1].n - a[1].n).slice(0, 8);
    $("verTodos").hidden = Object.keys(S.historico).length <= freq.length;
    $("sugrow").classList.toggle("vazio", !freq.length && $("verTodos").hidden);
    $("sug").innerHTML = freq.map(([k]) => `<button type="button" class="chip" data-n="${esc(k)}">${selo({ nome: k, cat: S.historico[k].cat })}<span class="chnm">${esc(maiuscula(k))}</span></button>`).join("");
  }

  function salvar() {
    render();
    try { localStorage.setItem(CHAVE, JSON.stringify(S)); } catch (e) { $("status").textContent = "Não foi possível salvar"; }
  }

  function addItem(nome, qtd, cat) {
    nome = nome.trim(); if (!nome) return;
    const key = norm(nome);
    const hk = Object.keys(S.historico).find(k => norm(k) === key);
    cat = cat || (hk && S.historico[hk].cat) || CAT_DE[key] || adivinha(nome) || "Outros";
    const ex = S.itens.find(i => norm(i.nome) === key);
    if (ex) { ex.qtd += qtd; ex.ok = false; }
    else S.itens.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), nome, qtd, cat, ok: false });
    const h = S.historico[hk || nome] || { n: 0 }; h.n++; h.cat = cat; S.historico[hk || nome] = h;
    salvar();
  }

  $("form").addEventListener("submit", e => {
    e.preventDefault();
    addItem($("nome").value, Math.max(1, parseInt($("qtd").value) || 1), $("cat").value);
    $("nome").value = ""; $("qtd").value = 1; $("cat").value = ""; escondeSug(); $("form").classList.remove("digitando"); $("nome").focus();
  });
  // Esquecer um nome salvo (digitado errado, que não compra mais etc.)
  function esquece(nome) {
    const k = norm(nome);
    for (const h of Object.keys(S.historico)) if (norm(h) === k) delete S.historico[h];
    salvar();
  }
  // Atalhos: toque adiciona; segurar o dedo (ou botão direito) oferece esquecer
  let segurou = false, tSeg = null;
  $("sug").addEventListener("pointerdown", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    segurou = false; clearTimeout(tSeg);
    tSeg = setTimeout(() => {
      segurou = true;
      const nome = b.dataset.n;
      confirma(`Tirar "${maiuscula(nome)}" dos atalhos e das sugestões?`, () => esquece(nome));
    }, 600);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach(ev => $("sug").addEventListener(ev, () => clearTimeout(tSeg)));
  $("sug").addEventListener("contextmenu", e => { if (e.target.closest(".chip")) e.preventDefault(); });
  $("sug").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return;
    if (segurou) { segurou = false; return; }
    addItem(b.dataset.n, 1, "");
  });
  $("lista").addEventListener("click", e => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    const it = S.itens.find(i => i.id === b.closest(".item").dataset.id); if (!it) return;
    const a = b.dataset.a;
    if (a === "ck") it.ok = !it.ok;
    else if (a === "mais") it.qtd++;
    else if (a === "menos") { if (it.qtd > 1) it.qtd--; else return; }
    else if (a === "del") S.itens = S.itens.filter(i => i !== it);
    salvar();
  });

  let acao = null;
  function confirma(t, fn) { $("mtxt").textContent = t; acao = fn; $("modal").classList.add("on"); }
  $("mnao").onclick = () => $("modal").classList.remove("on");
  $("msim").onclick = () => { $("modal").classList.remove("on"); acao && acao(); };
  $("limpar").onclick = () => {
    const n = S.itens.filter(i => i.ok).length; if (!n) return;
    confirma(`Remover ${n} ${n > 1 ? "itens comprados" : "item comprado"} da lista?`, () => { S.itens = S.itens.filter(i => !i.ok); salvar(); });
  };
  $("zerar").onclick = () => {
    if (!S.itens.length) return;
    confirma("Apagar todos os itens da lista? O histórico de sugestões continua.", () => { S.itens = []; salvar(); });
  };

  // ---------- Sugestões enquanto digita ----------
  let acLista = [], acSel = -1;
  function sugestoes(q) {
    const x = norm(q); if (!x) return [];
    const naLista = new Set(S.itens.map(i => norm(i.nome)));
    const vistos = new Set(), res = [];
    function pontua(nome) {
      const n = norm(nome);
      if (n.startsWith(x)) return 3;
      if (n.split(/[\s-]+/).some(w => w.startsWith(x))) return 2;
      if (x.length >= 3 && n.includes(x)) return 1;
      return 0;
    }
    // 1º o que você já comprou (mais vezes primeiro), depois o catálogo
    const hist = Object.entries(S.historico).sort((a, b) => b[1].n - a[1].n);
    for (const [nome, h] of hist) {
      const p = pontua(nome), k = norm(nome);
      if (p && !vistos.has(k) && !naLista.has(k)) { vistos.add(k); res.push({ nome, cat: h.cat, p: p + 10, hist: true }); }
    }
    for (const it of PRODUTOS) {
      const p = pontua(it.nome), k = norm(it.nome);
      if (p && !vistos.has(k) && !naLista.has(k)) { vistos.add(k); res.push({ nome: it.nome, cat: it.cat, p }); }
    }
    return res.sort((a, b) => b.p - a.p || a.nome.length - b.nome.length).slice(0, 6);
  }
  function mostraSug() {
    const q = $("nome").value;
    acLista = sugestoes(q); acSel = -1;
    const box = $("ac");
    if (!acLista.length) { box.hidden = true; box.innerHTML = ""; return; }
    box.innerHTML = acLista.map((s, i) => `<button type="button" class="acit" data-i="${i}">${selo(s)}<span class="acnm">${esc(maiuscula(s.nome))}</span><span class="accat">${esc(s.cat || "")}</span>${s.hist ? `<span class="acdel" data-del="${i}" role="button" aria-label="Esquecer este nome" title="Esquecer este nome">×</span>` : ""}</button>`).join("");
    box.hidden = false;
  }
  function escondeSug() { $("ac").hidden = true; acSel = -1; }
  function marcaSel() { [...$("ac").children].forEach((b, i) => b.classList.toggle("sel", i === acSel)); }
  function escolhe(i) {
    const s = acLista[i]; if (!s) return;
    addItem(s.nome, Math.max(1, parseInt($("qtd").value) || 1), $("cat").value || s.cat);
    $("nome").value = ""; $("qtd").value = 1; $("cat").value = ""; escondeSug(); $("form").classList.remove("digitando"); $("nome").focus();
  }
  const marcaDigitando = () => $("form").classList.toggle("digitando", !!$("nome").value.trim() || !!$("cat").value);
  $("nome").addEventListener("input", () => { mostraSug(); marcaDigitando(); });
  $("cat").addEventListener("change", marcaDigitando);
  $("nome").addEventListener("focus", mostraSug);
  $("nome").addEventListener("blur", () => setTimeout(escondeSug, 150));
  $("nome").addEventListener("keydown", e => {
    if ($("ac").hidden) return;
    if (e.key === "ArrowDown") { acSel = Math.min(acSel + 1, acLista.length - 1); marcaSel(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { acSel = Math.max(acSel - 1, -1); marcaSel(); e.preventDefault(); }
    else if (e.key === "Enter" && acSel >= 0) { e.preventDefault(); escolhe(acSel); }
    else if (e.key === "Escape") escondeSug();
  });
  $("ac").addEventListener("pointerdown", e => e.preventDefault()); // não perde o foco do campo
  $("ac").addEventListener("click", e => {
    const d = e.target.closest(".acdel");
    if (d) { e.preventDefault(); esquece(acLista[+d.dataset.del].nome); mostraSug(); return; }
    const b = e.target.closest(".acit"); if (b) escolhe(+b.dataset.i);
  });

  render();
  window.Lista = { S, CATS, addItem, adivinha, salvar, selo, maiuscula, confirma, norm };

  // PWA: funciona offline quando aberto no navegador (no app Android não é necessário)
  const nativo = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  if (!nativo && "serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  if (nativo) document.body.classList.add("nativo");
})();
