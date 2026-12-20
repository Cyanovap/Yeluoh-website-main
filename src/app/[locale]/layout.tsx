import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata } from "next";
import {
  Geist,
  Geist_Mono,
  Noto_Sans_SC,
  Noto_Sans_TC,
} from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ZohoSupportLoader } from "@/components/layout/zoho-support-loader";
import { routing } from "@/i18n/routing";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSansTC = Noto_Sans_TC({
  variable: "--font-noto-sans-tc",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  preload: false,
});

const notoSansSC = Noto_Sans_SC({
  variable: "--font-noto-sans-sc",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  preload: false,
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const socialImage = new URL("/img/logo.png", siteUrl).toString();

const localizedMetadata = {
  en: {
    title: "YELUOH TRADING | Order Flow Trading Community",
    description:
      "Order flow education and trader training for futures, commodities, and forex markets.",
    locale: "en_US",
  },
  "zh-TW": {
    title: "YELUOH TRADING｜訂單流中文交易社群",
    description: "專注期貨、大宗商品與外匯市場的訂單流教學與交易者培訓。",
    locale: "zh_TW",
  },
  "zh-CN": {
    title: "YELUOH TRADING｜最好的订单流中文交易社区",
    description: "专注期货、大宗商品与外汇市场的订单流教学与交易者培训。",
    locale: "zh_CN",
  },
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const copy = localizedMetadata[locale as keyof typeof localizedMetadata] ?? localizedMetadata["zh-CN"];

  return {
    metadataBase: new URL(siteUrl),
    title: copy.title,
    description: copy.description,
    icons: {
      icon: "/img/favicon.ico",
    },
    openGraph: {
      title: copy.title,
      description: copy.description,
      siteName: "YELUOH TRADING",
      locale: copy.locale,
      type: "website",
      images: [{ url: socialImage, width: 1536, height: 1024, alt: "YELUOH TRADING" }],
    },
    twitter: {
      card: "summary_large_image",
      title: copy.title,
      description: copy.description,
      images: [{ url: socialImage, alt: "YELUOH TRADING" }],
    },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <html
      lang={locale}
      className={`dark ${geistSans.variable} ${geistMono.variable} ${notoSansTC.variable} ${notoSansSC.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ZohoSupportLoader />
        <NextIntlClientProvider>
          <Header />
          {children}
          <Footer />
        </NextIntlClientProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
