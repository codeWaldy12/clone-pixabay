import {
    getDatasPixabay,
    createCard,
    getStorage
} from './gallery.js';

const medias = await getDatasPixabay('../images.json');

const savedFavorites = getStorage("favorites");

const favorites = new Set(JSON.parse(savedFavorites || "[]"));

medias.forEach((media) => {
    media.isFavorite = favorites.has(media.id);
});

createCard(medias);