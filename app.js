(() => {
  // main.ts
  var I18N = { "en": { "controls": "Controls", "refresh": "\u27F3 Refresh feed", "sortvol": "\u21C5 Sort by volume", "filter": "Filter", "minliq": "Min liquidity ($)", "chain": "Chain", "count": "Tokens", "src": "Source", "disc": "Not financial advice \u2014 always check liquidity & contract before trading." }, "de": { "controls": "Steuerung", "refresh": "\u27F3 Feed aktualisieren", "sortvol": "\u21C5 Nach Volumen sortieren", "filter": "Filter", "minliq": "Min. Liquidit\xE4t ($)", "chain": "Chain", "count": "Tokens", "src": "Quelle", "disc": "Keine Finanzberatung \u2014 pr\xFCfe immer Liquidit\xE4t und Contract vor dem Handel." } };
  var lang = localStorage.getItem("lang") || "en";
  var t = (k) => I18N[lang][k] || k;
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i]").forEach((el) => el.textContent = t(el.dataset.i));
    document.querySelectorAll(".lang button").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
  }
  document.querySelectorAll(".lang button").forEach((b) => b.onclick = () => {
    lang = b.dataset.lang;
    localStorage.setItem("lang", lang);
    applyLang();
  });
  var $ = (id) => document.getElementById(id);
  var grid = $("grid");
  var FALLBACK = [{ "name": "doge-2", "sym": "DOGE2", "price": 312e-7, "liq": 184e3, "vol": 92e4, "chg": 12.4, "txns": 8210, "url": "#", "pair": "DOGE2/WETH" }, { "name": "moon-inu", "sym": "MOON", "price": 114e-6, "liq": 402e3, "vol": 155e4, "chg": -4.2, "txns": 12400, "url": "#", "pair": "MOON/WETH" }, { "name": "pepe-2", "sym": "PEPE2", "price": 891e-8, "liq": 98e3, "vol": 41e4, "chg": 34.1, "txns": 22100, "url": "#", "pair": "PEPE2/USDC" }, { "name": "wif-3", "sym": "WIF3", "price": 231e-5, "liq": 61e4, "vol": 23e5, "chg": 2.8, "txns": 5600, "url": "#", "pair": "WIF3/WETH" }, { "name": "bonk-9", "sym": "BONK9", "price": 455e-7, "liq": 275e3, "vol": 78e4, "chg": -11.3, "txns": 9800, "url": "#", "pair": "BONK9/SOL" }];
  var tokens = [];
  var sortVol = false;
  var fmt$ = (v) => v >= 1e6 ? "$" + (v / 1e6).toFixed(2) + "M" : v >= 1e3 ? "$" + (v / 1e3).toFixed(1) + "K" : "$" + v.toFixed(0);
  var fmtP = (v) => "$" + (v < 0.01 ? v.toExponential(2) : v < 1 ? v.toFixed(5) : v.toFixed(3));
  async function load() {
    $("src").textContent = "dexscreener\u2026";
    try {
      const res = await fetch("https://api.dexscreener.com/token-boosts/latest/v1");
      const arr = await res.json();
      const addrs = arr.slice(0, 30).map((t2) => t2.tokenAddress);
      const pairs = await (await fetch("https://api.dexscreener.com/latest/dex/tokens/" + addrs.join(","))).json();
      const seen = /* @__PURE__ */ new Set();
      tokens = (pairs.pairs || []).filter((p) => !seen.has(p.baseToken.address) && seen.add(p.baseToken.address)).map((p) => ({
        name: p.baseToken.name,
        sym: p.baseToken.symbol,
        price: +p.priceUsd || 0,
        liq: +p.liquidity?.usd || 0,
        vol: +p.volume?.h24 || 0,
        chg: +p.priceChange?.h24 || 0,
        txns: (p.txns?.h24?.buys || 0) + (p.txns?.h24?.sells || 0),
        url: p.url,
        chain: p.chainId,
        pair: p.pairAddress
      }));
      $("src").textContent = "dexscreener";
    } catch (e) {
      tokens = FALLBACK;
      $("src").textContent = "offline fallback";
    }
    render();
  }
  function render() {
    const min = +$("minliq").value, chain = $("chain").value;
    let list = tokens.filter((t2) => t2.liq >= min && (!chain || t2.chain === chain));
    if (sortVol) list = [...list].sort((a, b) => b.vol - a.vol);
    $("count").textContent = list.length;
    grid.innerHTML = list.map((t2) => `<div class="card">
    <div class="row"><b>${t2.name}</b><span class="sym">${t2.sym}${t2.chain ? " \xB7 " + t2.chain : ""}</span></div>
    <div class="price">${fmtP(t2.price)} <span class="chg ${t2.chg >= 0 ? "up" : "dn"}">${t2.chg >= 0 ? "+" : ""}${t2.chg.toFixed(1)}%</span></div>
    <div class="meta">liq ${fmt$(t2.liq)} \xB7 vol ${fmt$(t2.vol)} \xB7 ${t2.txns} txns</div>
    <a class="lnk" href="${t2.url || "#"}" target="_blank" rel="noopener">dexscreener \u2197</a></div>`).join("") || '<p class="empty">no tokens match filters</p>';
  }
  $("refresh").onclick = load;
  $("sortvol").onclick = () => {
    sortVol = !sortVol;
    render();
  };
  $("minliq").oninput = render;
  $("chain").onchange = render;
  load();
  applyLang();
})();
