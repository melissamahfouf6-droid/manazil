"use client";

import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

export function LocaleSwitch() {
  const locale = useLocale();
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const t = useTranslations("nav");
  const href = search ? `${pathname}?${search}` : pathname;
  const next = locale === "ar" ? "en" : "ar";

  return (
    <Link
      href={href}
      locale={next}
      hrefLang={next}
      className="inline-flex h-8 items-center rounded-lg border border-border bg-card px-2.5 text-sm font-medium"
    >
      <span className="sr-only">{t("language")}</span>
      {locale === "ar" ? "English" : "العربية"}
    </Link>
  );
}
