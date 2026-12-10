const touchQuery = window.matchMedia("(hover: none)");

const viewerTemplate = document.createElement("template");
viewerTemplate.innerHTML = `
  <div class="viewer" role="dialog" aria-modal="true" aria-label="Photo en plein écran" hidden>
    <div class="viewer-top">
      <button type="button" class="viewer-btn viewer-close" aria-label="Fermer">
        <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
          <path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" d="M6 6l12 12M18 6L6 18"/>
        </svg>
      </button>
    </div>
    <div class="viewer-stage"><img class="viewer-img" alt=""></div>
    <div class="viewer-bar"></div>
  </div>`;

let viewer, stage, bigImg, bar, closeBtn, likeBtn, downloadBtn;
let sourceLike = null;
let observer = null;
let lastFocus = null;

function makeActionButton(className, label, sourceButton) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `viewer-btn ${className}`;
    btn.setAttribute("aria-label", label);
    btn.append(sourceButton.querySelector("svg").cloneNode(true));
    return btn;
}

function buildViewer(card) {
    if (viewer) return;
    viewer = viewerTemplate.content.firstElementChild.cloneNode(true);
    stage = viewer.querySelector(".viewer-stage");
    bigImg = viewer.querySelector(".viewer-img");
    bar = viewer.querySelector(".viewer-bar");
    closeBtn = viewer.querySelector(".viewer-close");

    likeBtn = makeActionButton("viewer-like", "Favori", card.querySelector(".btn-icone"));
    downloadBtn = makeActionButton("viewer-download", "Télécharger", card.querySelector(".btn-download"));
    bar.append(likeBtn, downloadBtn);

    closeBtn.addEventListener("click", closeViewer);
    viewer.addEventListener("keydown", onKeydown);
    likeBtn.addEventListener("click", () => sourceLike?.click());
    downloadBtn.addEventListener("click", () => currentDownload?.click());
    enableSwipeToClose();

    document.body.append(viewer);
}

let currentDownload = null;

function syncLike() {
    const on = sourceLike.classList.contains("fill");
    likeBtn.classList.toggle("fill", on);
    likeBtn.setAttribute("aria-pressed", String(on));
    likeBtn.setAttribute("aria-label", on ? "Retirer des favoris" : "Ajouter aux favoris");
}

function openViewer(card) {
    const image = card.querySelector("img");
    sourceLike = card.querySelector(".btn-icone");
    currentDownload = card.querySelector(".btn-download");
    if (!image || !sourceLike || !currentDownload) return;

    buildViewer(card);
    lastFocus = document.activeElement;

    bigImg.src = image.currentSrc || image.src;
    bigImg.alt = image.alt;
    downloadBtn.setAttribute("aria-label", currentDownload.getAttribute("aria-label") || "Télécharger");

    syncLike();
    observer?.disconnect();
    observer = new MutationObserver(syncLike);
    observer.observe(sourceLike, { attributes: true, attributeFilter: ["class"] });

    viewer.hidden = false;
    document.body.style.overflow = "hidden";
    closeBtn.focus();
}

function closeViewer() {
    if (!viewer || viewer.hidden) return;
    viewer.hidden = true;
    observer?.disconnect();
    document.body.style.overflow = "";
    bigImg.removeAttribute("src");
    lastFocus?.focus?.();
}

function onKeydown(e) {
    if (e.key === "Escape") closeViewer();
}

// Glisser vers le bas pour fermer
function enableSwipeToClose() {
    let startY = 0;
    let dy = 0;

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
        stage.style.transition = "";
        stage.style.transform = "";
        if (dy > 120) closeViewer();
    });
}

export function initViewer() {
    const gallery = document.querySelector(".gallery");
    if (!gallery) return;

    gallery.addEventListener("click", (e) => {
        if (!touchQuery.matches) return;           
        if (e.target.closest("button")) return;    
        const card = e.target.closest(".gallery-image");
        if (card) openViewer(card);
    });
}
