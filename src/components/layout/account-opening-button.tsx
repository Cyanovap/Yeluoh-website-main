"use client";

import type { AnchorHTMLAttributes } from "react";

const formUrl = "https://forms.zohopublic.com/sunnancyan1/form/Untitled/formperma/cfePFVOF8fky80rNUeSACh_wU-bC8a4qCXRWfWxY8j0";

export function AccountOpeningButton({ onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      {...props}
      href={formUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const left = Math.max(0, (window.screen.width - 700) / 2);
        const top = Math.max(0, (window.screen.height - 648) / 2);
        const popup = window.open(formUrl, "_blank", `width=700,height=648,left=${left},top=${top},toolbar=0,location=0,status=1,scrollbars=1,resizable=1`);
        if (popup) {
          popup.opener = null;
          event.preventDefault();
        }
      }}
    />
  );
}
