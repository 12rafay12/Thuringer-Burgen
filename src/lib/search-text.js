// Lower-cases text and removes diacritics so "Schlösser" matches "schlosser"
// and "ß" matches "ss". Used by the castle search on both sides of the match.
export function normalizeSearch(text) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/ß/g, "ss")
    .toLowerCase()
    .trim();
}
