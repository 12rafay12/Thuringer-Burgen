// Downloads the outline of Thuringia (OpenStreetMap relation 62366, the state
// border) as simplified GeoJSON for the map highlight and the home page hero.
// Run once: `npm run data:boundary`. The result is data/thuringia-boundary.json.
import { fetchJson } from "./lib/http.mjs";
import { resolveFromRoot, writeJson } from "./lib/io.mjs";

const RELATION_ID = 62366;
// Nominatim simplifies the geometry; a larger threshold means fewer points.
const url =
  `https://nominatim.openstreetmap.org/lookup?osm_ids=R${RELATION_ID}` +
  "&format=geojson&polygon_geojson=1&polygon_threshold=0.002";

const collection = await fetchJson(url);
const geometry = collection.features?.[0]?.geometry;
if (!geometry || !["Polygon", "MultiPolygon"].includes(geometry.type)) {
  throw new Error("Nominatim returned no polygon for Thuringia");
}

const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
const points = polygons.reduce((sum, rings) => sum + rings.reduce((n, ring) => n + ring.length, 0), 0);

await writeJson(resolveFromRoot("data", "thuringia-boundary.json"), {
  attribution: {
    source: "OpenStreetMap",
    license: "ODbL 1.0",
    text: "© OpenStreetMap contributors",
    url: "https://www.openstreetmap.org/copyright",
    relation: RELATION_ID,
  },
  geometry,
});
console.log(`Wrote data/thuringia-boundary.json (${polygons.length} polygon(s), ${points} points)`);
