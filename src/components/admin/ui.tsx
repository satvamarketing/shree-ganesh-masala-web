import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

/*
 * The admin's own primitives (spec: Admin interface). Plain and practical:
 * visible labels rather than the public site's placeholder-labels, generous
 * touch targets for use on a phone, and the brand red and gold.
 */

export function PageTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="font-serif text-[clamp(26px,3vw,34px)] leading-tight font-normal text-ink">{children}</h1>
      {action}
    </div>
  );
}

/** A white panel. `flush` drops the padding, for lists whose rows pad themselves. */
export function Card({ children, className = "", flush = false }: { children: ReactNode; className?: string; flush?: boolean }) {
  return <div className={`rounded-2xl border border-line bg-white ${flush ? "overflow-hidden" : "p-5 sm:p-6"} ${className}`}>{children}</div>;
}

export function Label({ htmlFor, children, hint }: { htmlFor: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-[14px] font-bold text-ink">
      {children}
      {hint ? <span className="ml-1.5 font-normal text-muted">{hint}</span> : null}
    </label>
  );
}

const inputClass =
  "w-full rounded-xl border-[1.5px] border-field-line bg-white px-4 py-3 text-[16px] text-ink outline-none transition-colors placeholder:text-faint focus:border-red disabled:bg-sand";

export function Input(props: ComponentProps<"input">) {
  return <input {...props} className={`${inputClass} ${props.className ?? ""}`} />;
}

const buttonVariants = {
  primary: "bg-red text-white hover:bg-red-dark disabled:bg-red/60",
  secondary: "border-[1.5px] border-line-deep bg-white text-ink hover:border-ink disabled:opacity-60",
  danger: "border-[1.5px] border-red/40 bg-white text-red hover:bg-red hover:text-white disabled:opacity-60",
} as const;

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: keyof typeof buttonVariants }) {
  return (
    <button
      {...props}
      className={`inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full px-5 text-[15px] font-bold transition-colors disabled:cursor-not-allowed ${buttonVariants[variant]} ${className}`}
    />
  );
}

export function ButtonLink({
  href,
  children,
  variant = "secondary",
}: {
  href: string;
  children: ReactNode;
  variant?: keyof typeof buttonVariants;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-11 items-center justify-center rounded-full px-5 text-[15px] font-bold transition-colors ${buttonVariants[variant]}`}
    >
      {children}
    </Link>
  );
}

/** A message after an action: tone "error" is announced to screen readers. */
export function Notice({ tone, children }: { tone: "error" | "success" | "info"; children: ReactNode }) {
  const styles = {
    error: "border-red/30 bg-red/5 text-red-dark",
    success: "border-[#2e7d32]/30 bg-[#2e7d32]/5 text-[#1b5e20]",
    info: "border-line bg-sand text-body",
  }[tone];
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`rounded-xl border px-4 py-3 text-[14.5px] ${styles}`}>
      {children}
    </p>
  );
}

/** Tabs between pages that share one entry in the admin bar. */
export function SectionTabs({ tabs, current }: { tabs: { href: string; label: string }[]; current: string }) {
  return (
    <nav aria-label="In this section" className="mb-5 flex gap-1 border-b border-line">
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.href === current ? "page" : undefined}
          className={`-mb-px border-b-2 px-3.5 py-2.5 text-[15px] font-bold ${
            t.href === current ? "border-red text-red" : "border-transparent text-muted hover:text-ink"
          }`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
