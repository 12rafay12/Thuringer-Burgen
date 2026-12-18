import Image from "next/image";
import { useTranslations } from "next-intl";
import PhotoCredit from "./PhotoCredit";
import Reveal from "./Reveal";

// The castle's other photos, in two columns that keep each photo's own shape.
// Every photo shows its author and licence, as the Commons licences require.
export default function CastleGallery({ images }) {
  const t = useTranslations("castle");

  if (images.length === 0) return null;

  return (
    <section aria-labelledby="gallery-title" className="mt-14">
      <Reveal
        as="h2"
        id="gallery-title"
        className="font-display text-4xl leading-none font-semibold tracking-tight text-primary-800"
      >
        {t("gallery")}
      </Reveal>
      <ul className="mt-6 columns-1 gap-4 sm:columns-2">
        {images.map((image, position) => (
          <Reveal as="li" key={image.src} delay={(position % 2) * 0.1} className="mb-4 break-inside-avoid">
            <figure className="overflow-hidden rounded-panel border border-line bg-surface">
              <div className="group overflow-hidden">
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 100vw"
                  className="h-auto w-full transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>
              <figcaption className="p-3 text-xs text-ink-muted">
                <PhotoCredit credit={image.credit} linkClassName="decoration-line hover:text-ink" />
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
