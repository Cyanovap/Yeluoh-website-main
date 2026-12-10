"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Container } from "@/components/layout/container";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { Link } from "@/i18n/navigation";

export function Header() {
  const t = useTranslations("Nav");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 0);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 h-16 transition-colors duration-200 ${
        scrolled ? "bg-background/70 backdrop-blur-md border-border/60" : ""
      }`}
    >
      <Container className="flex h-full items-center justify-between">
        <Link
          href="/"
          aria-label="YELUOH TRADING"
          className="flex items-center gap-2"
        >
          <Image
            src="/img/logo.png"
            alt=""
            width={32}
            height={32}
            priority
          />
          <span className="hidden sm:inline text-lg font-semibold tracking-tight">
            YELUOH TRADING
          </span>
        </Link>
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuLink
                className={navigationMenuTriggerStyle()}
                render={<Link href="/#start" />}
              >
                {t("start")}
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink
                className={navigationMenuTriggerStyle()}
                render={<Link href="/one-on-one-training" />}
              >
                {t("oneOnOneTraining")}
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink
                className={navigationMenuTriggerStyle()}
                render={<Link href="/live-and-prop-accounts" />}
              >
                {t("liveAndPropAccounts")}
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
        <div className="flex items-center gap-3">
          <a
            href="https://work.weixin.qq.com/kfid/kfc80f3cdf847a35988"
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap rounded-lg bg-[#25ab00] px-3 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 sm:px-4"
          >
            {t("openAccount")}
          </a>
          <LanguageSwitcher />
        </div>
      </Container>
    </header>
  );
}
