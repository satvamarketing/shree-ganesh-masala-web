"use client";

import { useActionState, useState } from "react";
import { Button, Input, Label, Notice } from "@/components/admin/ui";
import { addStaffAction, removeStaffAction } from "./actions";

export function AddStaffForm() {
  const [state, action, pending] = useActionState(addStaffAction, null);
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
      <div>
        <Label htmlFor="staff-name">Name</Label>
        <Input id="staff-name" name="name" autoComplete="off" required />
      </div>
      <div>
        <Label htmlFor="staff-email">Email</Label>
        <Input id="staff-email" name="email" type="email" autoComplete="off" required />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Adding…" : "Add"}
      </Button>
      {state?.error ? <div className="sm:col-span-3"><Notice tone="error">{state.error}</Notice></div> : null}
      {state?.message ? <div className="sm:col-span-3"><Notice tone="success">{state.message}</Notice></div> : null}
    </form>
  );
}

/**
 * Two steps instead of a browser confirm() dialog: the first press asks
 * "Remove Asha?", the second does it.
 */
export function RemoveStaffButton({ userId, name }: { userId: string; name: string }) {
  const [state, action, pending] = useActionState(removeStaffAction, null);
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <Button type="button" variant="danger" onClick={() => setConfirming(true)}>
        Remove
      </Button>
    );
  }
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="userId" value={userId} />
      <span className="text-[14px] text-ink">Remove {name}?</span>
      <Button type="submit" variant="danger" disabled={pending}>
        {pending ? "Removing…" : "Yes, remove"}
      </Button>
      <Button type="button" variant="secondary" onClick={() => setConfirming(false)}>
        Cancel
      </Button>
      {state?.error ? <Notice tone="error">{state.error}</Notice> : null}
    </form>
  );
}
