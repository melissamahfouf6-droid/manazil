import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { signOut } from "@/app/actions";
import { LocaleSwitch } from "@/components/locale-switch";
import { Button, buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "cn";
import { getViewer } from "@/lib/repository";

export async function SiteHeader({ locale }: { locale: string }) {
  const t = await getTranslations("nav");
  const viewer = await getViewer();

  return (
    <header className="border-b border-border bg-card/80">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          {locale === "ar" ? "منازل" : "Manazil"}
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link
            href="/"
            className="rounded-lg px-2.5 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            {t("listings")}
          </Link>
          <Link
            href="/dashboard"
            className="rounded-lg px-2.5 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            {t("dashboard")}
          </Link>
        </nav>
        <div className="ms-auto flex items-center gap-2">
          <Suspense fallback={<span className="inline-flex h-8 w-16" />}>
            <LocaleSwitch />
          </Suspense>
          {viewer ? (
            <form action={signOut.bind(null, locale)}>
              <Button type="submit" variant="outline" size="sm">
                {t("signOut")}
              </Button>
            </form>
          ) : (
            <Link
              href="/login"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              {t("signIn")}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
