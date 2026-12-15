/** Minuscules, sans accents ni ligatures, espaces compactés : base de la recherche. */
export const normalize = (text) =>
  String(text ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/œ/gi, (m) => (m === "Œ" ? "OE" : "oe"))
    .replace(/æ/gi, (m) => (m === "Æ" ? "AE" : "ae"))
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

/** Accepte un tableau ou une chaîne "a, b" et renvoie une liste de tags propres. */
export function toTagList(tags) {
  const list = Array.isArray(tags)
    ? tags
    : typeof tags === "string"
      ? tags.split(",")
      : [];

  return list.map((tag) => String(tag).trim()).filter(Boolean);
}

/** Crée un élément DOM depuis un fragment HTML statique (icônes). */
export function htmlToElement(html) {
  const template = document.createElement("template");
  template.innerHTML = html.trim();
  return template.content.firstElementChild;
}
