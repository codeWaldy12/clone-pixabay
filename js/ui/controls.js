import { renderPaginated } from "./gallery.js";

/**
 * Filtres (boutons data-type / data-category) + liste déroulante optionnelle.
 * `getItems` fournit la liste de base, `transform(list, selectValue)` applique
 * tri / filtre complémentaire avant l'affichage.
 */
export function setupControls({
  buttons,
  select,
  getItems,
  transform = (list) => list,
  emptyMessage,
}) {
  const buttonList = [...buttons];
  const selectEl = select?.matches?.("select") ? select : select?.querySelector?.("select");

  const defaultButton =
    buttonList.find((b) => !b.dataset.type && !b.dataset.category) ?? buttonList[0];
  let activeButton = defaultButton;

  const matchesFilter = (item) => {
    const { type, category } = activeButton?.dataset ?? {};
    return (!type || item.type === type) && (!category || item.category === category);
  };

  function refresh() {
    const filtered = getItems().filter(matchesFilter);
    renderPaginated(transform(filtered, selectEl?.value), { emptyMessage });
  }

  function setActive(button) {
    activeButton = button;
    buttonList.forEach((b) => {
      const isActive = b === button;
      b.classList.toggle("actif", isActive);
      b.setAttribute("aria-pressed", String(isActive));
    });
  }

  // Remet filtre et tri par défaut, puis réaffiche
  function reset() {
    if (selectEl) selectEl.selectedIndex = 0;
    setActive(defaultButton);
    refresh();
  }

  buttonList.forEach((button) =>
    button.addEventListener("click", () => {
      setActive(button);
      refresh();
    }),
  );
  selectEl?.addEventListener("change", refresh);

  setActive(defaultButton);
  refresh();

  return { refresh, reset };
}
