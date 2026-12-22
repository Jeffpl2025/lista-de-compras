// Leitor de código de barras: câmera -> código EAN -> nome do produto -> lista.
// Usa o BarcodeDetector do aparelho quando existe; senão, a biblioteca ZXing (www/vendor).
(function () {
  "use strict";
  const L = window.Lista;
  if (!L) return;
  const $ = id => document.getElementById(id);
  const temCamera = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  if (!temCamera) { $("btnScan").hidden = true; return; }

  let stream = null, rodando = false, timer = null, detector = null, zx = null, ultimo = null, iguais = 0;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  // ---------- Código válido? (dígito verificador EAN/UPC) ----------
  function codigoValido(c) {
    if (!/^\d{8}$|^\d{12,13}$/.test(c)) return false;
    const d = c.split("").map(Number), chk = d.pop();
    let s = 0;
    d.reverse().forEach((n, i) => { s += n * (i % 2 === 0 ? 3 : 1); });
    return (10 - (s % 10)) % 10 === chk;
  }

  // ---------- Leitores ----------
  async function prepararLeitor() {
    if ("BarcodeDetector" in window) {
      try {
        const fmts = await window.BarcodeDetector.getSupportedFormats();
        if (fmts.includes("ean_13")) {
          detector = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"].filter(f => fmts.includes(f)) });
          return;
        }
      } catch (e) { /* usa ZXing */ }
    }
    if (!window.ZXing) {
      await new Promise((ok, erro) => {
        const s = document.createElement("script");
        s.src = "vendor/zxing.min.js"; s.onload = ok; s.onerror = erro;
        document.head.appendChild(s);
      });
    }
    const Z = window.ZXing;
    const hints = new Map();
    hints.set(Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A, Z.BarcodeFormat.UPC_E]);
    hints.set(Z.DecodeHintType.TRY_HARDER, true);
    zx = new Z.MultiFormatReader();
    zx.setHints(hints);
  }

  async function lerQuadro(video) {
    const vw = video.videoWidth, vh = video.videoHeight;
    if (!vw || !vh) return null;
    if (detector) {
      const r = await detector.detect(video);
      return r.length ? r[0].rawValue : null;
    }
    // ZXing: recorta a faixa do meio (onde fica a mira) para ficar rápido
    const cw = Math.min(vw, 960), ch = Math.round(Math.min(vh, cw * 0.5));
    const sx = (vw - cw) / 2, sy = (vh - ch) / 2;
    canvas.width = cw; canvas.height = ch;
    ctx.drawImage(video, sx, sy, cw, ch, 0, 0, cw, ch);
    const Z = window.ZXing;
    try {
      const bmp = new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(canvas)));
      return zx.decode(bmp).getText();
    } catch (e) { return null; } finally { zx.reset(); }
  }

  // ---------- Câmera ----------
  async function abrir() {
    if (window.Anuncio) window.Anuncio.esconder();
    $("scanMsg").textContent = "Aponte para o código de barras";
    $("scan").classList.add("on");
    ultimo = null; iguais = 0;
    try {
      if (!detector && !zx) await prepararLeitor();
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } }
      });
    } catch (e) {
      $("scanMsg").textContent = (e && e.name === "NotAllowedError")
        ? "Permita o uso da câmera para ler códigos."
        : "Não foi possível abrir a câmera.";
      return;
    }
    const v = $("video");
    v.srcObject = stream;
    try { await v.play(); } catch (e) {}
    rodando = true;
    loop();
  }

  async function loop() {
    if (!rodando) return;
    let c = null;
    try { c = await lerQuadro($("video")); } catch (e) {}
    if (c && codigoValido(c)) {
      // exige a mesma leitura 2x seguidas para evitar leitura errada
      if (c === ultimo) iguais++; else { ultimo = c; iguais = 1; }
      if (iguais >= 2 || detector) { achou(c); return; }
    }
    timer = setTimeout(loop, 120);
  }

  function fechar() {
    if (window.Anuncio) window.Anuncio.mostrar();
    rodando = false; clearTimeout(timer);
    if (stream) stream.getTracks().forEach(t => t.stop());
    stream = null; $("video").srcObject = null;
    $("scan").classList.remove("on");
  }

  // ---------- Nome do produto ----------
  const MAPA_OFF = [
    [/frozen|congelad|ice-cream|sorvete/, "Congelados"],
    [/beverage|bebida|drink|water|agua|juice|suco|soda|refrigerante|beer|cerveja|wine|vinho|coffee-drink/, "Bebidas"],
    [/dair|laticin|milk|leite|cheese|queijo|yogurt|iogurte|butter|manteiga|cream|ham|presunto|cold-cut|frio/, "Laticínios e frios"],
    [/meat|carne|poultry|chicken|frango|fish|peixe|seafood|sausage|linguica/, "Carnes e peixes"],
    [/bread|pao|paes|bakery|padaria|cake|bolo/, "Padaria"],
    [/fruit|fruta|vegetable|verdura|legume|egg|ovo/, "Hortifrúti"],
    [/clean|limpeza|detergent|laundry|lava|dish/, "Limpeza"],
    [/hygiene|higiene|cosmetic|shampoo|soap|sabonete|toothpaste|deodorant|desodorante|beauty/, "Higiene"],
    [/./, "Mercearia"]
  ];
  function catOFF(tags) {
    const t = (tags || []).join(" ").toLowerCase();
    if (!t) return null;
    for (const [re, c] of MAPA_OFF) if (re.test(t)) return c;
    return null;
  }

  // Fontes de busca, na ordem. Para usar a Cosmos (Bluesoft), acrescente aqui depois.
  async function buscarOpenFoodFacts(codigo) {
    const url = `https://world.openfoodfacts.org/api/v2/product/${codigo}.json?fields=product_name,product_name_pt,generic_name_pt,brands,categories_tags,quantity`;
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 7000);
    try {
      const r = await fetch(url, { signal: ctrl.signal });
      if (!r.ok) return null;
      const j = await r.json();
      const p = j && j.status === 1 && j.product;
      if (!p) return null;
      let nome = (p.product_name_pt || p.product_name || p.generic_name_pt || "").trim();
      if (!nome) return null;
      const marca = (p.brands || "").split(",")[0].trim();
      if (marca && !nome.toLowerCase().includes(marca.toLowerCase())) nome += " " + marca;
      if (p.quantity && !nome.includes(p.quantity)) nome += " " + p.quantity;
      return { nome, cat: catOFF(p.categories_tags) };
    } catch (e) { return null; } finally { clearTimeout(t); }
  }

  async function buscarProduto(codigo) {
    const salvo = L.S.codigos[codigo];
    if (salvo) return { ...salvo, fonte: "memoria" };
    if (!navigator.onLine) return null;
    const r = await buscarOpenFoodFacts(codigo);
    return r ? { ...r, fonte: "web" } : null;
  }

  // ---------- Confirmação ----------
  let codigoAtual = null;
  async function achou(codigo) {
    try { navigator.vibrate && navigator.vibrate(60); } catch (e) {}
    fechar();
    codigoAtual = codigo;
    $("achCod").textContent = codigo;
    $("achTit").textContent = "Buscando produto…";
    $("achNome").value = ""; $("achQtd").value = 1; $("achCat").value = "";
    $("achado").classList.add("on");
    const p = await buscarProduto(codigo);
    if (codigoAtual !== codigo) return;
    if (p) {
      $("achTit").textContent = p.fonte === "memoria" ? "Produto já conhecido" : "Produto encontrado";
      $("achNome").value = p.nome;
      $("achCat").value = p.cat || L.adivinha(p.nome) || "";
    } else {
      $("achTit").textContent = navigator.onLine ? "Produto não encontrado — digite o nome (ou pesquise o código)" : "Sem internet — digite o nome";
      setTimeout(() => $("achNome").focus(), 50);
    }
  }

  function fecharAchado() { $("achado").classList.remove("on"); codigoAtual = null; }

  $("achCat").innerHTML = '<option value="">Categoria automática</option>' + L.CATS.map(c => `<option>${c}</option>`).join("");
  $("btnScan").addEventListener("click", abrir);
  $("scanFechar").addEventListener("click", fechar);
  $("achCancelar").addEventListener("click", fecharAchado);
  // Abre a busca do código na internet (Google), sem fechar a janela do produto
  $("achBusca").addEventListener("click", e => {
    e.preventDefault();
    if (!codigoAtual) return;
    const url = "https://www.google.com/search?q=" + encodeURIComponent(codigoAtual);
    const nat = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();
    if (nat) window.location.href = url; // no app Android, abre no navegador do celular
    else window.open(url, "_blank", "noopener");
  });
  $("achNovo").addEventListener("click", () => { fecharAchado(); abrir(); });
  $("achForm").addEventListener("submit", e => {
    e.preventDefault();
    const nome = $("achNome").value.trim();
    if (!nome) { $("achNome").focus(); return; }
    const cat = $("achCat").value || L.adivinha(nome) || "Outros";
    L.S.codigos[codigoAtual] = { nome, cat }; // lembra para a próxima leitura
    L.addItem(nome, Math.max(1, parseInt($("achQtd").value) || 1), cat);
    fecharAchado();
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden && rodando) fechar(); });
})();
