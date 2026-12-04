(function () {
  let catalog = [...window.INITIAL_CATALOG];
  let activeType = "all";
  let activePlatform = "all";
  let activeGenre = "Todos";
  let searchQuery = "";
  let heroIndex = 0;
  let currentModalItem = null;

  const FAV_KEY = "mf_favorites_v1";

  function getFavorites() {
    try {
      return JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function toggleFavorite(id) {
    const favs = new Set(getFavorites());
    if (favs.has(id)) favs.delete(id);
    else favs.add(id);
    localStorage.setItem(FAV_KEY, JSON.stringify([...favs]));
    renderAll();
    if (currentModalItem && currentModalItem.id === id) {
      updateModalFavButton();
    }
  }

  function updateModalFavButton() {
    if (!currentModalItem) return;
    const btn = document.getElementById("modalFavBtn");
    const isFav = getFavorites().includes(currentModalItem.id);
    btn.textContent = isFav ? "✓ Na Minha Lista" : "+ Minha Lista";
  }

  function renderHero() {
    const featured = catalog.slice(0, 5);
    if (!featured.length) return;
    const item = featured[heroIndex % featured.length];

    document.getElementById("heroBackdrop").style.backgroundImage = `url('${item.backdrop || item.poster}')`;
    document.getElementById("heroTitle").textContent = item.title;
    document.getElementById("heroRating").textContent = `★ ${item.rating}`;
    document.getElementById("heroMeta").textContent = `${item.year} • ${item.genre} • ${item.duration} • ${item.platform}`;
    document.getElementById("heroDesc").textContent = item.synopsis;

    const isFav = getFavorites().includes(item.id);
    const favBtn = document.getElementById("heroFavBtn");
    favBtn.textContent = isFav ? "✓ Na Lista" : "+ Lista";
    favBtn.onclick = () => toggleFavorite(item.id);

    document.getElementById("heroPlayBtn").onclick = () => openModal(item, "external");
    document.getElementById("heroTrailerBtn").onclick = () => openModal(item, "trailer");

    const indicators = document.getElementById("heroIndicators");
    indicators.innerHTML = featured.map((_, idx) =>
      `<button class="hero-dot ${idx === heroIndex % featured.length ? "active" : ""}" data-idx="${idx}"></button>`
    ).join("");

    indicators.querySelectorAll(".hero-dot").forEach(dot => {
      dot.onclick = () => {
        heroIndex = Number(dot.dataset.idx);
        renderHero();
      };
    });
  }

  function renderGenres() {
    const genres = ["Todos", ...new Set(catalog.map(i => i.genre))];
    const bar = document.getElementById("genresBar");
    bar.innerHTML = genres.map(g =>
      `<button class="genre-chip ${g === activeGenre ? "active" : ""}" data-genre="${g}">${g}</button>`
    ).join("");

    bar.querySelectorAll(".genre-chip").forEach(btn => {
      btn.onclick = () => {
        activeGenre = btn.dataset.genre;
        renderGenres();
        renderCatalog();
      };
    });
  }

  function getFilteredItems() {
    const favs = getFavorites();
    return catalog.filter(item => {
      if (activeType === "favoritos" && !favs.includes(item.id)) return false;
      if (activeType !== "all" && activeType !== "favoritos" && item.type !== activeType) return false;
      if (activePlatform !== "all" && item.platform !== activePlatform) return false;
      if (activeGenre !== "Todos" && item.genre !== activeGenre) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const hay = `${item.title} ${item.genre} ${item.platform} ${item.year}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderCatalog() {
    const container = document.getElementById("catalogContainer");
    const items = getFilteredItems();

    if (!items.length) {
      container.innerHTML = `<p style="color:#9AA4BF;padding:30px 0;">Nenhum título encontrado para este filtro.</p>`;
      return;
    }

    container.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">Catálogo Atualizado (${items.length})</h2>
      </div>
      <div class="cards-grid">
        ${items.map(item => `
          <article class="movie-card" data-id="${item.id}">
            <div class="card-poster-wrap">
              <img class="card-poster" src="${item.poster}" alt="${item.title}" loading="lazy" />
              <span class="card-badge">${item.quality}</span>
              <span class="card-score">★ ${item.rating}</span>
            </div>
            <div class="card-info">
              <h3 class="card-title">${item.title}</h3>
              <p class="card-sub">${item.year} • ${item.genre}</p>
            </div>
          </article>
        `).join("")}
      </div>
    `;

    container.querySelectorAll(".movie-card").forEach(card => {
      card.onclick = () => {
        const item = catalog.find(i => i.id === card.dataset.id);
        if (item) openModal(item, "trailer");
      };
    });
  }

  function openModal(item, mode = "trailer") {
    currentModalItem = item;
    document.getElementById("modalTitle").textContent = item.title;
    document.getElementById("modalSubtitle").textContent = `${item.year} • ${item.genre} • ${item.quality}`;
    document.getElementById("modalSynopsis").textContent = item.synopsis;
    updateModalFavButton();

    document.getElementById("modalFavBtn").onclick = () => toggleFavorite(item.id);
    setPlayerSource(mode);

    document.querySelectorAll(".source-tab").forEach(tab => {
      tab.classList.toggle("active", tab.dataset.mode === mode);
      tab.onclick = () => {
        document.querySelectorAll(".source-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        setPlayerSource(tab.dataset.mode);
      };
    });

    document.getElementById("playerModal").classList.add("open");
  }

  function setPlayerSource(mode) {
    if (!currentModalItem) return;
    const wrap = document.getElementById("playerFrameWrap");
    if (mode === "external") {
      wrap.innerHTML = `<iframe src="${currentModalItem.sourceUrl}" allowfullscreen></iframe>`;
    } else {
      wrap.innerHTML = `<iframe src="https://www.youtube.com/embed/${currentModalItem.trailerId}?autoplay=1" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
    }
  }

  function closeModal() {
    document.getElementById("playerModal").classList.remove("open");
    document.getElementById("playerFrameWrap").innerHTML = "";
  }

  function renderAll() {
    renderHero();
    renderGenres();
    renderCatalog();
  }

  document.addEventListener("DOMContentLoaded", async () => {
    renderAll();

    document.querySelectorAll(".nav-btn").forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        activeType = btn.dataset.filter;
        renderCatalog();
      };
    });

    document.querySelectorAll(".platform-chip").forEach(chip => {
      chip.onclick = () => {
        document.querySelectorAll(".platform-chip").forEach(c => c.classList.remove("active"));
        chip.classList.add("active");
        activePlatform = chip.dataset.platform;
        renderCatalog();
      };
    });

    const searchInput = document.getElementById("searchInput");
    searchInput.oninput = (e) => {
      searchQuery = e.target.value.trim();
      renderCatalog();
    };

    document.getElementById("clearSearch").onclick = () => {
      searchInput.value = "";
      searchQuery = "";
      renderCatalog();
    };

    document.getElementById("closeModal").onclick = closeModal;
    document.getElementById("playerModal").onclick = (e) => {
      if (e.target.id === "playerModal") closeModal();
    };

    document.getElementById("syncBtn").onclick = async () => {
      catalog = await window.MegaSyncEngine.sync(true);
      renderAll();
    };

    catalog = await window.MegaSyncEngine.sync(false);
    renderAll();

    setInterval(() => {
      heroIndex++;
      renderHero();
    }, 8000);
  });
})();
