"use client";

import dynamic from "next/dynamic";
import MapSkeleton from "./MapSkeleton";

// Leaflet needs the browser, so the map is split out and never rendered on the
// server. Every place that shows the map imports this wrapper, not
// LeafletCastleMap directly.
const CastleMap = dynamic(() => import("./LeafletCastleMap"), {
  ssr: false,
  loading: () => <MapSkeleton />,
});

export default CastleMap;
