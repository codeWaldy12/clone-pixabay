import { isFavorite } from "../services/favorites.js";
import { icon } from "./icons.js";

const FOCUSABLE = "button:not([disabled])";
const SWIPE_CLOSE_DISTANCE = 120;


//  Visionneuse plein écran, ouverte au toucher sur appareils sans survol.
// Elle reçoit les actions(favori / téléchargement)

export function initViewer({ gallery, actions }) {
  if (!gallery) return null;

  let root, stage, image, likeBtn, downloadBtn, closeBtn;
  let current = null;
  let lastFocus = null;
  const closeListeners = new Set();

  const isTouchDevice = () => window.matchMedia("(hover: none)").matches;

  function button(className, label, iconName) {
    const el = document.createElement("button");
    el.type = "button";
    el.className = `viewer-btn ${className}`;
    el.setAttribute("aria-label", label);
    el.append(icon(iconName));
    return el;
  }

  function build() {
    root = document.createElement("div");
    root.className = "viewer";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "Photo en plein écran");
    root.hidden = true;

    closeBtn = button("viewer-close", "Fermer", "close");
    const top = document.createElement("div");
    top.className = "viewer-top";
    top.append(closeBtn);

    image = document.createElement("img");
    image.className = "viewer-img";
    image.alt = "";
    stage = document.createElement("div");
    stage.className = "viewer-stage";
    stage.append(image);

    likeBtn = button("viewer-like", "Ajouter aux favoris", "heart");
    downloadBtn = button("viewer-download", "Télécharger", "download");
    const bar = document.createElement("div");
    bar.className = "viewer-bar";
    bar.append(likeBtn, downloadBtn);

    root.append(top, stage, bar);
    document.body.append(root);

    closeBtn.addEventListener("click", close);
    likeBtn.addEventListener("click", () => {
      if (!current) return;
      actions.toggle(current, "viewer");
      syncLike();
    });
    downloadBtn.addEventListener("click", () => current && actions.download(current));
    root.addEventListener("keydown", onKeydown);
    enableSwipeToClose();
  }

  function syncLike() {
    const on = isFavorite(current.id);
    likeBtn.classList.toggle("fill", on);
    likeBtn.setAttribute("aria-pressed", String(on));
    likeBtn.setAttribute("aria-label", on ? "Retirer des favoris" : "Ajouter aux favoris");
  }

  function open(media, sourceImage) {
    if (!root) build();
    current = media;
    lastFocus = document.activeElement;

    image.src = sourceImage?.currentSrc || media.url;
    image.alt = media.alt || "";
    syncLike();

    root.hidden = false;
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }

  function close() {
    if (!root || root.hidden) return;
    root.hidden = true;
    current = null;
    document.body.style.overflow = "";
    image.removeAttribute("src");
    lastFocus?.focus?.();
    closeListeners.forEach((listener) => listener());
  }

  // Échap ferme ; Tab reste prisonnier de la boîte de dialogue.
  function onKeydown(e) {
    if (e.key === "Escape") {
      close();
      return;
    }
    if (e.key !== "Tab") return;

    const items = [...root.querySelectorAll(FOCUSABLE)];
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  // Glisser vers le bas pour fermer.
  function enableSwipeToClose() {
    let startY = 0;
    let dy = 0;

    const reset = () => {
      stage.style.transition = "";
      stage.style.transform = "";
    };

    stage.addEventListener("touchstart", (e) => {
      startY = e.touches[0].clientY;
      dy = 0;
      stage.style.transition = "none";
    }, { passive: true });

    stage.addEventListener("touchmove", (e) => {
      dy = Math.max(0, e.touches[0].clientY - startY);
      stage.style.transform = `translateY(${dy}px)`;
    }, { passive: true });

    stage.addEventListener("touchend", () => {
      reset();
      if (dy > SWIPE_CLOSE_DISTANCE) close();
    });
    stage.addEventListener("touchcancel", reset);
  }

  gallery.addEventListener("click", (e) => {
    if (!isTouchDevice() || e.target.closest("button")) return;

    const card = e.target.closest(".gallery-image");
    const media = card && actions.byId.get(card.dataset.id);
    if (media) open(media, card.querySelector("img"));
  });

  return {
    get isOpen() {
      return Boolean(root) && !root.hidden;
    },
    onClose(listener) {
      closeListeners.add(listener);
    },
  };
}
