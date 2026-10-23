"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Notice } from "@/components/admin/ui";
import { STATUSES, type EnquiryStatus } from "@/lib/enquiry-kinds";
import { setEnquiryStatusAction } from "./actions";

/** The enquiry's status as a row of buttons; the current one is filled in. */
export function StatusButtons({ id, initial }: { id: string; initial: EnquiryStatus }) {
  const router = useRouter();
  const [status, setStatus] = useState(initial);
  const [pending, setPending] = useState<EnquiryStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function choose(next: EnquiryStatus) {
    if (next === status || pending) return;
    setPending(next);
    setError(null);
    try {
      const result = await setEnquiryStatusAction(id, next);
      if (result.error) setError(result.error);
      else {
        setStatus(next);
        // The inbox list behind this page shows statuses too.
        router.refresh();
      }
    } catch {
      setError("Could not save the status. Check your connection and try again.");
    } finally {
      setPending(null);
    }
  }

  return (
    <div>
      <div role="group" aria-label="Status" className="flex flex-wrap gap-2">
        {STATUSES.map((s) => {
          const current = s.value === status;
          return (
            <button
              key={s.value}
              type="button"
              onClick={() => choose(s.value)}
              aria-pressed={current}
              disabled={pending !== null}
              className={`min-h-11 cursor-pointer rounded-full border-[1.5px] px-4 text-[14.5px] font-bold transition-colors disabled:cursor-wait ${
                current ? "border-ink bg-ink text-white" : "border-line-deep bg-white text-ink hover:border-ink"
              }`}
            >
              {pending === s.value ? "Saving…" : s.label}
            </button>
          );
        })}
      </div>
      {error ? (
        <div className="mt-3">
          <Notice tone="error">{error}</Notice>
        </div>
      ) : null}
    </div>
  );
}
