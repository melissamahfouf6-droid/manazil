import { getTranslations } from "next-intl/server";

export default async function Loading() {
  const t = await getTranslations("states");
  return (
    <div className="grid gap-4" aria-busy="true" aria-live="polite">
      <p className="text-sm text-muted-foreground">{t("loading")}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      </div>
    </div>
  );
}
