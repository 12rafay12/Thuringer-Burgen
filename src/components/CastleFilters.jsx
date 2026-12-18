import { useId } from "react";
import { useTranslations } from "next-intl";
import FilterChip from "./FilterChip";
import KindIcon from "./KindIcon";
import UseIcon from "./UseIcon";

const KINDS = [
  { value: "all", labelKey: "kindAll", glyph: null },
  { value: "castle", labelKey: "kindCastle", glyph: "burg" },
  { value: "palace", labelKey: "kindPalace", glyph: "schloss" },
  { value: "fortress", labelKey: "kindFortress", glyph: "festung" },
];

export default function CastleFilters({ filters, onChange, useCounts, shown, total }) {
  const t = useTranslations("explorer");
  const uses = useTranslations("uses");
  const id = useId();

  return (
    <div className="space-y-3 px-5 pb-4">
      <div>
        <label htmlFor={`${id}-search`} className="mb-1 block text-sm font-medium">
          {t("searchLabel")}
        </label>
        <input
          id={`${id}-search`}
          type="search"
          value={filters.query}
          onChange={(event) => onChange({ ...filters, query: event.target.value })}
          placeholder={t("searchPlaceholder")}
          autoComplete="off"
          spellCheck="false"
          className="h-11 w-full rounded-control border border-line bg-surface px-3 transition-colors placeholder:text-ink-muted hover:border-primary-300 focus:border-primary-600"
        />
      </div>

      <fieldset>
        <legend className="sr-only">{t("kindLegend")}</legend>
        <div className="flex flex-wrap gap-2">
          {KINDS.map(({ value, labelKey, glyph }) => (
            <FilterChip
              key={value}
              id={`${id}-kind-${value}`}
              type="radio"
              name={`${id}-kind`}
              value={value}
              checked={filters.kind === value}
              onChange={() => onChange({ ...filters, kind: value })}
            >
              {glyph ? <KindIcon kind={glyph} /> : null}
              {t(labelKey)}
            </FilterChip>
          ))}

          <FilterChip
            id={`${id}-ruins`}
            type="checkbox"
            checked={filters.ruinsOnly}
            onChange={(event) => onChange({ ...filters, ruinsOnly: event.target.checked })}
          >
            <KindIcon kind="burg" ruin />
            {t("ruinsOnly")}
          </FilterChip>
        </div>
      </fieldset>

      {useCounts.length > 0 ? (
        // Native disclosure, open on arrival; the visitor can fold it away.
        <details open className="group">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-control text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus [&::-webkit-details-marker]:hidden">
            <span className="transition-transform duration-200 group-open:rotate-90" aria-hidden="true">
              ›
            </span>
            {t("useLegend")}
            {filters.uses.length > 0 ? (
              <span className="rounded-pill bg-primary-600 px-2 py-0.5 text-xs text-surface">
                {t("useSelected", { count: filters.uses.length })}
              </span>
            ) : null}
          </summary>
          <fieldset className="mt-2">
            <legend className="sr-only">{t("useLegend")}</legend>
            <p className="mb-2 text-sm text-ink-muted">{t("useHint")}</p>
            <div className="flex flex-wrap gap-2">
              {useCounts.map(({ kind, count }) => (
                <FilterChip
                  key={kind}
                  id={`${id}-use-${kind}`}
                  type="checkbox"
                  checked={filters.uses.includes(kind)}
                  onChange={(event) =>
                    onChange({
                      ...filters,
                      uses: event.target.checked
                        ? [...filters.uses, kind]
                        : filters.uses.filter((use) => use !== kind),
                    })
                  }
                >
                  <UseIcon kind={kind} />
                  {uses(kind)}
                  <span className="font-normal opacity-80">({count})</span>
                </FilterChip>
              ))}
            </div>
          </fieldset>
        </details>
      ) : null}

      <p aria-live="polite" className="text-sm text-ink-muted">
        {t("resultCount", { count: shown, total })}
      </p>
    </div>
  );
}
