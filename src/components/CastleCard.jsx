import Image from "next/image";
import { Link } from "@/i18n/navigation";
import PhotoCredit from "./PhotoCredit";

// A castle with its photo. The name is the link; the card is made clickable by
// stretching that link over the whole card. The photo credit sits outside the
// link, above it, because Commons licences require the author to be shown.
export default function CastleCard({ castle, featured = false, priority = false }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-panel bg-surface text-ink transition duration-300 hover:shadow-lift motion-safe:hover:-translate-y-1.5">
      <div
        className={`relative overflow-hidden bg-primary-100 ${featured ? "aspect-[4/3] lg:aspect-auto lg:min-h-0 lg:flex-1" : "aspect-[3/2]"}`}
      >
        <Image
          src={castle.image.src}
          alt=""
          fill
          priority={priority}
          sizes={
            featured
              ? "(min-width: 1024px) 760px, (min-width: 640px) 90vw, 100vw"
              : "(min-width: 1024px) 380px, (min-width: 640px) 45vw, 100vw"
          }
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      </div>
      <div className="flex items-start gap-4 p-5">
        <div className="min-w-0 flex-1">
          <h3
            className={`font-display leading-tight font-semibold text-primary-800 ${featured ? "text-3xl" : "text-2xl"}`}
          >
            <Link
              href={{ pathname: "/castles/[slug]", params: { slug: castle.slug } }}
              className="after:absolute after:inset-0 after:content-['']"
            >
              {castle.name}
            </Link>
          </h3>
          {castle.location ? <p className="mt-1 text-ink-muted">{castle.location}</p> : null}
          <p className="mt-3 text-xs text-ink-muted">
            <PhotoCredit credit={castle.image.credit} linkClassName="decoration-line hover:text-ink" />
          </p>
        </div>
        {/* An arrow that fills with the logo gold when the card is hovered. */}
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-pill border border-line text-primary-700 transition duration-300 group-hover:border-secondary-600 group-hover:bg-secondary-600 group-hover:text-surface motion-safe:group-hover:translate-x-1"
        >
          <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 10h12M11 5l5 5-5 5" />
          </svg>
        </span>
      </div>
    </article>
  );
}
