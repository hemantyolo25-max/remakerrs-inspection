"use client";
import { useFormStatus } from "react-dom";
import { useT } from "./Lang";
export default function SubmitButton({ children, className = "btn", label }: { children: React.ReactNode; className?: string; label?: string }) {
  const { pending } = useFormStatus(); const { t } = useT();
  return <button className={className} disabled={pending} aria-label={label}>{pending ? t("Saving…") : children}</button>;
}
