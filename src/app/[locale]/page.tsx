import { getTranslations, setRequestLocale } from "next-intl/server";
import { FilterForm } from "@/components/filter-form";
import { ListingCard } from "@/components/listing-card";
import { Link } from "@/i18n/navigation";
import { parseFilters } from "@/lib/filters";
import { listPublished } from "@/lib/repository";

export default async function ListingsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const raw = await searchParams;
  setRequestLocale(locale);
  const filters = parseFilters(raw);
  const listings = await listPublished(filters);
  const t = await getTranslations("home");

  return (
    <div className="grid gap-8">
      <header className="max-w-2xl">
        <p className="text-sm font-medium text-primary">{t("kicker")}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance">
          {t("title")}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          {t("lede")}
        </p>
      </header>
      <div className="grid items-start gap-6 lg:grid-cols-[16rem_1fr]">
        <FilterForm filters={filters} />
        <section className="grid gap-4">
          <div className="flex items-center gap-3">
            <p className="text-sm text-muted-foreground">
              {t("count", { count: listings.length })}
            </p>
            <Link href="/" className="ms-auto text-sm text-primary">
              {t("clear")}
            </Link>
          </div>
          {listings.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
              {t("empty")}
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {listings.map((property) => (
                <ListingCard
                  key={property.id}
                  property={property}
                  locale={locale}
                  currency={filters.currency}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
