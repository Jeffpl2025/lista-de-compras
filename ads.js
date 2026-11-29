// Banner do AdMob — só roda dentro do app Android (no navegador não faz nada).
// IDs abaixo são os de TESTE do Google. Troque pelos seus antes de publicar
// e mude TESTE para false (veja o LEIA-ME).
(function () {
  const TESTE = true;
  const BANNER_ID = "ca-app-pub-3940256099942544/6300978111"; // ID de teste do Google

  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const AdMob = C.Plugins && C.Plugins.AdMob;
  if (!AdMob) return;

  // Futuro Premium: se o usuário comprou, não mostra anúncio.
  try { if (localStorage.getItem("premium") === "1") return; } catch (e) {}

  const setAltura = h => document.documentElement.style.setProperty("--ad", (h || 0) + "px");

  (async () => {
    try {
      await AdMob.initialize({ initializeForTesting: TESTE });
      AdMob.addListener("bannerAdSizeChanged", info => setAltura(info && info.height));
      await AdMob.showBanner({
        adId: BANNER_ID,
        adSize: "ADAPTIVE_BANNER",
        position: "BOTTOM_CENTER",
        margin: 0,
        isTesting: TESTE
      });
    } catch (e) {
      setAltura(0); // sem anúncio, o app continua normal
    }
  })();
})();
