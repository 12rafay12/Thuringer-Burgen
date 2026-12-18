import { useFormatter, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Reveal from "./Reveal";

// The closest other castles, as links. Helps visitors keep exploring, and gives
// every castle page links to its neighbours.
export default function NearbyCastles({ castles }) {
  const t = useTranslations("castle");
  const format = useFormatter();

  if (castles.length === 0) return null;

  return (
    <section aria-labelledby="nearby-title" className="on-dark bg-primary-800 text-surface">
      <div className="mx-auto max-w-7xl px-5 pt-10 pb-16">
        <Reveal
          as="h2"
          id="nearby-title"
          className="font-display text-4xl leading-none font-semibold tracking-tight"
        >
          {t("nearby")}
        </Reveal>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {castles.map((castle, position) => (
            <Reveal as="li" key={castle.slug} delay={position * 0.08}>
              <Link
                href={{ pathname: "/castles/[slug]", params: { slug: castle.slug } }}
                className="group flex h-full flex-col rounded-panel border border-primary-600 bg-primary-700/40 p-5 transition duration-300 hover:border-secondary-300 hover:bg-primary-700 motion-safe:hover:-translate-y-1"
              >
                <span className="font-display text-2xl leading-tight font-semibold">{castle.name}</span>
                {castle.location ? <span className="mt-1 text-primary-200">{castle.location}</span> : null}
                <span className="mt-auto pt-4 text-sm text-secondary-200">
                  {t("nearbyDistance", {
                    km: format.number(Math.max(1, castle.distanceKm), { maximumFractionDigits: 0 }),
                  })}
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
