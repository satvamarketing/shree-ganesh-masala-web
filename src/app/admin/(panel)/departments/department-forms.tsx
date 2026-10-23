"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card, Input, Label, Notice } from "@/components/admin/ui";
import { addDepartmentAction, deleteDepartmentAction, renameDepartmentAction } from "./actions";

/** A name box and Add; the new department opens for its cover photo. */
export function AddDepartment() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function add(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    const result = await addDepartmentAction(name);
    setBusy(false);
    if (result.error || !result.id) return setError(result.error ?? "The department could not be added.");
    router.push(`/admin/departments/${result.id}?created=1`);
  }

  return (
    <Card className="mb-5">
      <form onSubmit={add} className="flex flex-wrap items-end gap-3" noValidate>
        <div className="min-w-[200px] flex-1">
          <Label htmlFor="new-department">Add a department</Label>
          <Input id="new-department" value={name} onChange={(e) => (setName(e.target.value), setError(null))} maxLength={50} placeholder="e.g. Tea & Coffee" />
        </div>
        <Button type="submit" disabled={busy}>{busy ? "Adding…" : "Add"}</Button>
      </form>
      {error ? <div className="mt-3"><Notice tone="error">{error}</Notice></div> : null}
    </Card>
  );
}

export function RenameDepartment({ id, initial }: { id: string; initial: string }) {
  const router = useRouter();
  const [name, setName] = useState(initial);
  const [message, setMessage] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    const result = await renameDepartmentAction(id, name);
    setBusy(false);
    if (result.error) return setMessage({ tone: "error", text: result.error });
    setMessage({ tone: "success", text: "Saved. The website shows the new name now." });
    // Only brings the page heading up to date; the box already shows the name.
    router.refresh();
  }

  return (
    <Card className="mb-5">
      <form onSubmit={save} className="flex flex-wrap items-end gap-3" noValidate>
        <div className="min-w-[200px] flex-1">
          <Label htmlFor="department-name">Name</Label>
          <Input id="department-name" value={name} onChange={(e) => (setName(e.target.value), setMessage(null))} maxLength={50} />
        </div>
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save name"}</Button>
      </form>
      {message ? <div className="mt-3"><Notice tone={message.tone}>{message.text}</Notice></div> : null}
    </Card>
  );
}

export function DeleteDepartment({ id, name }: { id: string; name: string }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!confirming) {
    return (
      <Button type="button" variant="danger" onClick={() => setConfirming(true)}>
        Delete department
      </Button>
    );
  }
  return (
    <div className="grid gap-3">
      <span className="flex flex-wrap items-center gap-2">
        <span className="text-[14px] text-ink">Delete {name}?</span>
        <Button
          type="button"
          variant="danger"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            const result = await deleteDepartmentAction(id);
            if (result.error) return (setBusy(false), setError(result.error));
            // Not router navigation after the action: see deleteProductAction.
            window.location.assign(`/admin/departments?deleted=${encodeURIComponent(name)}`);
          }}
        >
          {busy ? "Deleting…" : "Yes, delete"}
        </Button>
        <Button type="button" variant="secondary" onClick={() => setConfirming(false)}>
          Cancel
        </Button>
      </span>
      {error ? <Notice tone="error">{error}</Notice> : null}
    </div>
  );
}
