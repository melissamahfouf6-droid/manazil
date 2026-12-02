import { getTranslations, setRequestLocale } from "next-intl/server";
import { signIn } from "@/app/actions";
import { people } from "@/data/catalog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isSupabaseConfigured } from "@/lib/supabase";

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("login");
  const remote = isSupabaseConfigured();

  return (
    <div className="mx-auto grid max-w-lg gap-6">
      <header className="grid gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">{t("title")}</h1>
        {remote ? null : <p className="text-sm leading-relaxed text-muted-foreground">{t("local")}</p>}
        {(Array.isArray(query.error) ? query.error[0] : query.error) ? (
          <p className="text-sm text-destructive" role="alert">
            {t("failed")}
          </p>
        ) : null}
      </header>
      {remote ? (
        <form action={signIn.bind(null, locale)} className="grid gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="email">{t("email")}</Label>
            <Input id="email" name="email" type="email" autoComplete="username" required />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="password">{t("password")}</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </div>
          <Button type="submit">{t("submit")}</Button>
        </form>
      ) : (
        <div className="grid gap-2">
          {people.map((person) => (
            <form key={person.id} action={signIn.bind(null, locale)}>
              <input type="hidden" name="actor" value={person.id} />
              <Button type="submit" variant="outline" className="w-full justify-start">
                {t("continue", { name: person.name })}
                <span className="ms-auto text-xs text-muted-foreground">{person.role}</span>
              </Button>
            </form>
          ))}
        </div>
      )}
    </div>
  );
}
