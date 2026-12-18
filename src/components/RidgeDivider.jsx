// The skyline from the logo as a section divider: a green ridge, and in front
// of it a darker one in the colour of the next section. Put it at the bottom
// of a section (absolutely positioned; `compact` makes it half as tall) and set `front` to the next section's
// background so the two sections flow into each other. With `castles`, three
// gold castles stand on the back ridge, as in the logo.
// Decorative, so it is hidden from assistive technology.

// Bottom padding for a section that ends in a ridge, so its content stays clear of it.
export const ridgeClearance = "pb-44 lg:pb-60";

export default function RidgeDivider({
  back = "fill-primary-600",
  front = "fill-primary-800",
  castles = false,
  compact = false,
  className = "",
}) {
  return (
    <svg
      viewBox="0 0 1440 240"
      preserveAspectRatio="xMidYMax slice"
      className={`pointer-events-none absolute inset-x-0 -bottom-px w-full ${compact ? "h-20 sm:h-28 lg:h-36" : "h-36 sm:h-48 lg:h-60"} ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      {/* Castles first: the ridge is drawn over their feet, so they sit on it. */}
      {castles ? (
        <g className="fill-secondary-600">
          {/* Left: a ruined tower with a broken wall. */}
          <rect x="198" y="84" width="54" height="52" />
          <rect x="198" y="76" width="9" height="9" />
          <rect x="213" y="76" width="9" height="9" />
          <rect x="228" y="76" width="9" height="9" />
          <rect x="243" y="76" width="9" height="9" />
          <path d="M252 136V108L266 102L274 112L292 108V136Z" />
          <rect x="220" y="96" width="8" height="16" className={back} />
          {/* Middle: palace with a steep roof, and a keep with a flag. */}
          <path d="M734 104V74L770 50L808 74V104Z" />
          <rect x="806" y="34" width="40" height="72" />
          <rect x="806" y="26" width="7" height="9" />
          <rect x="817" y="26" width="7" height="9" />
          <rect x="828" y="26" width="7" height="9" />
          <rect x="839" y="26" width="7" height="9" />
          <rect x="825" y="2" width="3" height="26" />
          <path d="M828 2H848L841 8L848 14H828Z" />
          <rect x="822" y="48" width="8" height="18" className={back} />
          <rect x="758" y="72" width="8" height="12" className={back} />
          {/* Right: a round tower with a pointed roof and a low hall. */}
          <rect x="1196" y="108" width="30" height="54" />
          <path d="M1190 110L1211 62L1232 110Z" />
          <rect x="1209" y="50" width="3" height="14" />
          <path d="M1160 162V136L1180 122L1198 136V162Z" />
          <rect x="1207" y="124" width="8" height="14" className={back} />
        </g>
      ) : null}
      <path
        className={back}
        d="M0 240V150C90 152 150 128 230 126C300 124 340 146 420 140C520 132 560 100 650 92C720 86 760 98 840 100C920 102 960 112 1040 124C1120 136 1160 156 1230 152C1300 148 1360 166 1440 170V240Z"
      />
      <path
        className={front}
        d="M0 240V190C120 186 200 172 300 176C420 180 480 200 600 198C720 196 800 178 920 176C1040 174 1120 192 1240 190C1320 188 1380 180 1440 182V240Z"
      />
    </svg>
  );
}
