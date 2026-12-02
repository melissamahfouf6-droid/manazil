import { getTranslations } from "next-intl/server";
import { sendInquiry } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export async function InquiryForm({
  locale,
  propertyId,
  error,
}: {
  locale: string;
  propertyId: string;
  error?: string;
}) {
  const t = await getTranslations("inquiry");
  const known = ["name", "email", "phone", "message", "unpublished", "rejected"];

  return (
    <form
      action={sendInquiry.bind(null, locale, propertyId)}
      className="grid gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10"
    >
      <div className="grid gap-1">
        <h2 className="text-base font-medium">{t("title")}</h2>
        <p className="text-sm text-muted-foreground">{t("hint")}</p>
      </div>
      {error && known.includes(error) ? (
        <p className="text-sm text-destructive" role="alert">
          {t(`errors.${error as "name"}`)}
        </p>
      ) : null}
      <div className="grid gap-1.5">
        <Label htmlFor="inquiry-name">{t("name")}</Label>
        <Input id="inquiry-name" name="name" required autoComplete="name" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="inquiry-email">{t("email")}</Label>
        <Input
          id="inquiry-email"
          name="email"
          type="email"
          required
          autoComplete="email"
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="inquiry-phone">{t("phone")}</Label>
        <Input id="inquiry-phone" name="phone" autoComplete="tel" />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="inquiry-message">{t("message")}</Label>
        <Textarea id="inquiry-message" name="message" required rows={4} />
      </div>
      <Button type="submit">{t("submit")}</Button>
    </form>
  );
}
