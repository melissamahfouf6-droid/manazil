import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { titleOf, type Property } from "@/lib/domain";
import { formatMoney } from "@/lib/money";
import type { Currency } from "@/lib/domain";

export async function ListingCard({
  property,
  locale,
  currency,
}: {
  property: Property;
  locale: string;
  currency: Currency;
}) {
  const t = await getTranslations();
  const title = titleOf(property, locale);

  return (
    <article className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
      <Link href={`/properties/${property.id}`} className="block">
        <div className="relative aspect-[4/3]">
          <Image
            src={property.image}
            alt={title}
            fill
            sizes="(min-width: 1024px) 33vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="grid gap-2 p-4">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{t(`purpose.${property.purpose}`)}</Badge>
            <span className="text-xs text-muted-foreground">
              {t(`type.${property.type}`)}
            </span>
          </div>
          <h2 className="text-base font-medium leading-snug">{title}</h2>
          <p className="text-sm text-muted-foreground">
            {t(`city.${property.city}`)}
            <span aria-hidden="true"> · </span>
            {t(`governorate.${property.governorate}`)}
          </p>
          <p className="text-sm text-muted-foreground">
            {property.bedrooms === 0
              ? t("listing.noBedrooms")
              : t("listing.bedrooms", { count: property.bedrooms })}
            <span aria-hidden="true"> · </span>
            {t("listing.area", { count: property.areaSqm })}
          </p>
          <p className="text-base font-semibold">
            {formatMoney(property.priceKwd, currency, locale)}
            {property.purpose === "rent" ? (
              <span className="ms-2 text-sm font-normal text-muted-foreground">
                {t("listing.perMonth")}
              </span>
            ) : null}
          </p>
        </div>
      </Link>
    </article>
  );
}
