import { normalize, toTagList } from "../lib/text.js";

const requests = new Map();

async function fetchJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Chargement impossible (HTTP ${res.status})`);

  const data = await res.json();
  if (!Array.isArray(data)) throw new Error("Format de données invalide");
  return data;
}

/** Une seule requête par URL ; en cas d'échec on pourra réessayer. */
export function loadMedias(url) {
  if (!requests.has(url)) {
    const request = fetchJson(url).catch((error) => {
      requests.delete(url);
      throw error;
    });
    requests.set(url, request);
  }
  return requests.get(url);
}

// Texte de recherche calculé une seule fois par média.
const haystacks = new WeakMap();

function haystackOf(media) {
  let text = haystacks.get(media);
  if (text === undefined) {
    text = normalize(
      [
        media.title,
        media.subject,
        media.categoryLabel,
        ...toTagList(media.tags),
        ...toTagList(media.colors),
      ].join(" "),
    );
    haystacks.set(media, text);
  }
  return text;
}

/** Tous les mots de la requête doivent apparaître (titre, sujet, catégorie, tags, couleurs). */
export function searchMedias(medias, rawQuery) {
  const words = normalize(rawQuery).split(" ").filter(Boolean);
  if (words.length === 0) return medias;

  return medias.filter((media) => {
    const text = haystackOf(media);
    return words.every((word) => text.includes(word));
  });
}

export function indexById(medias) {
  return new Map(medias.map((media) => [String(media.id), media]));
}
