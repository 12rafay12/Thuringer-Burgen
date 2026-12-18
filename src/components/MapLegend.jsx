import { useTranslations } from "next-intl";
import KindIcon from "./KindIcon";

// What the map markers mean: Burg (red), Schloss (blue), Festung (gold),
// tower = ruin (plum).
export default function MapLegend() {
  const t = useTranslations("kinds");

  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-muted">
      <li className="flex items-center gap-2">
        <KindIcon kind="burg" colored />
        {t("burg")}
      </li>
      <li className="flex items-center gap-2">
        <KindIcon kind="schloss" colored />
        {t("schloss")}
      </li>
      <li className="flex items-center gap-2">
        <KindIcon kind="festung" colored />
        {t("festung")}
      </li>
      <li className="flex items-center gap-2">
        <KindIcon kind="burg" ruin colored />
        {t("ruin")}
      </li>
    </ul>
  );
}
