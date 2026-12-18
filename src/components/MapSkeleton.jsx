import { useTranslations } from "next-intl";

// Same size as the map, so the page does not shift when the map code arrives.
export default function MapSkeleton() {
  const t = useTranslations("explorer");

  return (
    <div className="grid h-full w-full place-items-center bg-ground text-sm text-ink-muted">
      <p role="status" className="animate-pulse">{t("mapLoading")}</p>
    </div>
  );
}
