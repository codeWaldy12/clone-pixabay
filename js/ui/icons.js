import { htmlToElement } from "../lib/text.js";

const SVG_ATTRS =
  'aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"';

const ICONS = {
  heart: `<svg ${SVG_ATTRS} class="icone-coeur"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 0 0 0 6.364L12 20.364l7.682-7.682a4.5 4.5 0 0 0-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 0 0-6.364 0"/></svg>`,
  download: `<svg ${SVG_ATTRS}><path fill="currentColor" d="M5 20h14v-2H5m14-9h-4V3H9v6H5l7 7z"/></svg>`,
  close: `<svg ${SVG_ATTRS}><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2" d="M6 6l12 12M18 6L6 18"/></svg>`,
};

/** Renvoie une nouvelle instance de l'icône demandée. */
export const icon = (name) => htmlToElement(ICONS[name]);
