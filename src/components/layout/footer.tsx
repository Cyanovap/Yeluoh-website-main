import { useTranslations } from "next-intl";

export function Footer() {
  const t = useTranslations("Footer");

  return (
    <footer className="border-t border-white/10 bg-black px-(--page-inline) py-8 text-white/70">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 text-center text-sm">
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:justify-start">
          <a href="mailto:support@cyanovap.com" className="transition-colors hover:text-white">
            support@cyanovap.com
          </a>
          <a href="https://wa.me/85269914809" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">
            WhatsApp
          </a>
          <a href="https://discord.gg/GHvMFCctZu" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">
            Discord
          </a>
          <a href="https://t.me/+FuBKRnwCarE4ZDQ1" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">
            Telegram
          </a>
          <a href="https://www.youtube.com/@TOPSTEP-trader-shuaichi" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-white">
            YouTube
          </a>
        </div>
        <p>© {new Date().getFullYear()} YELUOH TRADING. {t("rights")}</p>
        <p className="max-w-5xl text-xs leading-6 text-white/50">{t("disclaimer")}</p>
      </div>
    </footer>
  );
}
