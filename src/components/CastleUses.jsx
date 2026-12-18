import { useTranslations } from "next-intl";
import UseIcon from "./UseIcon";

const LAYOUTS = {
  // Pills over the photo at the top of a castle page.
  chips: {
    list: "flex flex-wrap gap-2",
    item: "flex items-center gap-2 rounded-pill bg-primary-900/60 px-3 py-1 text-sm text-surface backdrop-blur-sm",
  },
  // A plain stack in the facts panel.
  stack: { list: "space-y-1", item: "flex items-center gap-2" },
};

// What a castle is used for today: an icon and a word for each use.
export default function CastleUses({ uses, layout = "stack", className = "" }) {
  const t = useTranslations("uses");
  const { list, item } = LAYOUTS[layout];

  return (
    <ul className={`${list} ${className}`}>
      {uses.map((kind) => (
        <li key={kind} className={item}>
          <UseIcon kind={kind} />
          {t(kind)}
        </li>
      ))}
    </ul>
  );
}
