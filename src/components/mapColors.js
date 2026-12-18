// Leaflet draws markers itself, so it needs real colour strings. They are read
// from the design tokens in theme.css, which stay the single definition.
export function readMapColors() {
  const style = getComputedStyle(document.documentElement);
  const read = (name) => style.getPropertyValue(name).trim();

  return {
    castle: read("--color-castle"),
    palace: read("--color-palace"),
    fortress: read("--color-fortress"),
    ruin: read("--color-ruin"),
    surface: read("--color-surface"),
    mask: read("--color-primary-50"),
    outline: read("--color-primary-600"),
  };
}
