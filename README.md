# Thüringer-Burgen

A bilingual website (German and English) about the castles of Thuringia, Germany.

Built with [Next.js](https://nextjs.org) (App Router, JavaScript) [`next-intl`](https://next-intl.dev) for localized routing and [Tailwind CSS](https://tailwindcss.com) v4 for styling and [Motion](https://motion.dev) for animation. German is the default language. Every URL carries a language prefix: `/de/...` and `/en/...`.

## Getting started

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The root URL redirects to `/de`, or to `/en` for browsers that prefer English.

## Scripts

| Command         | What it does                       |
| --------------- | ---------------------------------- |
| `npm run dev`   | Start the development server       |
| `npm run build` | Create the production build        |
| `npm start`     | Serve the production build         |
| `npm run lint`  | Run ESLint                         |
| `npm run data:index` | Rewrite `data/castles.json` after editing a file in `data/castles/` |
| `npm run data:nearby` | Rebuild `data/nearby.json`, the 4 nearest castles by road for each castle (about 7 minutes; run it after adding castles) |
| `npm run data:all`   | Fetch all sources and add new castles; existing castle files are never changed (slow, hits public APIs) |

## Project layout

```text
video/               The promo video for the placeholder page (Remotion project, see video/README.md)
data/                The castle dataset: castles.json (index), castles/{slug}.json (the real data), cache/ (see data/README.md)
scripts/             Node scripts that build the dataset
messages/            Translations, one file per language (de.json, en.json)
src/app/[locale]/    Routes. [locale] is the root segment, so layout.js is the root layout
src/i18n/            Routing config, request config and locale-aware navigation helpers
src/proxy.js         Locale detection and redirects (Next.js 16 name for middleware)
```

## Languages

Supported locales are set in `src/i18n/routing.js`. To add a translation, add the key to both `messages/de.json` and `messages/en.json`. Use `Link` from `@/i18n/navigation`, not `next/link`, so links keep their language prefix.

## Configuration

- `SITE_URL`: the public origin. It feeds `metadataBase`, canonical URLs, the sitemap, `robots.txt` and structured data, and has no fallback: the app stops with an error when it is missing. Next.js picks the file by itself: `.env.development` (`npm run dev`, `http://localhost:3000`) or `.env.production` (`npm run build` and `npm start`, `https://thueringer-burgen.de`). `.env.local` overrides both, for example to test a production build on your Mac with `SITE_URL=http://localhost:3000`. The `.env*` files are git-ignored; `.env.example` shows the format.

## Pages

- **Home** (`/de`, `/en`): an animated hero (the outline of Thuringia with one point per castle, drawn in SVG and CSS), a photo selection from `data/featured.json`, and a clustered map.
- **Map** (`/de/karte`, `/en/map`): the full map with a searchable, filterable list beside it. The list filters by name or place, by kind (castle, palace, fortress, ruin) and by what a castle is used for today (hotel, museum, library, …; with several uses chosen, a castle must have all of them). Hovering a marker shows a card with the castle's photo, name, place and uses; clicking it opens the castle's page.
- **Castle** (`/de/burgen/<slug>`, `/en/castles/<slug>`): one page per castle, built ahead of time from `data/castles/<slug>.json` (route `src/app/[locale]/castles/[slug]`). It shows the photo, the text with its source, the key facts, a locator map of Thuringia, the photo gallery, links and the nearest castles. Only photos with `licenseStatus: "ok"` appear. A castle without one gets the logo skyline instead, and a castle without a text says so. Titles, descriptions, canonical and hreflang links, share image and JSON-LD (`Castle`, `BreadcrumbList`) are generated per page, and every page is in the sitemap.

The map uses `react-leaflet` and `supercluster`, and is loaded only in the browser; the list is rendered on the server as real links, so crawlers and keyboard users do not depend on the map. Thuringia's outline (`data/thuringia-boundary.json`, from OpenStreetMap) is highlighted on it; rebuild it with `npm run data:boundary`. Castle data is read through `src/lib/castles.js`, which leaves out entries without coordinates or a name. Every photo shows its author and licence beside it. Map tiles come from OpenStreetMap's own server, which is meant for light use: pick a tile provider before launch.

## Colours and design tokens

All colours, fonts and radii are defined once in `src/app/theme.css`: palette scales (`primary`, `secondary`, `tertiary`, `neutral`) and semantic roles on top (`ground`, `ink`, `line`, `castle`, `palace`, `fortress`, `ruin`). The brand colours come from the logo: forest green `#246624` (`primary-600`) and old gold `#927e2e` (`secondary-600`). Use the tokens as Tailwind utilities (`bg-primary-600`, `text-secondary-700`); never write a raw colour in a component. The one exception is the share image (`opengraph-image.js`), which cannot read CSS variables.

## Animation

Icons for the kinds of site come from [Tabler Icons](https://tabler.io/icons) (`@tabler/icons-react`, MIT): `KindIcon` shows a fortified building for a Burg, a castle for a Schloss, a wall for a Festung and a tower for a ruin. The map markers use the same icons, drawn by `CastleMarker`. What a castle is used for today (hotel, museum, library, …) comes from `facts.uses` in its castle file and is shown as icons on the map hover card (`CastleHoverCard`) and as icons with words on its own page (`CastleUses`).

Motion (`motion/react`) is loaded lazily through `MotionProvider` and respects `prefers-reduced-motion`. It drives scroll reveals (`Reveal`), the hero parallax (`Parallax`) and the header that gains a background on scroll (`StickyHeader`). The hero drawing, hover effects and the map tooltips are plain CSS. Reveal content stays in the server HTML, and a `<noscript>` rule shows it when scripts are off.

## Logo and icons

The logo comes from the old Thüringer-Burgen.info site (`old-architecture/.../Concept/Logo/`, the "ü" versions); the project has the rights to use it. The originals are low-resolution GIFs (300 px wide), so everything here is derived from them.

- `public/brand/logo-outline.png`: green outline logo, transparent background. Used in the header (`src/components/SiteHeader.jsx`).
- `public/brand/logo.png`: full-colour logo (green hill, gold castles), transparent background. Used as the `Organization` `logo` in the JSON-LD in `src/app/[locale]/layout.js`.
- `src/app/icon.png`, `src/app/apple-icon.png`, `src/app/favicon.ico`: the central castle on its hill, cropped from the full logo with the wordmark removed. Next.js serves them and adds the `<link rel="icon">` tags itself.

The wordmark reads "Thüringer-Burgen.info", while the site name is "Thüringer-Burgen". A sharper SVG redraw would replace the PNGs without changing any code path.
