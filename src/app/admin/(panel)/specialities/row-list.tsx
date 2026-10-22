"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ButtonLink, Card, Notice } from "@/components/admin/ui";
import { saveSpecialityOrderAction } from "./actions";

export type ListedRow = {
  id: string;
  title: string;
  department: string | null;
  products: number;
  visibleProducts: number;
};

const arrow =
  "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-line-deep bg-white text-[18px] text-ink hover:border-ink disabled:cursor-not-allowed disabled:opacity-35";

/** Presses closer together than this are saved once, as one new order. */
const SAVE_AFTER_MS = 400;

/**
 * The rows in home page order, with up and down buttons. The order staff
 * choose is kept here and shown at once, and saved whole shortly after the
 * last press. One save per burst also keeps quick presses from racing the
 * page cache (see cached() in catalog-data). The list does not wait for the
 * server's re-render: in Next.js 16.2.10 the re-render an action's response
 * carries reached this page within ~150 ms in some runs and never in others
 * (watched for 6-30 s).
 *
 * Names and counts always come from the server's rows; only the order is
 * local, and it gives way to the server's when rows are added or removed.
 */
export function RowList({ rows }: { rows: ListedRow[] }) {
  const [order, setOrder] = useState<string[] | null>(null);
  // A save waiting for presses to stop, plus saves in flight: "saved" shows
  // only once the last press has saved.
  const [scheduled, setScheduled] = useState(false);
  const [inFlight, setInFlight] = useState(0);
  const [outcome, setOutcome] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // The last order the server confirmed; a failed save falls back to it.
  const confirmed = useRef<string[] | null>(null);
  const status = scheduled || inFlight > 0 ? { tone: "info" as const, text: "Saving the order…" } : outcome;

  const byId = new Map(rows.map((r) => [r.id, r]));
  const current = order && order.length === rows.length && order.every((id) => byId.has(id));
  const shown = current ? order.map((id) => byId.get(id)!) : rows;

  function move(index: number, direction: -1 | 1) {
    const next = shown.map((r) => r.id);
    [next[index], next[index + direction]] = [next[index + direction], next[index]];
    setOrder(next);
    setScheduled(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => save(next), SAVE_AFTER_MS);
  }

  async function save(ids: string[]) {
    setScheduled(false);
    setInFlight((n) => n + 1);
    try {
      const result = await saveSpecialityOrderAction(ids);
      if (result.error) {
        setOrder(confirmed.current);
        setOutcome({ tone: "error", text: result.error });
      } else {
        confirmed.current = ids;
        setOutcome({ tone: "success", text: "Order saved. The home page shows it now." });
      }
    } catch {
      setOrder(confirmed.current);
      setOutcome({ tone: "error", text: "The order could not be saved. Check the connection and try again." });
    } finally {
      setInFlight((n) => n - 1);
    }
  }

  return (
    <>
      <div className="mb-3 min-h-[50px]" aria-live="polite">
        {status ? <Notice tone={status.tone}>{status.text}</Notice> : null}
      </div>
      <ol className="grid grid-cols-1 gap-3">
        {shown.map((row, i) => (
          <li key={row.id}>
            <Card className="flex flex-wrap items-center gap-4 !p-4 sm:!p-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sand text-[15px] font-bold text-ink">
                {i + 1}
              </span>
              {/* At least 180px: on a phone the buttons wrap onto their own line. */}
              <div className="min-w-[180px] flex-1">
                <Link href={`/admin/specialities/${row.id}`} className="text-[17px] font-bold text-ink hover:text-red">
                  {row.title}
                </Link>
                <p className="mt-0.5 text-[14px] text-muted">
                  {row.visibleProducts > 0
                    ? `${row.visibleProducts} ${row.visibleProducts === 1 ? "product" : "products"}`
                    : "Shows “Coming soon”"}
                  {row.products > row.visibleProducts ? ` · ${row.products - row.visibleProducts} hidden` : ""}
                  {row.department ? ` · View all: ${row.department}` : ""}
                </p>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <button type="button" className={arrow} disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${row.title} up`}>
                  ↑
                </button>
                <button
                  type="button"
                  className={arrow}
                  disabled={i === shown.length - 1}
                  onClick={() => move(i, 1)}
                  aria-label={`Move ${row.title} down`}
                >
                  ↓
                </button>
                <ButtonLink href={`/admin/specialities/${row.id}`}>Edit</ButtonLink>
              </div>
            </Card>
          </li>
        ))}
      </ol>
    </>
  );
}
