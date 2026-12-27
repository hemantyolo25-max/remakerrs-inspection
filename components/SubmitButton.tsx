"use client";
import { useFormStatus } from "react-dom";
export default function SubmitButton({ children, className = "btn", label }: { children: React.ReactNode; className?: string; label?: string }) {
  const { pending } = useFormStatus();
  return <button className={className} disabled={pending} aria-label={label}>{pending ? "Saving…" : children}</button>;
}
