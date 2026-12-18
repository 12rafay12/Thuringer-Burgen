"use client";

import { createLeafletContext, LeafletContext } from "@react-leaflet/core";
import { Map as LeafletMap } from "leaflet";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

// A stand-in for react-leaflet's `MapContainer`. The original destroys the map
// in every effect cleanup but keeps it in state. React runs that cleanup without
// discarding state in Strict Mode, on Fast Refresh and when `cacheComponents`
// hides a route (the back button) and shows it again. The layers then work on a
// destroyed map: "Cannot read properties of undefined (reading '_leaflet_pos')".
//
// The rule here: a map is removed only when its DOM node has left the page.
// - Strict Mode and Fast Refresh run the effect again at once, which cancels the
//   pending check and keeps the same map.
// - A hidden route keeps its node in the page (display: none), so it keeps its map
//   and the layers re-attach to it when the route is shown again.
// - An unmounted map is removed, after its layers have been taken off it.
//
// Like Leaflet itself, the options are read once, when the map is created.

function createContextStore() {
  let context = null;
  const listeners = new Set();
  return {
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot: () => context,
    set(next) {
      context = next;
      listeners.forEach((listener) => listener());
    },
  };
}

export default function LeafletMapContainer({
  children,
  className,
  role,
  "aria-label": ariaLabel,
  ...options
}) {
  const nodeRef = useRef(null);
  const mapRef = useRef(null);
  const removalRef = useRef(null);
  const [initialOptions] = useState(options);
  const [store] = useState(createContextStore);
  const context = useSyncExternalStore(store.subscribe, store.getSnapshot, () => null);

  useEffect(() => {
    const node = nodeRef.current;
    clearTimeout(removalRef.current);

    if (!mapRef.current) {
      // FitBounds already follows the container's size, so Leaflet does not need
      // its own window resize listener (which would also keep the map in memory).
      mapRef.current = new LeafletMap(node, { trackResize: false, ...initialOptions });
      store.set(createLeafletContext(mapRef.current));
    }

    return () => {
      removalRef.current = setTimeout(() => {
        if (node.isConnected) return;
        mapRef.current.remove();
        mapRef.current = null;
        store.set(null);
      }, 0);
    };
  }, [initialOptions, store]);

  return (
    <div ref={nodeRef} className={className} role={role} aria-label={ariaLabel}>
      {context ? <LeafletContext value={context}>{children}</LeafletContext> : null}
    </div>
  );
}
