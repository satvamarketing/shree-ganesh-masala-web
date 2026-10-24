"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { removeSubscriberAction } from "./actions";

/** Removes one subscriber after a second tap, then reopens the list with a note. */
export function RemoveSubscriber({ id, email }: { id: string; email: string }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  async function remove() {
    setPending(true);
    setFailed(false);
    try {
      const { removed } = await removeSubscriberAction(id);
      router.push(`/admin/newsletter?removed=${encodeURIComponent(removed ?? email)}`);
    } catch {
      setFailed(true);
      setPending(false);
    }
  }

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="min-h-10 cursor-pointer rounded-full px-3 text-[14px] font-bold text-red hover:bg-red/5"
      >
        Remove
      </button>
    );
  }
  return (
    <span className="flex items-center gap-1">
      {failed ? <span className="text-[13px] text-red">Not removed. Try again.</span> : null}
      <button
        type="button"
        onClick={remove}
        disabled={pending}
        aria-label={`Remove ${email} from the newsletter`}
        className="min-h-10 cursor-pointer rounded-full bg-red px-3 text-[14px] font-bold text-white hover:bg-red-dark disabled:opacity-60"
      >
        {pending ? "Removing…" : "Yes, remove"}
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        disabled={pending}
        className="min-h-10 cursor-pointer rounded-full px-3 text-[14px] font-bold text-ink hover:bg-sand"
      >
        Keep
      </button>
    </span>
  );
}
