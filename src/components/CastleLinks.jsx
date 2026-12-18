import { useTranslations } from "next-intl";
import AsidePanel from "./AsidePanel";

// Links to the sources and to the castle's own website. Only the links the
// dataset has are shown; no links at all means no panel.
export default function CastleLinks({ links }) {
  const t = useTranslations("castle");

  const entries = [
    [t("linkWebsite"), links.website],
    [t("linkWikipedia"), links.wikipedia],
    [t("linkWikidata"), links.wikidata],
    [t("linkOsm"), links.osm],
    [t("linkCommons"), links.commons],
  ].filter(([, url]) => url);

  if (entries.length === 0) return null;

  return (
    <AsidePanel title={t("links")} delay={0.2}>
      <ul className="-my-1">
        {entries.map(([label, url]) => (
          <li key={url}>
            <a
              href={url}
              className="group flex min-h-11 items-center justify-between gap-3 font-medium text-primary-700 hover:text-primary-800"
            >
              <span className="underline decoration-line underline-offset-4 group-hover:decoration-primary-600">
                {label}
              </span>
              <svg
                viewBox="0 0 20 20"
                aria-hidden="true"
                className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 14L14 6M7 6h7v7" />
              </svg>
            </a>
          </li>
        ))}
      </ul>
    </AsidePanel>
  );
}
