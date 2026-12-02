"use client";

import { useLocale } from "next-intl";
import { useLayoutEffect } from "react";

/**
 * The root html element gets lang and dir on the first response. A client
 * navigation between /en and /ar does not re-render that shell, so this
 * keeps the document direction in sync before the next paint.
 */
export function DocumentLocale() {
  const locale = useLocale();
  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale]);
  return null;
}
