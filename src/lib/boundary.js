import "server-only";
import boundary from "../../data/thuringia-boundary.json";

// The outline of Thuringia (OpenStreetMap, see data/thuringia-boundary.json).

const round = (value, digits) => Math.round(value * 10 ** digits) / 10 ** digits;

function polygons() {
  const { type, coordinates } = boundary.geometry;
  return type === "Polygon" ? [coordinates] : coordinates;
}

/** The outline as GeoJSON, rounded to about 10 m to keep the payload small. */
export function getBoundaryGeometry() {
  return {
    type: "MultiPolygon",
    coordinates: polygons().map((rings) =>
      rings.map((ring) => ring.map(([lng, lat]) => [round(lng, 4), round(lat, 4)])),
    ),
  };
}

/**
 * Flat drawing of Thuringia for the home page hero: an SVG path for the outline
 * and one point per castle, north to south. It uses a simple projection that
 * shrinks longitude by cos(latitude), which keeps the state's proportions.
 */
export function getHeroMap(castles, { width = 1000, padding = 24 } = {}) {
  const outerRings = polygons().map((rings) => rings[0]);
  const all = outerRings.flat();
  const lngs = all.map(([lng]) => lng);
  const lats = all.map(([, lat]) => lat);
  const minLng = Math.min(...lngs);
  const maxLat = Math.max(...lats);
  const midLat = (maxLat + Math.min(...lats)) / 2;
  const lngScale = Math.cos((midLat * Math.PI) / 180);

  const spanX = (Math.max(...lngs) - minLng) * lngScale;
  const spanY = maxLat - Math.min(...lats);
  const scale = (width - padding * 2) / spanX;

  const project = (lng, lat) => [
    round(padding + (lng - minLng) * lngScale * scale, 2),
    round(padding + (maxLat - lat) * scale, 2),
  ];
  const height = Math.ceil(spanY * scale + padding * 2);

  const outline = outerRings
    .map((ring) => `M${ring.map(([lng, lat]) => project(lng, lat).join(" ")).join("L")}Z`)
    .join("");

  const dots = [...castles]
    .sort((a, b) => b.lat - a.lat)
    .map((castle, rank) => {
      const [x, y] = project(castle.lng, castle.lat);
      return {
        slug: castle.slug,
        x,
        y,
        rank,
        ruin: castle.condition === "ruin",
        // Spreads the twinkle over 0 to 6 s so the dots never pulse together.
        phase: round(((rank * 0.618034) % 1) * 6, 2),
      };
    });

  return { viewBox: `0 0 ${width} ${height}`, outline, dots };
}

