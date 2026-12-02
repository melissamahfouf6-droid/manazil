import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { DocumentLocale } from "@/components/document-locale";
import { SiteHeader } from "@/components/site-header";
import { routing } from "@/i18n/routing";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <DocumentLocale />
      <div
        lang={locale}
        dir={locale === "ar" ? "rtl" : "ltr"}
        className="flex min-h-full flex-col"
      >
        <SiteHeader locale={locale} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t border-border px-4 py-6 text-center text-sm text-muted-foreground">
          {locale === "ar"
            ? "أسعار العرض تقريبية: 1 د.ك = 3.26 دولار، 3.00 يورو، 112 ليرة. السعر المخزّن لا يُعاد كتابته."
            : "Display rates are illustrative: 1 KWD = 3.26 USD, 3.00 EUR, 112 TRY. The stored price is never rewritten."}
        </footer>
      </div>
    </NextIntlClientProvider>
  );
}
