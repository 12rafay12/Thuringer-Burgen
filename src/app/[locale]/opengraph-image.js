import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";
import { getValidLocale } from "@/lib/locale";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Share image for the home page: the site name and the page title in the
// project colours, one image per language.
export default async function Image({ params }) {
  const locale = await getValidLocale(params);
  const t = await getTranslations({ locale });
  const siteName = t("metadata.siteName");
  const title = t("home.title");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          // Raw hex on purpose: image rendering cannot read CSS variables. These match
          // --color-primary-800 and --color-secondary-300 in src/app/theme.css.
          background: "#163d17",
          color: "#ffffff",
          padding: 72,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 40 }}>
          <div style={{ width: 28, height: 28, borderRadius: 14, background: "#d4bc5c" }} />
          {siteName}
        </div>
        <div style={{ fontSize: 96, fontWeight: 700, lineHeight: 1.05, maxWidth: 960 }}>
          {title}
        </div>
      </div>
    ),
    size,
  );
}
