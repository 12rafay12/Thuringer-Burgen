import L from "leaflet";
import { memo, useEffect, useMemo, useRef } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Marker, Tooltip } from "react-leaflet";
import { useRouter } from "@/i18n/navigation";
import { kindGroup } from "@/lib/castle-kind";
import CastleHoverCard from "./CastleHoverCard";
import KindIcon from "./KindIcon";

const PIN_SIZE = 32;

// Leaflet wants the icon as an HTML string, so the same KindIcon as in the
// list is rendered to markup. The colours come from the `.castle-pin` CSS.
function pinIcon(castle) {
  const isRuin = castle.condition === "ruin";
  const classes = [
    "castle-pin",
    `castle-pin--${kindGroup(castle.type)}`,
    isRuin ? "castle-pin--ruin" : "",
  ];

  return L.divIcon({
    html: `<span class="castle-pin__disc">${renderToStaticMarkup(<KindIcon kind={castle.type} ruin={isRuin} />)}</span>`,
    className: classes.join(" "),
    iconSize: [PIN_SIZE, PIN_SIZE],
  });
}

// One castle on the map, drawn as the icon of its kind: Burg, Schloss
// or Festung; a ruin is a tower with a dashed edge. Hovering shows a card with
// its photo, name and place;
// clicking opens its page. Memoised so a hover elsewhere does not redraw 400 markers.
//
// Only the hovered castle (isActive) renders a tooltip, and the parent holds one
// hovered slug, so at most one name is ever open. A tooltip that each marker
// opened and closed on its own stayed open whenever a mouseout was missed.
function CastleMarker({ castle, isActive, onHover }) {
  const router = useRouter();
  const markerRef = useRef(null);
  const icon = useMemo(() => pinIcon(castle), [castle]);

  // The highlight is a class on the existing element. Changing the icon instead
  // would replace the element under the pointer, so its mouseout never fires and
  // the tooltip stays open.
  useEffect(() => {
    markerRef.current?.getElement()?.classList.toggle("castle-pin--active", isActive);
  }, [isActive]);

  const eventHandlers = useMemo(() => {
    const href = { pathname: "/castles/[slug]", params: { slug: castle.slug } };
    return {
      click: () => {
        // The map page is kept (hidden) after navigating, so no mouseout would
        // ever clear the hover.
        onHover(null);
        router.push(href);
      },
      mouseover: () => {
        onHover(castle.slug);
        // The page is loaded while the pointer is still on its way to the click.
        router.prefetch(href);
      },
      mouseout: () => onHover(null),
    };
  }, [castle.slug, router, onHover]);

  // Not a tab stop: the list beside the map is the keyboard route to every castle.
  return (
    <Marker
      ref={markerRef}
      position={[castle.lat, castle.lng]}
      icon={icon}
      keyboard={false}
      zIndexOffset={isActive ? 1000 : 0}
      eventHandlers={eventHandlers}
    >
      {isActive ? (
        <Tooltip permanent direction="top" offset={[0, -PIN_SIZE / 2]} className="castle-tooltip">
          <CastleHoverCard castle={castle} />
        </Tooltip>
      ) : null}
    </Marker>
  );
}

export default memo(CastleMarker);
