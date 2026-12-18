import { useTranslations } from "next-intl";

export default function SiteFooter() {
  const t = useTranslations("footer");

  return (
    <footer className="on-dark bg-primary-900 text-sm text-primary-200">
      <p className="mx-auto max-w-7xl px-5 py-8">
        {t.rich("sources", {
          osm: (chunks) => (
            <a
              href="https://www.openstreetmap.org/copyright"
              className="text-surface underline underline-offset-2 hover:text-secondary-200"
            >
              {chunks}
            </a>
          ),
        })}
      </p>
    </footer>
  );
}
