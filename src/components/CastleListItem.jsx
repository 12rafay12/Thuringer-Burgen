import { memo } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { describeKind } from "@/lib/castle-kind";
import KindIcon from "./KindIcon";
import UseIcon from "./UseIcon";

function CastleListItem({ castle, onHover }) {
  const t = useTranslations("kinds");
  const uses = useTranslations("uses");

  return (
    <li
      // Rows far off screen skip layout and paint, which keeps a long list cheap.
      className="[contain-intrinsic-size:auto_3.5rem] [content-visibility:auto]"
    >
      <Link
        href={{ pathname: "/castles/[slug]", params: { slug: castle.slug } }}
        onPointerEnter={() => onHover(castle.slug)}
        onPointerLeave={() => onHover(null)}
        onFocus={() => onHover(castle.slug)}
        onBlur={() => onHover(null)}
        className="flex min-h-14 items-center gap-3 border-b border-l-4 border-b-line border-l-transparent px-5 py-2 transition duration-200 hover:border-l-secondary-600 hover:bg-surface motion-safe:hover:pl-6"
      >
        <KindIcon kind={castle.type} ruin={castle.condition === "ruin"} colored />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-lg leading-tight font-semibold">
            {castle.name}
          </span>
          <span className="block truncate text-sm text-ink-muted">
            {castle.location}
            <span className="sr-only">
              {castle.location ? ", " : ""}
              {describeKind(t, castle)}
              {castle.uses.map((kind) => `, ${uses(kind)}`).join("")}
            </span>
          </span>
        </span>
        {castle.uses.length > 0 ? (
          // The words are in the hidden text above; the icons are for the eye.
          <span aria-hidden="true" className="flex shrink-0 gap-1.5 text-ink-muted">
            {castle.uses.map((kind) => (
              <UseIcon key={kind} kind={kind} />
            ))}
          </span>
        ) : null}
      </Link>
    </li>
  );
}

export default memo(CastleListItem);
