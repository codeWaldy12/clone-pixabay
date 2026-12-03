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