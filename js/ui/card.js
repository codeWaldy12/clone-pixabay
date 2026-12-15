import { toTagList } from "../lib/text.js";
import { icon } from "./icons.js";

export function setFavoriteState(button, isFavorite) {
  button.classList.toggle("fill", isFavorite);
  button.setAttribute("aria-pressed", String(isFavorite));
}

function actionButton(className, label, media, iconName) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.dataset.id = media.id;
  button.setAttribute("aria-label", media.alt ? `${label} : ${media.alt}` : label);
  button.append(icon(iconName));
  return button;
}

// Construit la carte d'un média (image + boutons favori / téléchargement)
export function buildCard(media, isFavorite) {
  const card = document.createElement("div");
  card.className = "gallery-image";
  card.dataset.id = media.id;

  const image = document.createElement("img");
  image.addEventListener("error", () => card.remove(), { once: true });

  const width = Number(media.width);
  const height = Number(media.height);
  if (width > 0 && height > 0) {
    image.width = width;
    image.height = height;
    image.style.aspectRatio = `${width} / ${height}`;
  }

  image.loading = "lazy";
  image.decoding = "async";
  image.alt = media.alt || toTagList(media.tags).join(", ");
  image.src = media.url;

  const like = actionButton("btn-icone", "Favori", media, "heart");
  setFavoriteState(like, isFavorite);
  const download = actionButton("btn-download", "Télécharger", media, "download");

  const bar = document.createElement("div");
  bar.className = "icone-container flex-between";
  bar.append(like, download);

  card.append(image, bar);
  return card;
}
