"use client";

import { useState } from "react";
import CastleMap from "./CastleMap";

// The map on the home page: markers only, no list. The wheel does
// not zoom it, so scrolling the page never gets stuck on the map.
export default function HomeMap({ castles, boundary }) {
  const [hoveredSlug, setHoveredSlug] = useState(null);

  return (
    <CastleMap
      castles={castles}
      boundary={boundary}
      hoveredSlug={hoveredSlug}
      onHover={setHoveredSlug}
      scrollWheelZoom={false}
    />
  );
}
