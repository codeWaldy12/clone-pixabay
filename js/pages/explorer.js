import { MIN_LIKES, MIN_RATING } from "../config.js";
import { normalize } from "../lib/text.js";
import { searchMedias } from "../services/medias.js";
import { setupControls } from "../ui/controls.js";
import { filterButtons, startPage } from "./bootstrap.js";

function applySelect(list, value) {
  switch (value) {
    case "populaire":
      return list.filter((media) => media.likes > MIN_LIKES);
    case "notes":
      return list.filter((media) => media.rating > MIN_RATING);
    default:
      return list;
  }
}

function showSearchTitle(container, query) {
  if (!container) return;
  if (!query) {
    container.replaceChildren();
    return;
  }

  const label = document.createElement("p");
  label.className = "m-90";
  label.textContent = "Résultats pour :";

  const title = document.createElement("h2");
  title.id = "search-title";
  title.className = "m-90";
  title.textContent = query;

  container.replaceChildren(label, title);
}

startPage(({ medias }) => {
  const form = document.querySelector("form");
  const searchInput = document.querySelector("#input-search");
  const searchResult = document.querySelector("#search-result");
  const btnClean = document.querySelector("#btn-clean");

  let baseMedias = medias;

  /** Met à jour la liste de base et l'en-tête ; renvoie la requête affichable. */
  function setQuery(rawInput) {
    const query = String(rawInput ?? "").replace(/\s+/g, " ").trim();
    const hasQuery = normalize(query) !== "";

    baseMedias = hasQuery ? searchMedias(medias, query) : medias;
    if (searchInput) searchInput.value = hasQuery ? query : "";
    showSearchTitle(searchResult, hasQuery ? query : "");
    return hasQuery ? query : "";
  }

  // La requête de l'URL est appliquée AVANT les contrôles : un seul rendu initial.
  setQuery(new URLSearchParams(window.location.search).get("q"));

  const controls = setupControls({
    buttons: filterButtons(),
    select: document.querySelector("#select-wrapper"),
    getItems: () => baseMedias,
    transform: applySelect,
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const query = setQuery(searchInput.value);

    const url = new URL(window.location);
    if (query) url.searchParams.set("q", query);
    else url.searchParams.delete("q");
    window.history.replaceState({}, "", url);

    controls.reset();
  });

  btnClean?.addEventListener("click", () => controls.reset());
});
