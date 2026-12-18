import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

// "Start / Karte / Wartburg". Every item except the last one is a link; the
// last one is the page you are on.
export default function Breadcrumbs({ items, className = "" }) {
  const t = useTranslations("common");

  return (
    <nav aria-label={t("breadcrumbLabel")} className={className}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        {items.map((item, position) => (
          <li key={item.label} className="flex items-center gap-2">
            {position > 0 ? <span aria-hidden="true">/</span> : null}
            {item.href ? (
              <Link href={item.href} className="underline-offset-4 hover:underline">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-semibold">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
