import { notFound } from "next/navigation";

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";
import { InquiryForm } from "@/components/inquiry-form";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import { descriptionOf, titleOf } from "@/lib/domain";
import { formatMoney } from "@/lib/money";
import { parseFilters } from "@/lib/filters";
import { agentName, getProperty, getViewer } from "@/lib/repository";

export default async function PropertyPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale, id } = await params;
  const query = await searchParams;
  setRequestLocale(locale);
  const viewer = await getViewer();
  const property = await getProperty(id, viewer);
  if (!property) notFound();

  const t = await getTranslations();
  const currency = parseFilters(query).currency;
  const title = titleOf(property, locale);
  const sent = first(query.sent) === "1";
  const error = first(query.error);

  return (
    <article className="grid gap-8">
      <Link href="/" className="text-sm text-primary">
        {t("listing.back")}
      </Link>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid gap-4">
          <div className="relative aspect-[16/10] overflow-hidden rounded-xl">
            <Image
              src={property.image}
              alt={title}
              fill
              priority
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{t(`purpose.${property.purpose}`)}</Badge>
            <Badge variant="outline">{t(`type.${property.type}`)}</Badge>
            {property.publication === "draft" ? (
              <Badge variant="secondary">{t("publication.draft")}</Badge>
            ) : null}
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm text-muted-foreground">
            {t(`city.${property.city}`)}
            <span aria-hidden="true"> · </span>
            {t(`governorate.${property.governorate}`)}
          </p>
          <p className="text-2xl font-semibold">
            {formatMoney(property.priceKwd, currency, locale)}
            {property.purpose === "rent" ? (
              <span className="ms-2 text-base font-normal text-muted-foreground">
                {t("listing.perMonth")}
              </span>
            ) : null}
          </p>
          <p className="text-sm text-muted-foreground">
            {property.bedrooms === 0
              ? t("listing.noBedrooms")
              : t("listing.bedrooms", { count: property.bedrooms })}
            <span aria-hidden="true"> · </span>
            {t("listing.baths", { count: property.baths })}
            <span aria-hidden="true"> · </span>
            {t("listing.area", { count: property.areaSqm })}
          </p>
          <p className="max-w-2xl text-base leading-relaxed">
            {descriptionOf(property, locale)}
          </p>
          <p className="text-sm text-muted-foreground">
            {t("listing.agent", { name: agentName(property.agentId) })}
          </p>
          {property.publication === "draft" ? (
            <p className="rounded-lg bg-muted px-3 py-2 text-sm">{t("listing.draft")}</p>
          ) : null}
        </div>
        <div className="grid gap-3">
          {sent ? (
            <p className="rounded-lg bg-primary/10 px-3 py-2 text-sm text-primary" role="status">
              {t("inquiry.sent")}
            </p>
          ) : null}
          {property.publication === "published" ? (
            <InquiryForm locale={locale} propertyId={property.id} error={error} />
          ) : null}
        </div>
      </div>
    </article>
  );
}
