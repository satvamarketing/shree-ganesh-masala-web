"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { TOP_BAR_ICONS } from "@/lib/top-bar-icons";

const INTERVAL_MS = 3000;

export type RotatorMessage = { key: string; label: string; href: string; icon: string };

/**
 * One message at a time in brand red, changing every 3 seconds, each with a
 * small icon, as on the original Shopify site (client round 2). The admin's
 * live preview renders this same component.
 *
 * Messages sit stacked in one grid cell, so the bar is exactly one line tall
 * whichever is showing. Hidden ones are `inert` so keyboard focus only lands on
 * the visible link. Hovering or focusing the bar pauses it. Under
 * prefers-reduced-motion the message still changes, but without the slide.
 */
export function TopBarRotator({ messages }: { messages: RotatorMessage[] }) {
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);
  // Derived, so a shorter list (in the admin preview) never points past its end.
  const active = messages.length > 0 ? tick % messages.length : 0;

  useEffect(() => {
    if (paused || messages.length < 2) return;
    const id = window.setInterval(() => setTick((t) => t + 1), INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [paused, messages.length]);

  if (messages.length === 0) return null;
  return (
    <div
      className="bg-red-deeper text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="shell grid h-10 place-items-center overflow-hidden">
        {messages.map(({ key, label, href, icon }, i) => {
          const shown = i === active;
          const Icon = TOP_BAR_ICONS[icon]?.Icon;
          const className = `col-start-1 row-start-1 flex items-center gap-2.5 text-[12.5px] font-extrabold tracking-[1.6px] whitespace-nowrap uppercase transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${
            shown ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0 motion-reduce:translate-y-0"
          }`;
          const content = (
            <>
              {Icon ? <Icon size={16} aria-hidden="true" className="shrink-0" /> : null}
              {label}
            </>
          );
          return href ? (
            <Link key={key} href={href} inert={!shown} aria-hidden={!shown} className={`${className} hover:text-gold`}>
              {content}
            </Link>
          ) : (
            <span key={key} inert={!shown} aria-hidden={!shown} className={className}>
              {content}
            </span>
          );
        })}
      </div>
    </div>
  );
}
