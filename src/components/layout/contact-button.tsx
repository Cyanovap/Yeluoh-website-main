"use client";

import type { ButtonHTMLAttributes } from "react";

export function ContactButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" data-contact-chat="true" {...props} />;
}
