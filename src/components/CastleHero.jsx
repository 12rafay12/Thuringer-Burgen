import Image from "next/image";
import Breadcrumbs from "./Breadcrumbs";
import CastleUses from "./CastleUses";
import KindIcon from "./KindIcon";
import PhotoCredit from "./PhotoCredit";
import RidgeDivider, { ridgeClearance } from "./RidgeDivider";

// The top of a castle page: its photo with the name on it. A castle without a
// usable photo gets the green skyline of the logo instead, so the page never
// looks empty.
export default function CastleHero({ castle, crumbs }) {
  const { hero } = castle;
  // The skyline with its castles needs the full ridge height; over a photo, a low ridge is enough.
  const bottomSpace = hero ? "pb-24 sm:pb-32 lg:pb-40" : ridgeClearance;

  return (
    <header className="on-dark relative isolate flex min-h-112 flex-col overflow-hidden bg-primary-800 text-surface lg:min-h-144">
      {hero ? (
        <>
          <Image
            src={hero.src}
            alt={hero.alt}
            fill
            priority
            sizes="100vw"
            className="-z-20 animate-slow-zoom object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-linear-to-t from-primary-900 via-primary-900/50 to-primary-900/20"
          />
        </>
      ) : null}

      <div className={`mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between gap-16 px-5 pt-6 ${bottomSpace}`}>
        <Breadcrumbs items={crumbs} />
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div className="min-w-0">
            <h1 className="animate-fade-up font-display text-5xl leading-[0.95] font-semibold tracking-tight text-balance sm:text-7xl lg:text-8xl">
              {castle.name}
            </h1>
            <p className="animate-fade-up animation-delay-150 mt-4 flex items-center gap-2 text-lg text-primary-100">
              <KindIcon kind={castle.type} ruin={castle.condition === "ruin"} />
              {castle.description}
            </p>
            {castle.uses.length > 0 ? (
              <CastleUses
                uses={castle.uses}
                layout="chips"
                className="animate-fade-up animation-delay-300 mt-4"
              />
            ) : null}
          </div>
          {hero ? (
            <p className="text-xs text-primary-100">
              <PhotoCredit credit={hero.credit} linkClassName="hover:text-secondary-200" />
            </p>
          ) : null}
        </div>
      </div>

      <RidgeDivider compact={Boolean(hero)} castles={!hero} back="fill-primary-700" front="fill-ground" />
    </header>
  );
}
