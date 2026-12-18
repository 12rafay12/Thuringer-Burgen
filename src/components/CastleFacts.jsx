import { useFormatter, useTranslations } from "next-intl";
import { describeKind } from "@/lib/castle-kind";
import AsidePanel from "./AsidePanel";
import CastleUses from "./CastleUses";

const COORDINATE_DIGITS = { minimumFractionDigits: 4, maximumFractionDigits: 4 };

// The key facts of a castle. A row only appears when the dataset has the fact.
export default function CastleFacts({ castle }) {
  const t = useTranslations("castle");
  const kinds = useTranslations("kinds");
  const format = useFormatter();

  const rows = [
    [t("factKind"), describeKind(kinds, castle)],
    castle.uses.length > 0 && [t("factUses"), <CastleUses key="uses" uses={castle.uses} />],
    castle.location && [t("factPlace"), castle.location],
    castle.inceptionYear && [
      t("factOrigin"),
      format.number(castle.inceptionYear, { useGrouping: false }),
    ],
    castle.heritage.length > 0 && [t("factHeritage"), castle.heritage.join(", ")],
    [
      t("factCoordinates"),
      t("coordinates", {
        lat: format.number(castle.lat, COORDINATE_DIGITS),
        lng: format.number(castle.lng, COORDINATE_DIGITS),
      }),
    ],
  ].filter(Boolean);

  return (
    <AsidePanel title={t("facts")}>
      <dl className="divide-y divide-line">
        {rows.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3 py-3 first:pt-0 last:pb-0">
            <dt className="text-ink-muted">{label}</dt>
            <dd className="font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </AsidePanel>
  );
}
