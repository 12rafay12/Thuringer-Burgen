/**
 * "Burg", or "Burg, Ruine" for a ruin. `t` is the translator of the "kinds"
 * namespace, so the same words are used on the map, in the list and on the page.
 */
export function describeKind(t, { type, condition }) {
  return condition === "ruin" ? `${t(type)}, ${t("ruin")}` : t(type);
}

/**
 * The group a site belongs to for its icon, its colour and the type filter:
 * "palace" (Schloss), "fortress" (Festung) or "castle" (Burg, and also
 * Wallanlage, which has no group of its own).
 */
export function kindGroup(type) {
  if (type === "schloss") return "palace";
  if (type === "festung") return "fortress";
  return "castle";
}
