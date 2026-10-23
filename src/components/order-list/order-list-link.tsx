"use client";

import Link from "next/link";
import { ClipboardList } from "lucide-react";
import { useOrderList } from "@/lib/order-list-store";

/** The header's way to the order list, with how many lines it holds. */
export function OrderListLink() {
  const count = useOrderList().length;
  return (
    <Link
      href="/order-list"
      aria-label={count > 0 ? `Your order list, ${count} ${count === 1 ? "line" : "lines"}` : "Your order list"}
      title="Your order list"
      className="relative flex h-11 shrink-0 items-center gap-2 rounded-full border border-white/50 px-3.5 text-[12px] font-extrabold tracking-[1px] text-white uppercase transition-colors hover:bg-white hover:text-red"
    >
      <ClipboardList size={18} aria-hidden="true" />
      <span className="hidden xl:inline">Order list</span>
      {count > 0 ? (
        <span className="min-w-5 rounded-full bg-gold px-1.5 py-0.5 text-center text-[11.5px] leading-none font-extrabold tracking-normal text-ink">
          {count}
        </span>
      ) : null}
    </Link>
  );
}
