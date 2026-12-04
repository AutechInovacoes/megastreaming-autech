(function () {
  const SOURCE_URL = "https://megafilmeshd1.com/";
  const CACHE_KEY = "mf_synced_catalog_v2";
  const CACHE_TIME_KEY = "mf_synced_time_v2";
  const CACHE_TTL_MS = 1000 * 60 * 30; // 30 min

  function parseHtmlCatalog(htmlText) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlText, "text/html");
    const items = [];
    const seen = new Set();

    const anchors = doc.querySelectorAll("a[href]");
    anchors.forEach((a, idx) => {
      const href = a.getAttribute("href") || "";
      const img = a.querySelector("img");
      if (!img) return;

      const title = (a.getAttribute("title") || img.getAttribute("alt") || a.textContent || "").trim();
      const src = img.getAttribute("data-src") || img.getAttribute("src") || "";

      if (title.length < 3 || !src.startsWith("http") || seen.has(title.toLowerCase())) return;
      seen.add(title.toLowerCase());

      const isSeries = /serie|temporada|episodio|s0/i.test(href + " " + title);
      const isAnime = /anime|dublado.*ep/i.test(href + " " + title);

      items.push({
        id: "live-" + idx,
        title: title,
        year: 2026,
        type: isAnime ? "anime" : (isSeries ? "serie" : "filme"),
        genre: isAnime ? "Anime" : (isSeries ? "Séries" : "Lançamentos"),
        platform: "MegaFilmesHD",
        rating: "8.6",
        quality: "1080p HD",
        duration: isSeries ? "Série HD" : "Filme HD",
        poster: src,
        backdrop: src,
        trailerId: "Way9Dexny3w",
        sourceUrl: href.startsWith("http") ? href : SOURCE_URL,
        synopsis: `Disponível no catálogo sincronizado do Mega Filmes HD (${title}).`
      });
    });

    return items.slice(0, 36);
  }

  async function fetchRemoteCatalog() {
    // 1. Tenta endpoint PHP se hospedado em servidor com PHP
    try {
      const phpRes = await fetch("api/live-catalog.php", { cache: "no-store" });
      if (phpRes.ok) {
        const json = await phpRes.json();
        if (Array.isArray(json.items) && json.items.length > 0) {
          return json.items;
        }
      }
    } catch (_) {}

    // 2. Fallback estático (GitHub Pages / APK WebView) via proxy CORS público
    const proxies = [
      `https://api.allorigins.win/raw?url=${encodeURIComponent(SOURCE_URL)}`,
      `https://corsproxy.io/?${encodeURIComponent(SOURCE_URL)}`
    ];

    for (const proxyUrl of proxies) {
      try {
        const res = await fetch(proxyUrl);
        if (!res.ok) continue;
        const html = await res.text();
        const parsed = parseHtmlCatalog(html);
        if (parsed.length > 0) return parsed;
      } catch (_) {}
    }

    return [];
  }

  window.MegaSyncEngine = {
    async sync(force = false) {
      const dot = document.getElementById("syncDot");
      const label = document.getElementById("syncLabel");
      const statusText = document.getElementById("syncStatusText");

      if (dot) dot.classList.add("syncing");
      if (label) label.textContent = "Sincronizando...";

      try {
        const lastSync = Number(localStorage.getItem(CACHE_TIME_KEY) || 0);
        const cachedRaw = localStorage.getItem(CACHE_KEY);

        if (!force && cachedRaw && Date.now() - lastSync < CACHE_TTL_MS) {
          const cached = JSON.parse(cachedRaw);
          if (Array.isArray(cached) && cached.length > 0) {
            if (dot) dot.classList.remove("syncing");
            if (label) label.textContent = "Sincronizado";
            if (statusText) statusText.textContent = `Catálogo atualizado (${cached.length} títulos sincronizados)`;
            return cached;
          }
        }

        const liveItems = await fetchRemoteCatalog();
        const merged = [...liveItems, ...window.INITIAL_CATALOG];
        const unique = [];
        const titles = new Set();

        for (const item of merged) {
          const key = item.title.toLowerCase();
          if (!titles.has(key)) {
            titles.add(key);
            unique.push(item);
          }
        }

        localStorage.setItem(CACHE_KEY, JSON.stringify(unique));
        localStorage.setItem(CACHE_TIME_KEY, String(Date.now()));

        if (dot) dot.classList.remove("syncing");
        if (label) label.textContent = "Ao Vivo";
        if (statusText) {
          statusText.textContent = liveItems.length > 0
            ? `Sincronizado com megafilmeshd1.com (${liveItems.length} novos títulos)`
            : `Modo offline/cache ativo (${unique.length} títulos disponíveis)`;
        }
        return unique;
      } catch (err) {
        if (dot) dot.classList.remove("syncing");
        if (label) label.textContent = "Cache Local";
        return window.INITIAL_CATALOG;
      }
    }
  };
})();
