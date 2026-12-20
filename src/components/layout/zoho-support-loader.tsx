"use client";

import { useEffect } from "react";

const widgetUrl = "https://salesiq.zohopublic.com/widget?wc=siq366e225dcaf2f992f7d12914cbaefdf298f3d8ea142861a5d499e39a5c216138";

export function ZohoSupportLoader() {
  useEffect(() => {
    if (document.getElementById("zoho-support-init")) return;

    const init = document.createElement("script");
    init.id = "zoho-support-init";
    init.src = "/zoho-support.js";
    init.onload = () => {
      if (document.getElementById("zsiqscript")) return;
      const widget = document.createElement("script");
      widget.id = "zsiqscript";
      widget.src = widgetUrl;
      widget.async = true;
      document.body.appendChild(widget);
    };
    init.onerror = () => init.remove();
    document.body.appendChild(init);
  }, []);

  return null;
}
