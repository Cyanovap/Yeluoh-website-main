import { useTranslations } from "next-intl";
import { Marquee } from "@/components/ui/marquee";

const exchanges = [
  "AMP",
  "ATAS-logo",
  "CME",
  "E2T",
  "JT-logo",
  "sierra-chart",
  "TT",
  "TradingView-Logo",
] as const;
const repeatedExchanges = [...exchanges, ...exchanges];

function ExchangeLogo({ name }: { name: string }) {
  return (
    // biome-ignore lint/performance/noImgElement: logos have varied aspect ratios; next/image's required width/height props trigger spurious "width or height modified" warnings here.
    <img
      src={`/img/exchange-logo/wordmark/${name}.png`}
      alt={name}
      className="h-8 w-auto opacity-70 brightness-0 invert"
    />
  );
}

export function ExchangeLogosMarquee() {
  const t = useTranslations("HomePage");

  return (
    <section className="bg-black py-12 md:py-16">
      <h2 className="text-center font-semibold text-xl text-white/80 md:text-3xl">
        {t("exchangesTitle")}
      </h2>
      <p className="mb-10 text-center text-xl text-white/60 md:mb-12 md:text-3xl">
        {t("exchangesDescription")}
      </p>
      <div
        className="relative"
        style={{
          maskImage:
            "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
        }}
      >
        <Marquee
          pauseOnHover
          className="hidden [--duration:40s] [--gap:3rem] md:flex"
        >
          <div className="flex shrink-0 items-center gap-12">
            {repeatedExchanges.map((name, index) => (
              <ExchangeLogo key={`${name}-${index}`} name={name} />
            ))}
          </div>
        </Marquee>
        <div className="md:hidden">
          <Marquee pauseOnHover className="[--duration:30s] [--gap:2rem]">
            <div className="flex shrink-0 items-center gap-8">
              {repeatedExchanges.map((name, index) => (
                <ExchangeLogo key={`${name}-${index}`} name={name} />
              ))}
            </div>
          </Marquee>
        </div>
      </div>
    </section>
  );
}
