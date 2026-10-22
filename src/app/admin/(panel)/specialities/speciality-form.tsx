"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button, Card, Input, Label, Notice } from "@/components/admin/ui";
import { MAX_ROW_PRODUCTS } from "@/lib/speciality-input";
import type { RowProduct } from "@/lib/speciality-store";
import { deleteSpecialityRowAction, findRowProductsAction, saveSpecialityRowAction } from "./actions";

type Initial = { title: string; blurb: string; departmentId: string | null; products: RowProduct[] };

function FieldError({ message, id }: { message?: string; id: string }) {
  return message ? (
    <p id={id} className="mt-1.5 text-[14px] font-semibold text-red">
      {message}
    </p>
  ) : null;
}

const small =
  "flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-line-deep bg-white text-[16px] text-ink hover:border-ink disabled:cursor-not-allowed disabled:opacity-35";

function Thumb({ product }: { product: RowProduct }) {
  return (
    <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-line bg-sand">
      {product.imageUrl ? (
        <Image src={product.imageUrl} alt="" fill sizes="48px" className="object-contain p-1" />
      ) : null}
    </span>
  );
}

function Name({ product }: { product: RowProduct }) {
  return (
    // At least 140px: on a phone the buttons wrap onto their own line instead.
    <span className="min-w-[140px] flex-1">
      <span className="line-clamp-2 text-[15px] font-bold text-ink">{product.title}</span>
      <span className="block text-[13px] text-muted">
        {[product.size, product.hidden ? "Hidden on the site, so not shown" : null].filter(Boolean).join(" · ") || " "}
      </span>
    </span>
  );
}

/**
 * One home page speciality row: its words, its "View all" link, and its
 * products in order. Inputs are controlled and saving is a plain call, not a
 * form action, so React's reset-after-action never clears the product list.
 */
