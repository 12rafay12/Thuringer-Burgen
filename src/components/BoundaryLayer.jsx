import { useMemo } from "react";
import { GeoJSON } from "react-leaflet";

// A rectangle slightly smaller than the whole map, used as the faded
// "everything else" area. Latitude stops short of the poles because the map
// projection stretches without limit there.
const WORLD = [
  [-179, -84],
  [179, -84],
  [179, 84],
  [-179, 84],
  [-179, -84],
];

// Highlights Thuringia: the land outside the border is washed out with a light
// veil (the world rectangle with Thuringia cut out), and the border itself is
// drawn as a forest green line. Not interactive, so clicks reach the map and markers.
export default function BoundaryLayer({ geometry, colors }) {
  const veil = useMemo(
    () => ({
      type: "Feature",
      geometry: {
        type: "Polygon",
        coordinates: [WORLD, ...geometry.coordinates.map((rings) => rings[0])],
      },
    }),
    [geometry],
  );
  const border = useMemo(() => ({ type: "Feature", geometry }), [geometry]);

  return (
    <>
      <GeoJSON
        data={veil}
        interactive={false}
        style={{ stroke: false, fillColor: colors.mask, fillOpacity: 0.72 }}
      />
      <GeoJSON
        data={border}
        interactive={false}
        style={{ color: colors.outline, weight: 3, fill: false }}
      />
    </>
  );
}
