import { useTranslations } from "next-intl";

const steps = ["requirements", "recommendation", "assistance"] as const;

export function AccountOpeningSection() {
  const t = useTranslations("HomePage.accountOpening");

  return (
    <section id="account-opening" className="scroll-mt-20 border-y border-[#25ab00]/20 bg-[#080b08] px-(--page-inline) py-16 text-white md:py-24">
      <div className="mx-auto max-w-7xl">
        <header className="mx-auto mb-10 max-w-3xl text-center md:mb-14">
          <p className="mb-3 text-sm font-medium tracking-[0.18em] text-[#25ab00]">{t("eyebrow")}</p>
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">{t("title")}</h2>
          <p className="mt-4 text-balance text-lg text-white/65 md:text-xl">{t("description")}</p>
        </header>

        <div className="mb-8 flex flex-wrap justify-center gap-x-1 gap-y-2">
          {(["answers", "paths", "training", "transparent"] as const).map((item) => (
            <div key={item} className="w-fit max-w-full justify-self-center rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-center text-[11px] leading-4 text-white/75">
              {t(`benefits.${item}`)}
            </div>
          ))}
        </div>

        <div className="relative grid gap-8 md:grid-cols-3 md:gap-5">
          <div aria-hidden="true" className="absolute bottom-10 left-5 top-10 w-px animate-pulse bg-gradient-to-b from-white/10 via-white/50 to-white/10 md:bottom-auto md:left-[16.67%] md:right-[16.67%] md:top-5 md:h-px md:w-auto md:bg-gradient-to-r" />
          {steps.map((step, index) => (
            <article key={step} className="relative flex items-start gap-4 md:flex-col md:items-center md:text-center">
              <span className="relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border border-white/30 bg-black text-sm font-semibold text-white after:absolute after:-inset-1 after:rounded-full after:border after:border-[#25ab00]/80 after:content-[''] after:animate-pulse">0{index + 1}</span>
              <div className="md:pt-3">
                <h3 className="text-xl font-semibold text-white">{t(`steps.${step}.title`)}</h3>
                <p className="mt-3 text-sm leading-6 text-white/65">{t(`steps.${step}.description`)}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 text-center">
          <a
            href="https://work.weixin.qq.com/kfid/kfc80f3cdf847a35988"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex rounded-xl bg-[#25ab00] px-7 py-3 font-semibold text-white transition-opacity hover:opacity-90"
          >
            {t("cta")}
          </a>
        </div>

        <p className="mx-auto mt-8 max-w-4xl text-center text-xs leading-6 text-white/45">{t("disclaimer")}</p>
      </div>
    </section>
  );
}
