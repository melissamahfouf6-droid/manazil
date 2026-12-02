"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  ALL_CITIES,
  CITIES,
  CURRENCIES,
  GOVERNORATES,
  PROPERTY_TYPES,
  PURPOSES,
  isGovernorate,
  type City,
} from "@/lib/domain";
import { activeFilterCount, type ListingFilters } from "@/lib/filters";
import { usePathname, useRouter } from "@/i18n/navigation";

const fieldClass =
  "h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function FilterForm({ filters }: { filters: ListingFilters }) {
  const count = activeFilterCount(filters);
  const locale = useLocale();

  return (
    <>
      <div className="hidden lg:block">
        <Fields filters={filters} />
      </div>
      <div className="lg:hidden">
        <Sheet>
          <SheetTrigger
            render={<Button variant="outline" className="w-full" />}
          >
            <SlidersHorizontal data-icon="inline-start" />
            <FilterLabel count={count} />
          </SheetTrigger>
          <SheetContent
            side={locale === "ar" ? "right" : "left"}
            className="w-full overflow-y-auto sm:max-w-sm"
          >
            <SheetHeader>
              <SheetTitle>
                <FilterLabel count={count} />
              </SheetTitle>
            </SheetHeader>
            <Fields filters={filters} />
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}

function FilterLabel({ count }: { count: number }) {
  const t = useTranslations("home");
  return (
    <span>
      {t("filters")}
      {count > 0 ? ` (${count})` : ""}
    </span>
  );
}

function Fields({ filters }: { filters: ListingFilters }) {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [governorate, setGovernorate] = useState(filters.governorate ?? "");
  const cities: readonly City[] =
    governorate && isGovernorate(governorate) ? CITIES[governorate] : ALL_CITIES;
  const action = `/${locale}${pathname === "/" ? "" : pathname}`;

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(event.currentTarget).entries()) {
      if (typeof value === "string" && value !== "") params.set(key, value);
    }
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  return (
    <form action={action} method="get" className="grid gap-3" onSubmit={onSubmit}>
      <SelectField
        label={t("filters.governorate")}
        name="governorate"
        value={governorate}
        onChange={setGovernorate}
      >
        <option value="">{t("filters.any")}</option>
        {GOVERNORATES.map((item) => (
          <option key={item} value={item}>
            {t(`governorate.${item}`)}
          </option>
        ))}
      </SelectField>
      <SelectField
        key={governorate || "all"}
        label={t("filters.city")}
        name="city"
        defaultValue={cities.includes((filters.city ?? "") as City) ? filters.city : ""}
      >
        <option value="">{t("filters.any")}</option>
        {cities.map((item) => (
          <option key={item} value={item}>
            {t(`city.${item}`)}
          </option>
        ))}
      </SelectField>
      <SelectField label={t("filters.type")} name="type" defaultValue={filters.type ?? ""}>
        <option value="">{t("filters.any")}</option>
        {PROPERTY_TYPES.map((item) => (
          <option key={item} value={item}>
            {t(`type.${item}`)}
          </option>
        ))}
      </SelectField>
      <SelectField
        label={t("filters.purpose")}
        name="purpose"
        defaultValue={filters.purpose ?? ""}
      >
        <option value="">{t("filters.any")}</option>
        {PURPOSES.map((item) => (
          <option key={item} value={item}>
            {t(`purpose.${item}`)}
          </option>
        ))}
      </SelectField>
      <SelectField
        label={t("filters.beds")}
        name="beds"
        defaultValue={filters.beds === undefined ? "" : String(filters.beds)}
      >
        <option value="">{t("filters.any")}</option>
        {(["0", "1", "2", "3", "4", "5"] as const).map((item) => (
          <option key={item} value={item}>
            {t(`beds.${item}`)}
          </option>
        ))}
      </SelectField>
      <SelectField
        label={t("filters.currency")}
        name="currency"
        defaultValue={filters.currency}
      >
        {CURRENCIES.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </SelectField>
      <div className="grid grid-cols-2 gap-2">
        <NumberField
          label={t("filters.min")}
          name="min"
          defaultValue={filters.min}
        />
        <NumberField
          label={t("filters.max")}
          name="max"
          defaultValue={filters.max}
        />
      </div>
      <Button type="submit">{t("home.apply")}</Button>
    </form>
  );
}

function SelectField({
  label,
  name,
  children,
  defaultValue,
  value,
  onChange,
}: {
  label: string;
  name: string;
  children: ReactNode;
  defaultValue?: string;
  value?: string;
  onChange?: (value: string) => void;
}) {
  const id = `filter-${name}`;
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <select
        id={id}
        name={name}
        className={fieldClass}
        defaultValue={value === undefined ? defaultValue : undefined}
        value={value}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
      >
        {children}
      </select>
    </div>
  );
}

function NumberField({
  label,
  name,
  defaultValue,
}: {
  label: string;
  name: string;
  defaultValue?: number;
}) {
  const id = `filter-${name}`;
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name={name}
        inputMode="decimal"
        defaultValue={defaultValue ?? ""}
      />
    </div>
  );
}
