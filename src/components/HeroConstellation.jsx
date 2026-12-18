import { Link } from "@/i18n/navigation";

// Thuringia drawn as a map of its castles: the outline, and one point per
// castle (a ring for a ruin). The animation lives in globals.css (.hero-*).
// Decorative: the page text says everything the drawing shows. Clicking the
// shape (its fill or its border, not the empty space around it) opens the map;
// the "Open the map" button is the link for keyboards and screen readers.
export default function HeroConstellation({ outline, dots, viewBox, className }) {
  return (
    <svg viewBox={viewBox} className={className} aria-hidden="true" focusable="false">
      <Link href="/map" tabIndex={-1}>
        <path
          d={outline}
          pathLength="1"
          className="hero-outline fill-primary-600/10 stroke-primary-600"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {dots.map((dot) => (
          <circle
            key={dot.slug}
            cx={dot.x}
            cy={dot.y}
            r={dot.ruin ? 3 : 3.6}
            className={`hero-dot ${dot.ruin ? "fill-ground stroke-secondary-600" : "fill-primary-600"}`}
            strokeWidth={dot.ruin ? 1.6 : 0}
            style={{ "--rank": dot.rank, "--phase": dot.phase }}
          />
        ))}
      </Link>
    </svg>
  );
}
