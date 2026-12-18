import { Barlow, Barlow_Semi_Condensed } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import JsonLd from "@/components/JsonLd";
import MotionProvider from "@/components/MotionProvider";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { routing } from "@/i18n/routing";
import { getValidLocale } from "@/lib/locale";
import { siteUrl } from "@/lib/site";
import "../globals.css";

// Body and interface text.
const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-barlow",
});

// Headings and castle names. Semi-condensed so long German names fit one line;
// its proportions come from the DIN lettering on German road and brown tourist signs.
const barlowCondensed = Barlow_Semi_Condensed({
  subsets: ["latin"],
  weight: ["600"],
  display: "swap",
  variable: "--font-barlow-condensed",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }) {
  const locale = await getValidLocale(params);
  const siteName = (await getTranslations({ locale, namespace: "metadata" }))("siteName");

  return {
    metadataBase: new URL(siteUrl),
    title: { default: siteName, template: `%s | ${siteName}` },
  };
}

// This is the root layout: `[locale]` is the top-level route segment, so
// `<html lang>` always matches the language of the page being served.
export default async function RootLayout({ children, params }) {
  const locale = await getValidLocale(params);
  const t = await getTranslations({ locale });
  const siteName = t("metadata.siteName");

  return (
    <html
      lang={locale}
      data-scroll-behavior="smooth"
      className={`scroll-smooth ${barlow.variable} ${barlowCondensed.variable}`}
    >
      <body className="flex min-h-dvh flex-col bg-ground font-sans text-ink antialiased">
        <a
          href="#main"
          className="sr-only rounded-control bg-ink px-4 py-3 text-surface focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[1000]"
        >
          {t("common.skipToContent")}
        </a>
        {/* Scroll reveals start hidden; without scripts they must stay visible. */}
        <noscript>
          <style>{"[data-reveal]{opacity:1!important;transform:none!important}"}</style>
        </noscript>
        <NextIntlClientProvider>
          <MotionProvider>
            <SiteHeader />
            <div className="flex-1">{children}</div>
            <SiteFooter />
          </MotionProvider>
        </NextIntlClientProvider>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                "@id": `${siteUrl}/#website`,
                name: siteName,
                url: `${siteUrl}/${locale}`,
                inLanguage: locale,
              },
              {
                "@type": "Organization",
                "@id": `${siteUrl}/#organization`,
                name: siteName,
                url: siteUrl,
                logo: `${siteUrl}/brand/logo.png`,
              },
            ],
          }}
        />
      </body>
    </html>
  );
}
