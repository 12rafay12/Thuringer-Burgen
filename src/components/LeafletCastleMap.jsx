"use client";

import "leaflet/dist/leaflet.css";
import { svg } from "leaflet";
import { useState } from "react";
import { TileLayer } from "react-leaflet";
import { useTranslations } from "next-intl";
import BoundaryLayer from "./BoundaryLayer";
import ClusterLayer from "./ClusterLayer";
import FitBounds from "./FitBounds";
import LeafletMapContainer from "./LeafletMapContainer";
import { readMapColors } from "./mapColors";

// South-west and north-east corners of Thuringia. The map fits these on load,
// so the whole state is in view at any screen size.
const THURINGIA_BOUNDS = [
  [50.2, 9.87],
  [51.65, 12.65],
];
// Keeps panning loosely inside Germany's middle; stops the map drifting away.
const MAX_BOUNDS = [
  [49.2, 8.4],
  [52.6, 14.0],
];

// OpenStreetMap's own tile server, fine for development and low traffic. Its
// usage policy forbids heavy use, so the production tile provider is an open
// decision (see the project notes).
const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";

// Browser only: loaded with `next/dynamic` and `ssr: false`, because Leaflet
// reads `window` when it is imported.
export default function LeafletCastleMap({
  castles,
  boundary,
  hoveredSlug,
  onHover,
  scrollWheelZoom = true,
}) {
  const t = useTranslations("explorer");
  const [colors] = useState(readMapColors);
  // Leaflet draws the border and the veil only inside the view plus this padding
  // (a share of the view's size) and redraws when a drag ends. The default 10 %
  // is too little: dragging showed bare map where the veil and border had not
  // been drawn yet.
  const [renderer] = useState(() => svg({ padding: 1 }));

  return (
    <LeafletMapContainer
      center={[50.9, 11.1]}
      zoom={8}
      maxBounds={MAX_BOUNDS}
      maxBoundsViscosity={0.6}
      minZoom={7}
      // Quarter-step zoom lets the first fit hug Thuringia instead of rounding down.
      zoomSnap={0.25}
      scrollWheelZoom={scrollWheelZoom}
      renderer={renderer}
      attributionControl={false}
      className="castle-map h-full w-full"
      role="region"
      aria-label={t("mapLabel")}
    >
      <FitBounds bounds={THURINGIA_BOUNDS} />
      <TileLayer url={TILE_URL} maxZoom={18} />
      <BoundaryLayer geometry={boundary} colors={colors} />
      <ClusterLayer castles={castles} hoveredSlug={hoveredSlug} onHover={onHover} />
    </LeafletMapContainer>
  );
}
