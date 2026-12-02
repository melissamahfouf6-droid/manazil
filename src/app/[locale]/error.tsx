"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export default function ListingError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("states");
  return (
    <div className="grid max-w-lg gap-3">
      <p className="text-base">{t("error")}</p>
      <Button type="button" variant="outline" onClick={() => reset()}>
        {t("retry")}
      </Button>
    </div>
  );
}
