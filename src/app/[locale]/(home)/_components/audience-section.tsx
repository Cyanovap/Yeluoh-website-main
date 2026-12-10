import { useTranslations } from "next-intl";

const audiences = ["beginners", "activeTraders", "teams"] as const;

export function AudienceSection() {
  const t = useTranslations("HomePage.audience");

  return (
    <section className="border-y border-[#25ab00]/20 bg-[#080b08] px-(--page-inline) py-16 text-white md:py-24">
      <div className="mx-auto max-w-7xl">
        <header className="mx-auto mb-10 max-w-3xl text-center md:mb-14">
          <p className="mb-3 text-sm font-medium tracking-[0.18em] text-[#25ab00]">{t("eyebrow")}</p>
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">{t("title")}</h2>
          <p className="mt-4 text-balance text-lg text-white/65 md:text-xl">{t("subtitle")}</p>
        </header>
        <div className="grid gap-4 md:grid-cols-3 md:gap-5">
          {audiences.map((audience, index) => (
            <article key={audience} className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 transition-colors hover:border-white/20 hover:bg-white/[0.06] md:p-8">
              <span className="relative mb-6 flex size-10 items-center justify-center rounded-full border border-[#25ab00]/60 text-xs font-semibold tracking-[0.12em] text-[#25ab00] after:absolute after:-inset-1 after:rounded-full after:border after:border-[#25ab00]/50 after:content-[''] after:animate-pulse">0{index + 1}</span>
              <h3 className="text-xl font-semibold text-white md:text-2xl">{t(`${audience}.title`)}</h3>
              <p className="mt-4 leading-7 text-white/65">{t(`${audience}.description`)}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
