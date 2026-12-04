import {
    initTheme,
    getStorage,
    getDatasPixabay,
    createCard,
    activateFavoriteButtons,
    filterByCategory
} from "./gallery.js";

initTheme();

const medias = await getDatasPixabay('../images.json');

const firstFiftyTwoMedias = medias.filter(item => item.id < 72);

const savedFavorites = getStorage("favorites");

const favorites = new Set(JSON.parse(savedFavorites || "[]"));

medias.forEach((media) => {
    media.isFavorite = favorites.has(media.id);
});

createCard(firstFiftyTwoMedias);

export const gallery = document.querySelector(".gallery");

activateFavoriteButtons(gallery, medias, favorites);

export const btn = document.querySelectorAll(".btn:not(#btn-clean)");

export function addActifClassOnBtn() {
    btn.forEach((button) => {
        button.addEventListener("click", () => {
            const lastBtnActif = document.querySelector("button.actif");
    
            if (lastBtnActif) {
                lastBtnActif.classList.remove("actif");
            }
    
            button.classList.add("actif");
        });
    });
};

addActifClassOnBtn();

filterByCategory(btn, medias, gallery);
