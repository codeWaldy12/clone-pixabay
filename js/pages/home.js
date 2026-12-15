import { HOME_PREVIEW_COUNT } from "../config.js";
import { setupControls } from "../ui/controls.js";
import { filterButtons, startPage } from "./bootstrap.js";

startPage(({ medias }) => {
  setupControls({
    buttons: filterButtons(),
    getItems: () => medias,
    transform: (list) => list.slice(0, HOME_PREVIEW_COUNT),
  });
});
