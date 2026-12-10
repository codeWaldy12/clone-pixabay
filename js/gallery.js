const DEFAULT_PAGE_SIZE = 24;
const FAVORITES_KEY = "favorites";
const THEMES = ["light", "dark"];

// À incrémenter si la structure de images.json change : invalide le cache.
const CACHE_VERSION = "v1";

export function saveStorage(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function getStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function getFavorites() {
  try {
    const parsed = JSON.parse(getStorage(FAVORITES_KEY) || "[]");
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

export function saveFavorites(favorites) {
  saveStorage(FAVORITES_KEY, JSON.stringify([...favorites]));
}

export function initTheme() {
  const root = document.documentElement;
  const toggle = document.querySelector(".checkbox");
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  const apply = (theme) => {
    root.dataset.theme = theme;
    if (toggle) toggle.checked = theme === "dark";
  };

  const saved = getStorage("theme");
  const hasChoice = THEMES.includes(saved);

  apply(hasChoice ? saved : systemDark.matches ? "dark" : "light");

  systemDark.addEventListener("change", (e) => {
    if (!THEMES.includes(getStorage("theme"))) {
      apply(e.matches ? "dark" : "light");
    }
  });

  toggle?.addEventListener("change", () => {
    const theme = toggle.checked ? "dark" : "light";
    apply(theme);
    saveStorage("theme", theme);
  });
}

export const normalize = (text) =>
  String(text ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/œ/gi, (m) => (m === "Œ" ? "OE" : "oe"))
    .replace(/æ/gi, (m) => (m === "Æ" ? "AE" : "ae"))
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

function toTagList(tags) {
  const list = Array.isArray(tags)
    ? tags
    : typeof tags === "string"
      ? tags.split(",")
      : [];

  return list.map((tag) => String(tag).trim()).filter(Boolean);
}

export function searchMedias(medias, rawQuery) {
  const words = normalize(rawQuery).split(" ").filter(Boolean);

  return medias.filter((media) => {
    const tags = toTagList(media.tags).map(normalize);
    return words.every((word) => tags.some((tag) => tag.includes(word)));
  });
}

const requests = new Map();

async function readMedias(url) {
  const cacheKey = `medias-cache-${CACHE_VERSION}-${url}`;

  try {
    const cached = sessionStorage.getItem(cacheKey);
    if (cached) return JSON.parse(cached);
  } catch {
    // cache illisible ou indisponible, on retélécharge
  }

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Chargement impossible (HTTP ${res.status})`);

  const data = await res.json();
  if (!Array.isArray(data)) throw new Error("Format de données invalide");

  try {
    sessionStorage.setItem(cacheKey, JSON.stringify(data));
  } catch {
    // cache plein 
  }

  return data;
}

export function fetchMedias(url) {
  const key = String(url);

  if (!requests.has(key)) {
    const request = readMedias(key).catch((error) => {
      requests.delete(key);
      throw error;
    });
    requests.set(key, request);
  }

  return requests.get(key);
}

export async function loadMedias(url) {
  const medias = await fetchMedias(url);
  const favorites = getFavorites();

  medias.forEach((media) => {
    media.isFavorite = favorites.has(media.id);
  });

  return { medias, favorites };
}

const heartTemplate = document.createElement("template");

heartTemplate.innerHTML = `
  <svg aria-hidden="true" focusable="false"
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    class="icone-coeur">
    <path fill="none"
      stroke="currentColor"
      stroke-linecap="round"
      stroke-linejoin="round"
      stroke-width="2"
      d="M4.318 6.318a4.5 4.5 0 0 0 0 6.364L12 20.364l7.682-7.682a4.5 4.5 0 0 0-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 0 0-6.364 0"/>
  </svg>`;

const downloadTemplate = document.createElement("template");
downloadTemplate.innerHTML = `
  <svg aria-hidden=true aria-focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <path fill="currentColor" d="M5 20h14v-2H5m14-9h-4V3H9v6H5l7 7z"/>
  </svg>`;

function setFavoriteState(button, isFavorite) {
  button.classList.toggle("fill", isFavorite);
  button.setAttribute("aria-pressed", String(isFavorite));
}

function buildCard(data) {
  const card = document.createElement("div");
  card.className = "gallery-image";

  const image = document.createElement("img");
  image.addEventListener("error", () => card.remove(), { once: true });

  const width = Number(data.width);
  const height = Number(data.height);
  if (width > 0 && height > 0) {
    image.width = width;
    image.height = height;
  }

  image.loading = "lazy";
  image.decoding = "async";
  image.alt = data.alt || toTagList(data.tags).join(", ").trim();
  image.src = data.url;

  const likeBtn = document.createElement("button");
  likeBtn.type = "button";
  likeBtn.className = "btn-icone";
  likeBtn.dataset.id = data.id;
  likeBtn.setAttribute("aria-label", data.alt ? `Favori : ${data.alt}` : "Favori");
  likeBtn.append(heartTemplate.content.cloneNode(true));
  setFavoriteState(likeBtn, Boolean(data.isFavorite));

  const downloadBtn = document.createElement("button");
  downloadBtn.type = "button";
  downloadBtn.className = "btn-download";
  downloadBtn.dataset.id = data.id;
  downloadBtn.setAttribute("aria-label", data.alt ? `Télécharger : ${data.alt}` : "Télécharger");
  downloadBtn.append(downloadTemplate.content.cloneNode(true));

  const iconBar = document.createElement("div");
  iconBar.className = "icone-container flex-between";
  iconBar.append(likeBtn, downloadBtn);

  card.append(image, iconBar);
  return card;
}

export function createCard(media, append = false) {
  const gallery = document.querySelector(".gallery");
  if (!gallery) return;

  const fragment = document.createDocumentFragment();
  media.forEach((data) => fragment.append(buildCard(data)));

  if (append) gallery.append(fragment);
  else gallery.replaceChildren(fragment);
}

export function showGalleryMessage(text, { error = false } = {}) {
  const gallery = document.querySelector(".gallery");
  if (!gallery) return;

  const message = document.createElement("p");
  message.className = error ? "gallery-error" : "gallery-empty";
  message.setAttribute("role", error ? "alert" : "status");
  message.textContent = text;

  gallery.replaceChildren(message);
}

export function activateFavoriteButtons(
  gallery,
  medias,
  favorites,
  onChange = () => { },
) {
  if (!gallery) return;

  const byId = new Map(medias.map((media) => [String(media.id), media]));

  gallery.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-icone");
    if (!btn) return;

    const media = byId.get(btn.dataset.id);
    if (!media) return;

    media.isFavorite = !media.isFavorite;

    if (media.isFavorite) favorites.add(media.id);
    else favorites.delete(media.id);

    setFavoriteState(btn, media.isFavorite);
    saveFavorites(favorites);

    onChange(media, btn);
  });
}

async function downloadMedia(media) {
  const response = await fetch(media.url);
  if (!response.ok) {
    throw new Error(`Réponse inattendue : ${response.status}`);
  }

  const blob = await response.blob();
  const blobUrl = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = `image-visuora-${media.id}.jpg`;
  link.style.display = "none";
  document.body.append(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
}

export function activateDownloadButtons(gallery, medias) {
  if (!gallery) return;
  const byId = new Map(medias.map((media) => [String(media.id), media]));

  gallery.addEventListener("click", async (e) => {
    const btn = e.target.closest(".btn-download");
    if (!btn || btn.disabled) return;

    const media = byId.get(btn.dataset.id);
    if (!media?.url) return;

    btn.disabled = true;
    try {
      await downloadMedia(media);
    } catch (error) {
      console.error("Échec du téléchargement :", error);
      alert("Le téléchargement a échoué. Vérifie ta connexion et réessaie.");
    } finally {
      btn.disabled = false;
    }
  });
}

let currentObserver = null;
let currentSentinel = null;

  export function renderPaginated(
    list,
    { pageSize = DEFAULT_PAGE_SIZE, emptyMessage = "Aucun média trouvé." } = {},
    error = false
  ) {
    const gallery = document.querySelector(".gallery");
    if (!gallery) return;

    currentObserver?.disconnect();
    currentSentinel?.remove();
    currentObserver = null;
    currentSentinel = null;

    if (list.length === 0) {
      showGalleryMessage(emptyMessage, { error });
      return;
    }

    let index = 0;

    const sentinel = document.createElement("div");
    sentinel.setAttribute("aria-hidden", "true");
    sentinel.style.height = "1px";

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadNext();
      },
      { rootMargin: "400px" },
    );

    function loadNext() {
      createCard(list.slice(index, index + pageSize), index > 0);
      index += pageSize;

      if (index >= list.length) {
        observer.disconnect();
        sentinel.remove();
        return;
      }

      gallery.after(sentinel);
      observer.unobserve(sentinel);
      observer.observe(sentinel);
    }

    currentObserver = observer;
    currentSentinel = sentinel;
    loadNext();
  }

  function resolveSelect(element) {
    if (!element) return null;
    return element.matches("select") ? element : element.querySelector("select");
  }

  export function setupControls({
    buttons,
    select,
    getItems,
    transform = (list) => list,
    emptyMessage,
  }) {
    const buttonList = [...buttons];
    const selectEl = resolveSelect(select);

    const defaultButton =
      buttonList.find((b) => !b.dataset.type && !b.dataset.category) ??
      buttonList[0];
    let activeButton = defaultButton;

    const matchesCategory = (item) => {
      const { type, category } = activeButton?.dataset ?? {};
      return (!type || item.type === type) && (!category || item.category === category);
    };

    function refresh() {
      const filtered = getItems().filter(matchesCategory);
      renderPaginated(transform(filtered, selectEl?.value), { emptyMessage });
    }

    function setActive(button) {
      activeButton = button;
      buttonList.forEach((b) => {
        const isActive = b === button;
        b.classList.toggle("actif", isActive);
        b.setAttribute("aria-pressed", String(isActive));
      });
    }

    function reset(selectValue) {
      if (selectEl) {
        const exists = [...selectEl.options].some((o) => o.value === selectValue);
        const value = exists ? selectValue : selectEl.options[0]?.value;
        if (value !== undefined) selectEl.value = value;
      }
      setActive(defaultButton);
      refresh();
    }

    buttonList.forEach((button) =>
      button.addEventListener("click", () => {
        setActive(button);
        refresh();
      }),
    );
    selectEl?.addEventListener("change", refresh);

    setActive(defaultButton);
    refresh();

    return { refresh, reset };
  }
