import { useEffect } from "react";
import { useMap } from "react-leaflet";

// Fits the map to `bounds` once the container has its final size, and again
// whenever the container is resized (rotating a phone, resizing the window,
// showing it again after it was hidden).
// `MapContainer`'s own `bounds` prop runs before layout and can fit a 0 px box.
export default function FitBounds({ bounds }) {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();
    const fit = () => {
      // A hidden map (display: none, for example the home page while another
      // page is shown) has no size. Fitting it would move it off its place.
      if (!container.clientWidth || !container.clientHeight) return;
      map.invalidateSize({ animate: false });
      map.fitBounds(bounds, { animate: false });
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(container);
    return () => observer.disconnect();
  }, [map, bounds]);

  return null;
}
