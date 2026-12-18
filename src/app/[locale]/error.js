"use client";

import { useTranslations } from "next-intl";
import { buttonClasses } from "@/components/buttonStyles";

export default function Error({ reset }) {
  const t = useTranslations("error");

  return (
    <main id="main" className="mx-auto max-w-2xl px-5 py-16">
      <h1 className="font-display text-4xl leading-none font-semibold tracking-tight">
        {t("title")}
      </h1>
      <p className="mt-3 text-ink-muted">{t("text")}</p>
      <button
        type="button"
        onClick={reset}
        className={`${buttonClasses("solid")} mt-6`}
      >
        {t("retry")}
      </button>
    </main>
  );
}
