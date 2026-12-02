import { getTranslations, setRequestLocale } from "next-intl/server";
import { saveLeadStatus, savePublication } from "@/app/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { LEAD_STATUSES, titleOf } from "@/lib/domain";
import { dashboardFor, getViewer } from "@/lib/repository";

export default async function DashboardPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations();
  const viewer = await getViewer();

  if (!viewer) {
    return (
      <div className="grid max-w-lg gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">{t("dashboard.title")}</h1>
        <p className="text-muted-foreground">{t("dashboard.locked")}</p>
        <Link href="/login" className="text-sm text-primary">
          {t("nav.signIn")}
        </Link>
      </div>
    );
  }

  const desk = await dashboardFor(viewer);
  const error = Array.isArray(query.error) ? query.error[0] : query.error;
  const saved = (Array.isArray(query.saved) ? query.saved[0] : query.saved) === "status";
  const denied = error === "forbidden";

  return (
    <div className="grid gap-8">
      <header className="grid gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">{t("dashboard.title")}</h1>
        <p className="text-sm text-muted-foreground">
          {t("dashboard.signedIn", { name: viewer.name })}
        </p>
        <p className="max-w-2xl text-sm text-muted-foreground">
          {viewer.role === "admin" ? t("dashboard.adminNote") : t("dashboard.agentNote")}
        </p>
        {denied ? (
          <p className="text-sm text-destructive" role="alert">
            {t("dashboard.forbidden")}
          </p>
        ) : null}
        {saved ? (
          <p className="text-sm text-primary" role="status">
            {t("dashboard.saved")}
          </p>
        ) : null}
      </header>

      <section className="grid gap-3">
        <h2 className="text-lg font-medium">{t("dashboard.listings")}</h2>
        {desk.properties.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("dashboard.emptyListings")}</p>
        ) : (
          <ul className="grid gap-2">
            {desk.properties.map((property) => (
              <li
                key={property.id}
                className="flex flex-wrap items-center gap-3 rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10"
              >
                <Link href={`/properties/${property.id}`} className="font-medium">
                  {titleOf(property, locale)}
                </Link>
                <Badge variant="outline">{t(`publication.${property.publication}`)}</Badge>
                <form action={savePublication.bind(null, locale)} className="ms-auto">
                  <input type="hidden" name="id" value={property.id} />
                  <input
                    type="hidden"
                    name="publication"
                    value={property.publication === "published" ? "draft" : "published"}
                  />
                  <Button type="submit" variant="outline" size="sm">
                    {property.publication === "published"
                      ? t("publication.unpublish")
                      : t("publication.publish")}
                  </Button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="grid gap-3">
        <h2 className="text-lg font-medium">{t("dashboard.leads")}</h2>
        {desk.leads.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("dashboard.emptyLeads")}</p>
        ) : (
          <div className="overflow-x-auto rounded-xl ring-1 ring-foreground/10">
            <table className="w-full min-w-[40rem] border-collapse text-sm">
              <thead className="bg-muted text-start">
                <tr>
                  <th className="px-3 py-2 text-start font-medium">{t("dashboard.from")}</th>
                  <th className="px-3 py-2 text-start font-medium">{t("dashboard.property")}</th>
                  <th className="px-3 py-2 text-start font-medium">{t("dashboard.received")}</th>
                  <th className="px-3 py-2 text-start font-medium">{t("status.save")}</th>
                </tr>
              </thead>
              <tbody>
                {desk.leads.map((lead) => {
                  const property = desk.properties.find((item) => item.id === lead.propertyId);
                  return (
                    <tr key={lead.id} className="border-t border-border align-top">
                      <td className="px-3 py-3">
                        <p className="font-medium">{lead.name}</p>
                        <p className="text-muted-foreground">{lead.email}</p>
                        <p className="mt-2 max-w-xs">{lead.message}</p>
                      </td>
                      <td className="px-3 py-3">
                        {property ? (
                          <Link href={`/properties/${property.id}`} className="text-primary">
                            {titleOf(property, locale)}
                          </Link>
                        ) : (
                          lead.propertyId
                        )}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        {new Intl.DateTimeFormat(locale === "ar" ? "ar-KW" : "en-GB", {
                          dateStyle: "medium",
                          timeStyle: "short",
                          timeZone: "Asia/Kuwait",
                        }).format(new Date(lead.createdAt))}
                      </td>
                      <td className="px-3 py-3">
                        <form action={saveLeadStatus.bind(null, locale)} className="flex gap-2">
                          <input type="hidden" name="id" value={lead.id} />
                          <select
                            name="status"
                            defaultValue={lead.status}
                            aria-label={t("status.save")}
                            className="h-8 rounded-lg border border-input bg-transparent px-2 text-sm"
                          >
                            {LEAD_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {t(`status.${status}`)}
                              </option>
                            ))}
                          </select>
                          <Button type="submit" size="sm">
                            {t("status.save")}
                          </Button>
                        </form>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
