// Barrinha de rolagem sempre visível: na lista principal e nas janelas ("Já comprados" e "Meus produtos"),
// para ficar claro que dá para rolar. O Android esconde a barra nativa quando a lista está parada.
(function () {
  "use strict";
  function barra(lista) {
    if (!lista) return;
    const rolo = document.createElement("div");
    rolo.className = "rolo";
    lista.parentNode.insertBefore(rolo, lista);
    rolo.appendChild(lista);
    const trilho = document.createElement("div");
    trilho.className = "trilho";
    trilho.innerHTML = '<div class="polegar"></div>';
    rolo.appendChild(trilho);
    const pol = trilho.firstChild;
    function atualiza() {
      const h = lista.clientHeight, t = lista.scrollHeight;
      if (!h || t <= h + 2) { trilho.hidden = true; rolo.classList.remove("tem-mais"); return; }
      trilho.hidden = false;
      const th = trilho.clientHeight;
      const ph = Math.max(28, th * h / t);
      pol.style.height = ph + "px";
      pol.style.transform = `translateY(${(th - ph) * lista.scrollTop / (t - h)}px)`;
      rolo.classList.toggle("tem-mais", lista.scrollTop + h < t - 4);
    }
    lista.addEventListener("scroll", atualiza, { passive: true });
    new MutationObserver(atualiza).observe(lista, { childList: true, subtree: true });
    if (window.ResizeObserver) new ResizeObserver(atualiza).observe(lista);
    window.addEventListener("resize", atualiza);
    // arrastar a barrinha também rola a lista
    trilho.addEventListener("pointerdown", e => {
      e.preventDefault();
      const r = trilho.getBoundingClientRect();
      const vai = y => { lista.scrollTop = (y - r.top) / r.height * lista.scrollHeight - lista.clientHeight / 2; };
      vai(e.clientY);
      const mv = ev => vai(ev.clientY);
      const up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); };
      window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up);
    });
    atualiza();
  }
  // Lista principal: a página inteira rola, então a barrinha fica fixa na lateral da tela,
  // entre o topo e a barra de baixo (Limpar comprados / anúncio).
  function barraPagina() {
    const doc = document.scrollingElement || document.documentElement;
    const trilho = document.createElement("div");
    trilho.className = "trilho trilho-pagina";
    trilho.innerHTML = '<div class="polegar"></div>';
    document.body.appendChild(trilho);
    const pol = trilho.firstChild;
    const bar = document.querySelector(".bar");
    function atualiza() {
      const h = window.innerHeight, t = doc.scrollHeight;
      if (t <= h + 2) { trilho.hidden = true; return; }
      trilho.hidden = false;
      if (bar) trilho.style.bottom = (h - bar.getBoundingClientRect().top + 8) + "px";
      const th = trilho.clientHeight;
      const ph = Math.max(32, th * h / t);
      pol.style.height = ph + "px";
      pol.style.transform = `translateY(${(th - ph) * Math.min(1, doc.scrollTop / (t - h))}px)`;
    }
    window.addEventListener("scroll", atualiza, { passive: true });
    window.addEventListener("resize", atualiza);
    new MutationObserver(atualiza).observe(document.getElementById("lista"), { childList: true, subtree: true });
    new MutationObserver(atualiza).observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style"] });
    trilho.addEventListener("pointerdown", e => {
      e.preventDefault();
      const r = trilho.getBoundingClientRect();
      const vai = y => window.scrollTo(0, (y - r.top) / r.height * doc.scrollHeight - window.innerHeight / 2);
      vai(e.clientY);
      const mv = ev => vai(ev.clientY);
      const up = () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); };
      window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up);
    });
    atualiza(); setTimeout(atualiza, 500);
  }
  // Atalhos (faixa horizontal): barrinha fininha embaixo dos nomes, mostrando que dá para arrastar para o lado.
  function barraHorizontal(faixa) {
    if (!faixa) return;
    const col = document.createElement("div");
    col.className = "sugcol";
    faixa.parentNode.insertBefore(col, faixa);
    col.appendChild(faixa);
    const trilho = document.createElement("div");
    trilho.className = "trilho-h";
    trilho.innerHTML = '<div class="polegar"></div>';
    col.appendChild(trilho);
    const pol = trilho.firstChild;
    function atualiza() {
      const w = faixa.clientWidth, t = faixa.scrollWidth;
      const sobra = t > w + 2;
      trilho.hidden = !sobra;
      col.classList.toggle("tem-mais", sobra && faixa.scrollLeft + w < t - 4);
      if (!sobra) return;
      const tw = trilho.clientWidth;
      const pw = Math.max(24, tw * w / t);
      pol.style.width = pw + "px";
      pol.style.transform = `translateX(${(tw - pw) * faixa.scrollLeft / (t - w)}px)`;
    }
    faixa.addEventListener("scroll", atualiza, { passive: true });
    new MutationObserver(atualiza).observe(faixa, { childList: true, subtree: true });
    if (window.ResizeObserver) new ResizeObserver(atualiza).observe(faixa);
    window.addEventListener("resize", atualiza);
    atualiza();
  }
  barraHorizontal(document.getElementById("sug"));
  barraPagina();
  barra(document.getElementById("rcLista"));
  barra(document.getElementById("cdLista"));
})();
