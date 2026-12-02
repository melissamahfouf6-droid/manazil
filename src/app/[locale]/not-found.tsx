import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function Missing() {
  const t = await getTranslations();
  return (
    <div className="grid max-w-lg gap-3">
      <h1 className="text-2xl font-semibold">{t("states.missing")}</h1>
      <Link href="/" className="text-sm text-primary">
        {t("listing.back")}
      </Link>
    </div>
  );
}
