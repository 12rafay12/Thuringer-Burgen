"use client";

import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import FlagDe from "./FlagDe";
import FlagGb from "./FlagGb";

const FLAGS = { de: FlagDe, en: FlagGb };

// Two real links to the same page in the other language, so both language
// versions stay crawlable and the switch works without JavaScript.
export default function LanguageSwitcher() {
  const t = useTranslations("language");
  const activeLocale = useLocale();
  const pathname = usePathname();
  const params = useParams();

  return (
    <nav aria-label={t("label")}>
      <ul className="flex items-center gap-1">
        {routing.locales.map((locale) => {
          const Flag = FLAGS[locale];
          const isActive = locale === activeLocale;

          return (
            <li key={locale}>
              <Link
                href={{ pathname, params }}
                locale={locale}
                hrefLang={locale}
                lang={locale}
                aria-current={isActive ? "true" : undefined}
                className={`flex h-11 items-center gap-2 rounded-control border px-2 text-sm sm:px-3 font-medium transition-colors ${
                  isActive
                    ? "border-primary-600 bg-primary-600 text-surface"
                    : "border-transparent text-ink-muted hover:bg-primary-100 hover:text-primary-800"
                }`}
              >
                <Flag className="h-4 w-6 shrink-0 rounded-xs ring-1 ring-ink/20" />
                <span aria-hidden="true" className="hidden sm:inline">
                  {locale.toUpperCase()}
                </span>
                <span className="sr-only">{t(locale)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
