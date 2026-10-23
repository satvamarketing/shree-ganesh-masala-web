"use client";

import { useState } from "react";
import { Button, Input, Label, Notice } from "@/components/admin/ui";
import { addStaffAction, removeStaffAction } from "./actions";

/*
 * Both forms call their action directly and then reload the page with the
 * outcome in its address, rather than being form actions: see ProductForm
 * for why (a form action's transition intermittently never finished).
 */

export function AddStaffForm() {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function add(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
    const result = await addStaffAction(form);
    if (result.error) return (setPending(false), setError(result.error));
    window.location.assign(`/admin/staff?added=${encodeURIComponent(String(form.get("name")).trim())}`);
  }

  return (
    <form onSubmit={add} className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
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
      {error ? <div className="sm:col-span-3"><Notice tone="error">{error}</Notice></div> : null}
    </form>
  );
}

/**
 * Two steps instead of a browser confirm() dialog: the first press asks
 * "Remove Asha?", the second does it.
 */
export function RemoveStaffButton({ userId, name }: { userId: string; name: string }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!confirming) {
    return (
      <Button type="button" variant="danger" onClick={() => setConfirming(true)}>
        Remove
      </Button>
    );
  }
  return (
    <span className="flex flex-wrap items-center gap-2">
      <span className="text-[14px] text-ink">Remove {name}?</span>
      <Button
        type="button"
        variant="danger"
        disabled={pending}
        onClick={async () => {
          setPending(true);
          const result = await removeStaffAction(userId);
          if (result.error) return (setPending(false), setError(result.error));
          window.location.assign(`/admin/staff?removed=${encodeURIComponent(name)}`);
        }}
      >
        {pending ? "Removing…" : "Yes, remove"}
      </Button>
      <Button type="button" variant="secondary" onClick={() => setConfirming(false)}>
        Cancel
      </Button>
      {error ? <Notice tone="error">{error}</Notice> : null}
    </span>
  );
}
