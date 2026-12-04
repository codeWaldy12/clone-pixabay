import {
    getDatasPixabay,
    createCard,
    getStorage, 
    filterByCategory
} from './gallery.js';

import { gallery, btn } from './main.js';

const medias = await getDatasPixabay('../images.json');

const savedFavorites = getStorage("favorites");

const favorites = new Set(JSON.parse(savedFavorites || "[]"));

medias.forEach((media) => {
    media.isFavorite = favorites.has(media.id);
});

createCard(medias);

filterByCategory(btn, medias, gallery);

const selectWrapper = document.querySelector("#select-wrapper");

function selectOptionFilter() {
    selectWrapper.addEventListener("change", (e) => {
    gallery.innerHTML = "";
    const optionSelected = e.currentTarget.value;

    if(optionSelected === "populaire") {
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

btnClean.addEventListener("click", () => {
    gallery.innerHTML = "";
    selectWrapper.value = btnClean.dataset.value;
    createCard(medias);
});
