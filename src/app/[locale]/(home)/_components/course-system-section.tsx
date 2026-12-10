import { useTranslations } from "next-intl";

const courses = ["marketStructure", "depthDom", "volumeProfile", "footprintDelta", "riskWorkflow"] as const;

export function CourseSystemSection() {
  const t = useTranslations("HomePage.courseSystem");

  return (
    <section className="border-y border-[#25ab00]/20 bg-[#0d100d] px-(--page-inline) py-16 text-white md:py-24">
      <div className="mx-auto max-w-7xl">
        <header className="mx-auto mb-10 max-w-3xl text-center md:mb-14">
          <p className="mb-3 text-sm font-medium tracking-[0.18em] text-[#25ab00]">{t("eyebrow")}</p>
          <h2 className="text-balance text-3xl font-semibold tracking-tight sm:text-4xl">{t("title")}</h2>
          <p className="mt-4 text-balance text-lg text-white/65 md:text-xl">{t("description")}</p>
        </header>
        <div className="relative mx-auto mb-12 w-fit rounded-full border border-[#25ab00]/50 bg-[#25ab00]/10 px-6 py-3 text-center text-sm font-medium text-[#25ab00] after:absolute after:left-1/2 after:top-full after:h-8 after:w-px after:bg-[#25ab00]/50 after:content-['']">
          {t("eyebrow")}
        </div>
        <div className="relative">
          <div aria-hidden="true" className="absolute bottom-0 left-5 top-0 w-px bg-[#25ab00]/30 md:hidden" />
          <div aria-hidden="true" className="absolute left-[10%] right-[10%] top-0 hidden h-px bg-[#25ab00]/30 md:block" />
          <div className="grid gap-8 md:grid-cols-5 md:gap-3">
          {courses.map((course, index) => (
            <article key={course} className="relative pl-12 md:px-2 md:pb-2 md:pl-2 md:pt-16 md:text-center">
              <span aria-hidden="true" className="absolute left-5 top-0 h-8 w-px bg-[#25ab00]/30 md:left-1/2 md:top-0 md:h-11 md:-translate-x-1/2" />
              <span className="absolute left-[0.55rem] top-0 z-10 flex size-9 items-center justify-center rounded-full border border-[#25ab00]/60 bg-black text-xs font-semibold text-[#25ab00] md:left-1/2 md:top-5 md:size-8 md:-translate-x-1/2">0{index + 1}</span>
              <h3 className="inline-flex min-h-10 items-center rounded-full border border-white/15 bg-white/[0.04] px-4 text-base font-semibold text-white md:justify-center">{t(`${course}.title`)}</h3>
              <p className="mt-3 text-sm leading-6 text-white/65">{t(`${course}.description`)}</p>
            </article>
          ))}
          </div>
        </div>
      </div>
    </section>
  );
}