export function SpecialityForm({
  id,
  departments,
  initial,
}: {
  id: string | null;
  departments: { id: string; name: string }[];
  initial: Initial;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initial.title);
  const [blurb, setBlurb] = useState(initial.blurb);
  const [departmentId, setDepartmentId] = useState(initial.departmentId ?? "");
  const [products, setProducts] = useState(initial.products);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<RowProduct[]>([]);
  const [searching, setSearching] = useState(false);

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef("");

  // Search as staff type, a moment after they pause; only the newest answer counts.
  function search(value: string) {
    setQuery(value);
    clearTimeout(timer.current);
    const q = value.trim();
    latest.current = q;
    if (q.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    timer.current = setTimeout(async () => {
      const found = await findRowProductsAction(q);
      if (latest.current !== q) return;
      setResults(found);
      setSearching(false);
    }, 250);
  }

  const edited = () => setSaved(false);
  const inRow = new Set(products.map((p) => p.id));
  const full = products.length >= MAX_ROW_PRODUCTS;

  function move(index: number, direction: -1 | 1) {
    const next = [...products];
    [next[index], next[index + direction]] = [next[index + direction], next[index]];
    setProducts(next);
    edited();
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setSaved(false);
    const form = new FormData();
    form.set("title", title);
    form.set("blurb", blurb);
    form.set("departmentId", departmentId);
    for (const p of products) form.append("productIds", p.id);
    const result = await saveSpecialityRowAction(id, form);
    setSaving(false);
    if ("errors" in result) return setErrors(result.errors);
    setErrors({});
    if (!id) return router.push(`/admin/specialities/${result.id}?created=1`);
    setSaved(true);
    // The fields are this form's own state; this only brings the page heading
    // up to date after a rename (an action's re-render does not always land).
    router.refresh();
  }

  const err = (name: string) => (errors[name] ? { "aria-invalid": true, "aria-describedby": `${name}-error` } : {});
  const problems = Object.keys(errors).filter((k) => k !== "form").length;

  return (
    // grid-cols-1 is minmax(0, 1fr): the column may not grow past the screen.
    <form onSubmit={save} className="grid grid-cols-1 gap-5" noValidate>
      {errors.form ? <Notice tone="error">{errors.form}</Notice> : null}
      {problems > 0 ? (
        <Notice tone="error">Please fix the {problems === 1 ? "problem" : "problems"} below, then save again.</Notice>
      ) : null}
      {saved ? <Notice tone="success">Saved. The home page shows the change now.</Notice> : null}

      <Card className="grid gap-5">
        <div>
          <Label htmlFor="title">Title</Label>
          <Input id="title" value={title} onChange={(e) => (setTitle(e.target.value), edited())} maxLength={60} {...err("title")} />
          <FieldError id="title-error" message={errors.title} />
        </div>
        <div>
          <Label htmlFor="blurb" hint="the line under the title">Subtitle</Label>
          <Input id="blurb" value={blurb} onChange={(e) => (setBlurb(e.target.value), edited())} maxLength={200} {...err("blurb")} />
          <FieldError id="blurb-error" message={errors.blurb} />
        </div>
        <div>
          <Label htmlFor="departmentId" hint="where the row's “View all” link goes">View all</Label>
          <select
            id="departmentId"
            value={departmentId}
            onChange={(e) => (setDepartmentId(e.target.value), edited())}
            className="w-full rounded-xl border-[1.5px] border-field-line bg-white px-3 py-3 text-[16px] outline-none focus:border-red"
          >
            <option value="">No “View all” link</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>
      </Card>

      <Card>
        <h2 className="mb-1 text-[17px] font-bold text-ink">Products in this row</h2>
        <p className="mb-4 text-[14px] text-muted">
          {products.length === 0
            ? "None yet, so the home page shows “Coming soon” with an Enquire button."
            : `${products.length} of up to ${MAX_ROW_PRODUCTS}, in the order visitors swipe through them.`}
        </p>
        <FieldError id="products-error" message={errors.products} />

        {products.length > 0 ? (
          <ol className="mb-5 grid grid-cols-1 gap-2">
            {products.map((p, i) => (
              <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-line px-3 py-2">
                <span className="w-6 shrink-0 text-center text-[14px] font-bold text-muted">{i + 1}</span>
                <Thumb product={p} />
                <Name product={p} />
                <span className="ml-auto flex gap-2">
                  <button type="button" className={small} disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${p.title} up`}>↑</button>
                  <button type="button" className={small} disabled={i === products.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${p.title} down`}>↓</button>
                  <button
                    type="button"
                    className={`${small} hover:border-red hover:text-red`}
                    onClick={() => (setProducts(products.filter((x) => x.id !== p.id)), edited())}
                    aria-label={`Remove ${p.title} from the row`}
                  >
                    ✕
                  </button>
                </span>
              </li>
            ))}
          </ol>
        ) : null}

        <Label htmlFor="product-search" hint={full ? "the row is full" : undefined}>Add a product</Label>
        <Input
          id="product-search"
          type="search"
          placeholder="Type part of a product name"
          value={query}
          onChange={(e) => search(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
          disabled={full}
          autoComplete="off"
        />
        {query.trim().length >= 2 ? (
          <ul className="mt-2 grid grid-cols-1 gap-1.5" aria-live="polite">
            {!searching && results.length === 0 ? (
              <li className="px-1 py-2 text-[14px] text-muted">No product matches &ldquo;{query.trim()}&rdquo;.</li>
            ) : null}
            {results.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl bg-sand/60 px-3 py-2">
                <Thumb product={p} />
                <Name product={p} />
                <Button
                  type="button"
                  variant="secondary"
                  disabled={inRow.has(p.id) || full}
                  onClick={() => (setProducts([...products, p]), edited())}
                  aria-label={inRow.has(p.id) ? `${p.title} is in the row` : `Add ${p.title}`}
                >
                  {inRow.has(p.id) ? "Added" : "Add"}
                </Button>
              </li>
            ))}
          </ul>
        ) : null}
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : id ? "Save row" : "Add row"}
        </Button>
        {id ? <DeleteRow id={id} title={initial.title} /> : null}
      </div>
    </form>
  );
}

function DeleteRow({ id, title }: { id: string; title: string }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  if (!confirming) {
    return (
      <Button type="button" variant="danger" onClick={() => setConfirming(true)}>
        Remove row
      </Button>
    );
  }
  return (
    <span className="flex flex-wrap items-center gap-2">
      <span className="text-[14px] text-ink">Remove {title} from the home page? The products stay.</span>
      <Button
        type="button"
        variant="danger"
        disabled={pending}
        onClick={async () => {
          setPending(true);
          await deleteSpecialityRowAction(id);
          // Not a redirect from the action: see deleteProductAction.
          window.location.assign(`/admin/specialities?deleted=${encodeURIComponent(title)}`);
        }}
      >
        {pending ? "Removing…" : "Yes, remove"}
      </Button>
      <Button type="button" variant="secondary" onClick={() => setConfirming(false)}>
        Cancel
      </Button>
    </span>
  );
}
