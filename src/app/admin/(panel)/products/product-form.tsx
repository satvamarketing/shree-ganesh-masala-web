"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Card, Input, Label, Notice } from "@/components/admin/ui";
import { deleteProductAction, saveProductAction } from "./actions";

export type ProductFormValues = {
  title: string;
  brandId: string;
  departmentIds: string[];
  size: string;
  unitsPerCarton: string;
  description: string;
  unitPrice: string;
  cartonPrice: string;
  hidden: boolean;
};

type Options = {
  brands: { id: string; name: string }[];
  departments: { id: string; name: string }[];
};

function FieldError({ message, id }: { message?: string; id: string }) {
  return message ? (
    <p id={id} className="mt-1.5 text-[14px] font-semibold text-red">
      {message}
    </p>
  ) : null;
}

/**
 * Add and edit share this form. `handle` null means a new product. Every
 * problem shows beside its field, with a summary at the top.
 *
 * Submitted by a plain call from onSubmit, not as a form action. As a form
 * action (useActionState) the save is a React transition, and in Next.js
 * 16.2.10 those intermittently never finished after a revalidating action:
 * the product saved but the button stayed on "Saving…" (reproduced with the
 * staff form, about one save in four in some runs). A plain call also means
 * React never resets the form, so what staff typed stays after an error.
 */
export function ProductForm({
  handle,
  initial,
  options,
}: {
  handle: string | null;
  initial: ProductFormValues;
  options: Options;
}) {
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);
  const values = initial;
  const err = (name: string) => (errors[name] ? { "aria-invalid": true, "aria-describedby": `${name}-error` } : {});

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setSaved(false);
    const result = await saveProductAction(handle, new FormData(event.currentTarget));
    setPending(false);
    if ("created" in result) return router.push(`/admin/products/${result.created}?created=1`);
    if ("errors" in result) return setErrors(result.errors);
    setErrors({});
    setSaved(true);
    // Only brings the page heading up to date; the fields already show the change.
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="grid gap-5" noValidate>
      {Object.keys(errors).length > 0 ? (
        <Notice tone="error">Please fix the {Object.keys(errors).length === 1 ? "problem" : "problems"} below, then save again.</Notice>
      ) : null}
      {saved ? <Notice tone="success">Saved. The website shows the change now.</Notice> : null}

      <Card className="grid gap-5">
        <div>
          <Label htmlFor="title">Name</Label>
          <Input id="title" name="title" defaultValue={values.title} required {...err("title")} />
          <FieldError id="title-error" message={errors.title} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="brandId">Brand</Label>
            <select
              id="brandId"
              name="brandId"
              defaultValue={values.brandId}
              className="w-full rounded-xl border-[1.5px] border-field-line bg-white px-3 py-3 text-[16px] outline-none focus:border-red"
              {...err("brandId")}
            >
              <option value="">Choose a brand</option>
              {options.brands.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
            <FieldError id="brandId-error" message={errors.brandId} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="size" hint="e.g. 500g">Pack size</Label>
              <Input id="size" name="size" defaultValue={values.size} {...err("size")} />
              <FieldError id="size-error" message={errors.size} />
            </div>
            <div>
              <Label htmlFor="unitsPerCarton">Units per carton</Label>
              <Input id="unitsPerCarton" name="unitsPerCarton" inputMode="numeric" defaultValue={values.unitsPerCarton} {...err("unitsPerCarton")} />
              <FieldError id="unitsPerCarton-error" message={errors.unitsPerCarton} />
            </div>
          </div>
        </div>
        <div>
          <Label htmlFor="description" hint="optional">Description</Label>
          <textarea
            id="description"
            name="description"
            rows={4}
            defaultValue={values.description}
            className="w-full resize-y rounded-xl border-[1.5px] border-field-line bg-white px-4 py-3 text-[16px] outline-none focus:border-red"
            {...err("description")}
          />
          <FieldError id="description-error" message={errors.description} />
        </div>
      </Card>

      <Card>
        <h2 className="mb-1 text-[17px] font-bold text-ink">Prices</h2>
        <p className="mb-4 text-[14px] text-muted">Leave both empty to show “Enquire for price”.</p>
        <div className="grid grid-cols-2 gap-3 sm:max-w-[420px]">
          <div>
            <Label htmlFor="cartonPrice">Carton price</Label>
            <Input id="cartonPrice" name="cartonPrice" inputMode="decimal" placeholder="$" defaultValue={values.cartonPrice} {...err("cartonPrice")} />
            <FieldError id="cartonPrice-error" message={errors.cartonPrice} />
          </div>
          <div>
            <Label htmlFor="unitPrice">Unit price</Label>
            <Input id="unitPrice" name="unitPrice" inputMode="decimal" placeholder="$" defaultValue={values.unitPrice} {...err("unitPrice")} />
            <FieldError id="unitPrice-error" message={errors.unitPrice} />
          </div>
        </div>
      </Card>

      <Card>
        <fieldset {...err("departmentIds")}>
          <legend className="mb-3 text-[17px] font-bold text-ink">Departments</legend>
          <div className="grid gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            {options.departments.map((d) => (
              <label key={d.id} className="flex min-h-10 cursor-pointer items-center gap-2.5 text-[15px] text-ink">
                <input
                  type="checkbox"
                  name="departmentIds"
                  value={d.id}
                  defaultChecked={values.departmentIds.includes(d.id)}
                  className="h-5 w-5 accent-red"
                />
                {d.name}
              </label>
            ))}
          </div>
        </fieldset>
        <FieldError id="departmentIds-error" message={errors.departmentIds} />
      </Card>

      <Card>
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" name="hidden" defaultChecked={values.hidden} className="mt-0.5 h-5 w-5 accent-red" />
          <span>
            <span className="block font-bold text-ink">Hide from the website</span>
            <span className="block text-[14px] text-muted">
              The product stays here and can be shown again later.
            </span>
          </span>
        </label>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : handle ? "Save changes" : "Add product"}
        </Button>
        {handle ? <DeleteProduct handle={handle} title={initial.title} /> : null}
      </div>
    </form>
  );
}

/** Two steps, no browser dialog: "Delete" then "Yes, delete for good". */
function DeleteProduct({ handle, title }: { handle: string; title: string }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  if (!confirming) {
    return (
      <Button type="button" variant="danger" onClick={() => setConfirming(true)}>
        Delete
      </Button>
    );
  }
  return (
    <span className="flex flex-wrap items-center gap-2">
      <span className="text-[14px] text-ink">Delete {title} for good? Hiding keeps it.</span>
      <Button
        type="button"
        variant="danger"
        disabled={pending}
        onClick={async () => {
          setPending(true);
          await deleteProductAction(handle);
          window.location.assign(`/admin/products?deleted=${encodeURIComponent(title)}`);
        }}
      >
        {pending ? "Deleting…" : "Yes, delete for good"}
      </Button>
      <Button type="button" variant="secondary" onClick={() => setConfirming(false)}>
        Cancel
      </Button>
    </span>
  );
}
