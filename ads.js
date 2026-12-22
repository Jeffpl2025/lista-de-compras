// Banner do AdMob — só roda dentro do app Android (no navegador não faz nada).
// TESTE = true  -> mostra anúncios de teste do Google ("Test Ad"), seguro para você clicar.
// TESTE = false -> anúncios reais do Bipou. Mude para false SÓ na versão que vai para a Play Store
//                  (nunca clique nos seus próprios anúncios reais).
(function () {
  const TESTE = false;
  const BANNER_REAL = "ca-app-pub-7058615788823435/9993118978"; // bloco "Banner lista" do Bipou
  const BANNER_TESTE = "ca-app-pub-3940256099942544/6300978111"; // ID de teste do Google
  const BANNER_ID = TESTE ? BANNER_TESTE : BANNER_REAL;
  const FOLGA = 4; // espaço extra (px) entre o banner e a barra de gestos do Android

  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const AdMob = C.Plugins && C.Plugins.AdMob;
  if (!AdMob) return;

  // Futuro Premium: se o usuário comprou, não mostra anúncio.
  try { if (localStorage.getItem("premium") === "1") return; } catch (e) {}

  // Altura da barra de gestos/navegação do Android, para o banner não ficar embaixo dela.
  function barraDoSistema() {
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;left:0;bottom:0;height:0;visibility:hidden;pointer-events:none;" +
      "padding-bottom:max(env(safe-area-inset-bottom, 0px), var(--safe-area-inset-bottom, 0px))";
    document.body.appendChild(d);
    const v = parseFloat(getComputedStyle(d).paddingBottom) || 0;
    d.remove();
    return Math.round(v);
  }

  let margem = 0, alturaAtual = 0, escondido = false;
  const setAltura = h => {
    if (h) alturaAtual = h;
    if (escondido) h = 0;
    const total = h ? h + margem : 0;
    document.documentElement.style.setProperty("--ad", total + "px");
    document.documentElement.classList.toggle("com-anuncio", !!h);
  };

  // O leitor de código de barras esconde o banner enquanto a câmera está aberta
  window.Anuncio = {
    esconder() { escondido = true; setAltura(0); Promise.resolve().then(() => AdMob.hideBanner()).catch(() => {}); },
    mostrar() { escondido = false; setAltura(alturaAtual); Promise.resolve().then(() => AdMob.resumeBanner()).catch(() => {}); }
  };

  (async () => {
    try {
      await AdMob.initialize({ initializeForTesting: TESTE });
      margem = barraDoSistema() + FOLGA;
      AdMob.addListener("bannerAdSizeChanged", info => { if (info && info.height) setAltura(info.height); });
      await AdMob.showBanner({
        adId: BANNER_ID,
        adSize: "ADAPTIVE_BANNER",
        position: "BOTTOM_CENTER",
        margin: margem,
        isTesting: TESTE
      });
    } catch (e) {
      setAltura(0); // sem anúncio, o app continua normal
    }
  })();
})();
