import { useTranslations } from "next-intl";

// "Photo: author, licence", with both linked. Commons licences require the
// author to be shown beside every photo. The links sit above a stretched card
// link (`z-10`), so they stay clickable inside a clickable card.
export default function PhotoCredit({ credit, linkClassName = "" }) {
  const t = useTranslations("common");
  const { author, authorUrl, license, licenseUrl, sourceUrl } = credit;
  const linkClass = `relative z-10 underline underline-offset-2 ${linkClassName}`;

  return t.rich("photoCredit", {
    author,
    license,
    a: (chunks) => (
      <a href={authorUrl ?? sourceUrl} className={linkClass}>
        {chunks}
      </a>
    ),
    l: (chunks) => (
      <a href={licenseUrl} className={linkClass}>
        {chunks}
      </a>
    ),
  });
}
