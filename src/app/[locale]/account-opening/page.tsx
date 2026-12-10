import { useTranslations } from "next-intl";

export default function AccountOpeningPage() {
  const t = useTranslations("AccountOpeningPage");

  return (
    <main className="min-h-screen bg-background px-(--page-inline) pb-20 pt-32 text-foreground">
      <section className="mx-auto max-w-4xl rounded-3xl border border-border bg-card/40 px-6 py-10 shadow-sm sm:px-10 sm:py-14">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t("title")}</h1>
        <p className="mt-8 text-xl font-medium leading-relaxed sm:text-2xl">{t("introduction")}</p>
        <p className="mt-5 leading-7 text-muted-foreground">{t("thankYou")}</p>
        <div className="mt-8 rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:p-6">
          <h2 className="text-lg font-semibold">{t("nextStepsTitle")}</h2>
          <p className="mt-2 leading-7 text-muted-foreground">{t("nextSteps")}</p>
        </div>
      </section>
    </main>
  );
}
