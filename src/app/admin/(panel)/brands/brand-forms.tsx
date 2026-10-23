"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card, Input, Label, Notice } from "@/components/admin/ui";
import { addBrandAction, deleteBrandAction, saveBrandAction } from "./actions";

function FieldError({ message, id }: { message?: string; id: string }) {
  return message ? (
    <p id={id} className="mt-1.5 text-[14px] font-semibold text-red">
      {message}
    </p>
  ) : null;
}

export function AddBrand() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function add(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    const result = await addBrandAction(name);
    setBusy(false);
    if (result.error || !result.id) return setError(result.error ?? "The brand could not be added.");
    router.push(`/admin/brands/${result.id}?created=1`);
  }

  return (
    <Card className="mb-6">
      <form onSubmit={add} className="flex flex-wrap items-end gap-3" noValidate>
        <div className="min-w-[200px] flex-1">
          <Label htmlFor="new-brand">Add a brand</Label>
          <Input id="new-brand" value={name} onChange={(e) => (setName(e.target.value), setError(null))} maxLength={40} />
        </div>
        <Button type="submit" disabled={busy}>{busy ? "Adding…" : "Add"}</Button>
      </form>
      {error ? <div className="mt-3"><Notice tone="error">{error}</Notice></div> : null}
    </Card>
  );
}

/**
 * Name, description and whether it is one of the shop's own brands. Controlled
 * inputs saved by a plain call, like the speciality row form.
 */
export function BrandForm({
  id,
  initial,
}: {
  id: string;
  initial: { name: string; blurb: string; isHouseBrand: boolean };
}) {
  const router = useRouter();
  const [name, setName] = useState(initial.name);
  const [blurb, setBlurb] = useState(initial.blurb);
  const [isHouseBrand, setIsHouseBrand] = useState(initial.isHouseBrand);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const edited = () => setSaved(false);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    const result = await saveBrandAction(id, { name, blurb, isHouseBrand });
    setBusy(false);
    setErrors(result.errors ?? {});
    if (result.errors) return;
    setSaved(true);
    // Only brings the page heading up to date; the fields already show the change.
    router.refresh();
  }

  const err = (field: string) => (errors[field] ? { "aria-invalid": true, "aria-describedby": `${field}-error` } : {});
  return (
    <form onSubmit={save} className="mb-5 grid grid-cols-1 gap-5" noValidate>
      {errors.form ? <Notice tone="error">{errors.form}</Notice> : null}
      {saved ? <Notice tone="success">Saved. The website shows the change now.</Notice> : null}
      <Card className="grid gap-5">
        <div>
          <Label htmlFor="brand-name">Name</Label>
          <Input id="brand-name" value={name} onChange={(e) => (setName(e.target.value), edited())} maxLength={40} {...err("name")} />
          <FieldError id="name-error" message={errors.name} />
        </div>
        <label className="flex cursor-pointer items-start gap-3 text-[15px] text-ink">
          <input
            type="checkbox"
            checked={isHouseBrand}
            onChange={(e) => (setIsHouseBrand(e.target.checked), edited())}
            className="mt-1 h-5 w-5 shrink-0 accent-red"
          />
          <span>
            <span className="font-bold">One of our own brands</span>
            <span className="block text-[14px] text-muted">Shows its logo and description on the home, about and range pages.</span>
          </span>
        </label>
        <div>
          <Label htmlFor="brand-blurb" hint={isHouseBrand ? "shown under the logo on the range page" : "only shown for our own brands"}>
            Description
          </Label>
          <Input id="brand-blurb" value={blurb} onChange={(e) => (setBlurb(e.target.value), edited())} maxLength={160} {...err("blurb")} />
          <FieldError id="blurb-error" message={errors.blurb} />
        </div>
      </Card>
      <div>
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save brand"}</Button>
      </div>
    </form>
  );
}

export function DeleteBrand({ id, name }: { id: string; name: string }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!confirming) {
    return (
      <Button type="button" variant="danger" onClick={() => setConfirming(true)}>
        Delete brand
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
            const result = await deleteBrandAction(id);
            if (result.error) return (setBusy(false), setError(result.error));
            // Not router navigation after the action: see deleteProductAction.
            window.location.assign(`/admin/brands?deleted=${encodeURIComponent(name)}`);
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
