import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import LanguageSwitcher from "./LanguageSwitcher";
import StickyHeader from "./StickyHeader";

export default function SiteHeader() {
  const t = useTranslations();

  return (
    <StickyHeader>
      <div className="mx-auto flex h-header max-w-7xl items-center gap-3 px-5 sm:gap-6">
        <Link
          href="/"
          aria-label={t("common.homeLink")}
          className="flex min-h-11 items-center transition-transform duration-300 hover:scale-105"
        >
          <Image
            src="/brand/logo-outline.png"
            alt={t("metadata.siteName")}
            width={300}
            height={121}
            priority
            className="h-14 w-auto"
          />
        </Link>
        <nav aria-label={t("nav.label")} className="ml-auto sm:ml-4">
          <ul className="flex items-center">
            <li>
              <Link
                href="/map"
                className="relative flex h-11 items-center px-3 text-base font-semibold text-primary-800 after:absolute after:inset-x-3 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-pill after:bg-secondary-600 after:transition-transform after:duration-300 hover:after:scale-x-100 focus-visible:after:scale-x-100"
              >
                {t("nav.map")}
              </Link>
            </li>
          </ul>
        </nav>
        <div className="sm:ml-auto">
          <LanguageSwitcher />
        </div>
      </div>
    </StickyHeader>
  );
}
