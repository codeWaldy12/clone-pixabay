import {
    getDatasPixabay,
    createCard,
    getStorage,
    filterByCategory,
    initTheme,
    activateFavoriteButtons,
    addActifClassOnBtn,
} from './gallery.js';

initTheme();

const gallery = document.querySelector(".gallery");
const btn = document.querySelectorAll(".btn:not(#btn-clean)");

const medias = await getDatasPixabay('../images.json');

const savedFavorites = getStorage("favorites");

const favorites = new Set(JSON.parse(savedFavorites || "[]"));

medias.forEach((media) => {
    media.isFavorite = favorites.has(media.id);
});

createCard(medias);

filterByCategory(btn, medias, gallery);

activateFavoriteButtons(gallery, medias, favorites);

addActifClassOnBtn(btn);

const selectWrapper = document.querySelector("#select-wrapper");

function selectOptionFilter() {
    selectWrapper.addEventListener("change", (e) => {
        gallery.innerHTML = "";
        const optionSelected = e.currentTarget.value;

        if (optionSelected === "populaire") {
            const filterByLikes = medias.filter(item => item.likes > 1000);
            createCard(filterByLikes)
        } else if (optionSelected === "notes") {
            const filterByRating = medias.filter(item => item.rating > 3.5);
            createCard(filterByRating)
        } else {
            createCard(medias);
        }
    })
}

selectOptionFilter();

const btnClean = document.querySelector("#btn-clean");
const allMediaBtns = document.querySelector("#all");

btnClean.addEventListener("click", () => {
    selectWrapper.value = btnClean.dataset.value;
    allMediaBtns.click();
});