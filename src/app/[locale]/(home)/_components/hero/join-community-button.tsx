"use client";

import { ChevronRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { ContactButton } from "@/components/layout/contact-button";

export function JoinCommunityButton() {
  const t = useTranslations("HomePage");

  return (
    <ContactButton
      className="inline-flex items-center rounded-full border border-neutral-200 bg-white px-6 py-2 font-medium text-black transition-opacity hover:opacity-90"
    >
        <span className="inline-flex items-center gap-2">
          {t("joinCommunity")}
          <ChevronRightIcon className="size-4" />
        </span>
    </ContactButton>
  );
}
