import { getTranslations } from "next-intl/server";
import LinkButton from "@/components/LinkButton";

export default async function NotFound() {
  const t = await getTranslations("notFound");

  return (
    <main id="main" className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="font-display text-4xl leading-none font-semibold tracking-tight">
        {t("title")}
      </h1>
      <p className="mt-3 text-ink-muted">{t("text")}</p>
      <LinkButton href="/map" variant="solid" className="mt-6">
        {t("home")}
      </LinkButton>
    </main>
  );
}
