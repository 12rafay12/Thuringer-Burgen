import L from "leaflet";
import { useCallback, useMemo, useState } from "react";
import { Marker, useMap, useMapEvents } from "react-leaflet";
import Supercluster from "supercluster";
import CastleMarker from "./CastleMarker";

// Groups markers that would overlap into one numbered disc, and splits the
// group again as the map zooms in. Above MAX_CLUSTER_ZOOM every castle shows.
const CLUSTER_RADIUS = 56;
const MAX_CLUSTER_ZOOM = 12;

function readView(map) {
  const bounds = map.getBounds();
  return {
    bbox: [bounds.getWest(), bounds.getSouth(), bounds.getEast(), bounds.getNorth()],
    zoom: Math.round(map.getZoom()),
  };
}

function clusterIcon(count) {
  const size = count < 10 ? 28 : count < 50 ? 34 : 40;
  return L.divIcon({
    html: `<span>${count}</span>`,
    className: "castle-cluster",
    iconSize: [size, size],
  });
}

function ClusterMarker({ cluster, onOpen }) {
  const [lng, lat] = cluster.geometry.coordinates;
  const icon = useMemo(
    () => clusterIcon(cluster.properties.point_count),
    [cluster.properties.point_count],
  );
  const eventHandlers = useMemo(
    () => ({ click: () => onOpen(cluster.id, [lat, lng]) }),
    [cluster.id, lat, lng, onOpen],
  );

  // Not a tab stop: the list beside the map is the keyboard route to every castle.
  return <Marker position={[lat, lng]} icon={icon} keyboard={false} eventHandlers={eventHandlers} />;
}

export default function ClusterLayer({ castles, hoveredSlug, onHover }) {
  const map = useMap();
  // The map already has its start view here (center and zoom are set on the
  // container). Later moves, including the first fit to Thuringia, update it.
  const [view, setView] = useState(() => readView(map));
  const updateView = useCallback(() => setView(readView(map)), [map]);
  useMapEvents({ moveend: updateView, zoomend: updateView });

  const index = useMemo(() => {
    const supercluster = new Supercluster({ radius: CLUSTER_RADIUS, maxZoom: MAX_CLUSTER_ZOOM });
    supercluster.load(
      castles.map((castle) => ({
        type: "Feature",
        properties: { castle },
        geometry: { type: "Point", coordinates: [castle.lng, castle.lat] },
      })),
    );
    return supercluster;
  }, [castles]);

  const openCluster = useCallback(
    (id, center) => {
      map.flyTo(center, Math.min(index.getClusterExpansionZoom(id), 18), { duration: 0.5 });
    },
    [map, index],
  );

  return index.getClusters(view.bbox, view.zoom).map((feature) =>
    feature.properties.cluster ? (
      <ClusterMarker key={`cluster-${feature.id}`} cluster={feature} onOpen={openCluster} />
    ) : (
      <CastleMarker
        key={feature.properties.castle.slug}
        castle={feature.properties.castle}
        isActive={feature.properties.castle.slug === hoveredSlug}
        onHover={onHover}
      />
    ),
  );
}
