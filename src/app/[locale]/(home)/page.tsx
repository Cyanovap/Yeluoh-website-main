import { ExchangeLogosMarquee } from "./_components/exchange-logos-marquee";
import Hero from "./_components/hero";
import { AudienceSection } from "./_components/audience-section";
import { CourseSystemSection } from "./_components/course-system-section";
import { AccountOpeningSection } from "./_components/account-opening-section";

export default function Home() {
  return (
    <>
      <Hero />
      <ExchangeLogosMarquee />
      <AudienceSection />
      <CourseSystemSection />
      <AccountOpeningSection />
    </>
  );
}
