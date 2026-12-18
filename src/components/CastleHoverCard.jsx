import Image from "next/image";
import { useTranslations } from "next-intl";
import UseIcon from "./UseIcon";

const PHOTO_SIZE = 64;

// The small card that appears over a hovered map marker: photo, name and place.
// The photo is decoration here (the name is right next to it), so its alt is
// empty. Its author and licence are on the castle's own page.
export default function CastleHoverCard({ castle }) {
  const t = useTranslations("uses");
  const { photo, uses } = castle;

  return (
    // The map's tooltip style does not wrap text; the card wraps within its width.
    <div className="flex w-60 gap-3 whitespace-normal">
      {photo ? (
        <div className="relative size-16 shrink-0 overflow-hidden rounded-control bg-primary-700">
          <Image
            src={photo.src}
            alt=""
            fill
            sizes={`${PHOTO_SIZE}px`}
            loading="eager"
            className="object-cover"
          />
        </div>
      ) : null}
      <div className="min-w-0">
        <strong className="line-clamp-2 font-display text-base leading-tight">{castle.name}</strong>
        {castle.location ? <span className="block truncate text-sm text-primary-100">{castle.location}</span> : null}
        {uses.length > 0 ? (
          // What the castle is used for today, as icons; the words are for screen readers.
          <ul className="mt-1.5 flex gap-2 text-secondary-200">
            {uses.map((kind) => (
              <li key={kind}>
                <UseIcon kind={kind} />
                <span className="sr-only">{t(kind)}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
