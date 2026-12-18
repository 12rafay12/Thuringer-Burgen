"use client";

import { useCallback, useMemo, useState } from "react";
import { kindGroup } from "@/lib/castle-kind";
import { USE_KINDS } from "@/lib/castle-uses";
import { normalizeSearch } from "@/lib/search-text";
import CastleFilters from "./CastleFilters";
import CastleList from "./CastleList";
import CastleMap from "./CastleMap";

const NO_FILTERS = { query: "", kind: "all", ruinsOnly: false, uses: [] };

function matchesKind(castle, kind) {
  return kind === "all" || kindGroup(castle.type) === kind;
}

export default function CastleExplorer({ castles, boundary, intro }) {
  const [filters, setFilters] = useState(NO_FILTERS);
  const [hoveredSlug, setHoveredSlug] = useState(null);

  const searchable = useMemo(
    () =>
      castles.map((castle) => ({
        castle,
        haystack: normalizeSearch(`${castle.name} ${castle.location ?? ""}`),
      })),
    [castles],
  );

  // The uses that at least one castle has, with how many castles have each.
  const useCounts = useMemo(
    () =>
      USE_KINDS.map((kind) => ({
        kind,
        count: castles.filter((castle) => castle.uses.includes(kind)).length,
      })).filter(({ count }) => count > 0),
    [castles],
  );

  const visible = useMemo(() => {
    // Every word of the query must appear somewhere in the name or place.
    const words = normalizeSearch(filters.query).split(/\s+/).filter(Boolean);
    return searchable
      .filter(
        ({ castle, haystack }) =>
          words.every((word) => haystack.includes(word)) &&
          matchesKind(castle, filters.kind) &&
          (!filters.ruinsOnly || castle.condition === "ruin") &&
          // With several uses chosen, a castle must have all of them.
          filters.uses.every((use) => castle.uses.includes(use)),
      )
      .map(({ castle }) => castle);
  }, [searchable, filters]);

  const reset = useCallback(() => setFilters(NO_FILTERS), []);

  // The grid fills the window. While the "used today as" panel is open it grows
  // with its content instead, so the page scrolls rather than the list being
  // squeezed out; the map stays in view (sticky) and the list gets a capped height.
  return (
    <div className="group/explorer grid grid-cols-1 lg:h-[calc(100dvh-var(--spacing-header))] lg:has-[details[open]]:h-auto lg:grid-cols-[var(--spacing-sidebar)_minmax(0,1fr)] lg:grid-rows-[auto_auto_minmax(0,1fr)]">
      <div className="px-5 pt-6 pb-5 lg:col-start-1 lg:row-start-1">{intro}</div>

      <div className="h-[60svh] min-h-80 border-y border-line lg:col-start-2 lg:sticky lg:top-header lg:row-span-3 lg:row-start-1 lg:h-[calc(100dvh-var(--spacing-header))] lg:self-start lg:border-y-0 lg:border-l">
        <CastleMap
          castles={visible}
          boundary={boundary}
          hoveredSlug={hoveredSlug}
          onHover={setHoveredSlug}
        />
      </div>

      <div className="pt-5 lg:col-start-1 lg:row-start-2">
        <CastleFilters
          filters={filters}
          onChange={setFilters}
          useCounts={useCounts}
          shown={visible.length}
          total={castles.length}
        />
      </div>

      <CastleList
        castles={visible}
        onHover={setHoveredSlug}
        onReset={reset}
      />
    </div>
  );
}
