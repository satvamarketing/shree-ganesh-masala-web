"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Field, Honeypot } from "@/components/forms/field";
import { estimateOrder, type OrderUnit } from "@/lib/order-estimate";
import { MAX_QUANTITY, type ListLine } from "@/lib/order-list-input";
import { orderList, useListReady, useOrderList } from "@/lib/order-list-store";
import { formatCents } from "@/lib/prices";
import { lookupOrderProducts, sendOrderListAction, type ListProduct } from "./actions";

type Sent = { number: number; name: string; email: string; copySent: boolean };

export function OrderListView({ gstNote, phone }: { gstNote: string; phone: string }) {
  const ready = useListReady();
  const lines = useOrderList();
  const [products, setProducts] = useState<Map<string, ListProduct>>(() => new Map());
  const [looked, setLooked] = useState<Set<string>>(() => new Set());
  const [removed, setRemoved] = useState(0);
  const [loadError, setLoadError] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<Sent | null>(null);

  // Names and prices are looked up fresh for every product not yet seen.
  // Any that have since been hidden or deleted leave the list, with a note.
  const missingKey = [...new Set(lines.map((l) => l.handle).filter((h) => !looked.has(h)))].sort().join("\n");
  useEffect(() => {
    if (!missingKey) return;
    const handles = missingKey.split("\n");
    let cancelled = false;
    lookupOrderProducts(handles)
      .then((found) => {
        if (cancelled) return;
        setProducts((prev) => new Map([...prev, ...found.map((p) => [p.handle, p] as const)]));
        setLooked((prev) => new Set([...prev, ...handles]));
        const gone = handles.filter((h) => !found.some((p) => p.handle === h));
        if (gone.length > 0) {
          orderList.removeProducts(gone);
          setRemoved((n) => n + gone.length);
        }
      })
      .catch(() => {
        if (!cancelled) setLoadError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [missingKey]);

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const details = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    setSending(true);
    setError(null);
    try {
      const result = await sendOrderListAction({ ...details, lines });
      if ("error" in result) {
        setError(result.error);
      } else {
        setSent({ number: result.number, name: details.name, email: details.email, copySent: result.copySent });
        orderList.clear();
        window.scrollTo({ top: 0 });
      }
    } catch {
      setError(`We could not reach the website just then. Check your connection and try again, or call us on ${phone}.`);
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-[620px] rounded-[26px] border border-line bg-white px-6 py-12 text-center">
        <div className="mb-4 text-[46px] leading-none text-ink" aria-hidden="true">
          ✓
        </div>
        <h2 className="mb-3 font-serif text-[30px] font-normal text-ink">Order list #{sent.number} sent</h2>
        <p className="mb-7 text-[16px] leading-[1.65] text-body">
          Thanks, {sent.name.split(/\s+/)[0]}.{" "}
          {sent.copySent ? `We have emailed a copy to ${sent.email} and will` : "We have your list and will"} be in
          touch with a quote.
        </p>
        <Link
          href="/range"
          className="inline-block rounded-full bg-red px-7 py-3.5 text-[14.5px] font-extrabold text-white hover:bg-red-dark"
        >
          Browse our products
        </Link>
      </div>
    );
  }

  if (!ready) return <div className="min-h-[240px]" aria-busy="true" />;

  const removedNote =
    removed > 0 ? (
      <p role="status" className="mb-5 rounded-xl border border-line bg-sand px-4 py-3 text-[14.5px] text-body">
        {removed === 1 ? "A product" : `${removed} products`} in your list {removed === 1 ? "is" : "are"} no longer on our
        website and {removed === 1 ? "was" : "were"} taken out.
      </p>
    ) : null;

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-[620px] text-center">
        {removedNote}
        <div className="rounded-[26px] border border-line bg-white px-6 py-12">
          <h2 className="mb-3 font-serif text-[28px] font-normal text-ink">Your order list is empty</h2>
          <p className="mb-7 text-[16px] leading-[1.65] text-body">
            Add products with &ldquo;Add to list&rdquo; on any product, then come back here to send them.
          </p>
          <Link
            href="/range"
            className="inline-block rounded-full bg-red px-7 py-3.5 text-[14.5px] font-extrabold text-white hover:bg-red-dark"
          >
            Browse our products
          </Link>
        </div>
      </div>
    );
  }

  const known = lines.flatMap((line) => {
    const product = products.get(line.handle);
    return product ? [{ ...line, product, unitPriceCents: product.unitPriceCents, cartonPriceCents: product.cartonPriceCents }] : [];
  });
  const estimate = estimateOrder(known);
  const loading = known.length < lines.length;

  return (
    <div className="grid items-start gap-[clamp(24px,3.4vw,44px)] lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="min-w-0">
        {removedNote}
        {loadError ? (
          <p role="alert" className="mb-5 rounded-xl border border-red/30 bg-red/5 px-4 py-3 text-[14.5px] text-red-dark">
            Some of your list could not be loaded. Check your connection and reload the page.
          </p>
        ) : null}
        <ul className="divide-y divide-line rounded-[22px] border border-line bg-white px-[clamp(16px,2.4vw,28px)]">
          {estimate.lines.map((line) => (
            <OrderLineRow key={`${line.handle}:${line.unit}`} line={line} />
          ))}
          {loading ? <li className="py-6 text-[15px] text-muted">Loading the rest of your list…</li> : null}
        </ul>
      </div>

      <div className="rounded-[22px] border border-line bg-white p-[clamp(20px,2.6vw,32px)] lg:sticky lg:top-[90px]">
        <div className="mb-1 flex items-baseline justify-between gap-4">
          <span className="text-[15px] font-bold text-ink">Estimated total</span>
          <span className="font-serif text-[30px] leading-none text-ink">
            {estimate.totalCents === null ? "On request" : formatCents(estimate.totalCents)}
          </span>
        </div>
        <p className="mb-6 text-[13.5px] leading-[1.55] text-muted">
          {estimate.totalCents === null
            ? "We will price your list when we reply."
            : estimate.onRequest > 0
              ? `For the priced products; ${estimate.onRequest} ${estimate.onRequest === 1 ? "line is" : "lines are"} price on request. ${gstNote}`.trim()
              : gstNote}
        </p>

        <h2 className="mb-4 border-t border-line pt-5 font-serif text-[24px] font-normal text-ink">Send your list</h2>
        <form noValidate onSubmit={send} className="grid gap-3">
          <Field name="name" label="Your name" required />
          <Field name="phone" label="Phone" type="tel" required />
          <Field name="email" label="Email" type="email" required />
          <Field name="business" label="Business name (optional)" />
          <Field name="suburb" label="Suburb (optional)" />
          <Field name="notes" label="Notes, e.g. delivery day (optional)" rows={3} />
          <Honeypot />
          {error ? (
            <p role="alert" className="text-[14px] font-semibold text-red">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={sending || loading}
            className="cursor-pointer rounded-full bg-red px-7 py-4 text-[15.5px] font-bold text-white transition-colors hover:bg-ink disabled:cursor-wait disabled:opacity-70"
          >
            {sending ? "Sending…" : `Send order list (${lines.length} ${lines.length === 1 ? "line" : "lines"})`}
          </button>
        </form>
      </div>
    </div>
  );
}

type Row = ListLine & { product: ListProduct; eachCents: number | null; totalCents: number | null };

function OrderLineRow({ line }: { line: Row }) {
  const p = line.product;
  return (
    <li className="flex gap-4 py-5">
      <Link
        href={`/range/${p.handle}`}
        tabIndex={-1}
        aria-hidden="true"
        className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-line bg-sand"
      >
        {p.image ? (
          <Image src={p.image} alt="" fill sizes="80px" className="object-contain p-2" />
        ) : (
          <span className="flex h-full items-center justify-center px-1 text-center text-[11px] font-bold text-muted">
            {p.brand}
          </span>
        )}
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/range/${p.handle}`} className="font-bold text-ink hover:text-red">
              {p.title}
            </Link>
            <div className="text-[13.5px] text-muted">{[p.size, p.brand].filter(Boolean).join(" · ")}</div>
          </div>
          <button
            type="button"
            onClick={() => orderList.remove(line)}
            aria-label={`Remove ${p.title} (${line.unit === "carton" ? "cartons" : "units"})`}
            className="-mt-1 -mr-2 h-9 w-9 shrink-0 cursor-pointer rounded-full text-[20px] leading-none text-muted hover:bg-sand hover:text-red"
          >
            ×
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <QuantityStepper
              value={line.quantity}
              onChange={(q) => orderList.setQuantity(line, q)}
              label={`Quantity of ${p.title}`}
            />
            <label className="sr-only-label" htmlFor={`unit-${p.handle}-${line.unit}`}>
              Cartons or units of {p.title}
            </label>
            <select
              id={`unit-${p.handle}-${line.unit}`}
              value={line.unit}
              onChange={(e) => orderList.setUnit(line, e.target.value as OrderUnit)}
              className="h-10 cursor-pointer rounded-full border-[1.5px] border-field-line bg-white px-3 text-[14px] font-semibold text-ink outline-none focus:border-red"
            >
              <option value="carton">{p.unitsPerCarton ? `Cartons of ${p.unitsPerCarton}` : "Cartons"}</option>
              <option value="unit">Units</option>
            </select>
          </div>
          <div className="text-right">
            {line.totalCents === null ? (
              <span className="text-[14px] text-muted">Price on request</span>
            ) : (
              <>
                <div className="text-[16px] font-extrabold text-ink">{formatCents(line.totalCents)}</div>
                <div className="text-[12.5px] text-muted">{formatCents(line.eachCents!)} each</div>
              </>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}

/** − [n] +, where typing a number keeps what was typed until it is a whole number. */
function QuantityStepper({ value, onChange, label }: { value: number; onChange: (q: number) => void; label: string }) {
  const [text, setText] = useState(String(value));
  const [shown, setShown] = useState(value);
  if (shown !== value) {
    // The list changed elsewhere (a button, another tab): show the new value.
    setShown(value);
    setText(String(value));
  }
  const id = `qty-${label.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <div className="flex items-center rounded-full border-[1.5px] border-field-line bg-white">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, value - 1))}
        disabled={value <= 1}
        aria-label={`One fewer: ${label}`}
        className="h-10 w-9 cursor-pointer rounded-l-full text-[18px] font-bold text-ink hover:text-red disabled:cursor-default disabled:text-line-deep"
      >
        −
      </button>
      <label htmlFor={id} className="sr-only-label">
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={1}
        max={MAX_QUANTITY}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          const n = Number(e.target.value);
          if (Number.isInteger(n) && n >= 1) onChange(Math.min(MAX_QUANTITY, n));
        }}
        onBlur={() => setText(String(value))}
        className="h-10 w-12 [appearance:textfield] bg-transparent text-center text-[15.5px] font-bold text-ink outline-none [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button
        type="button"
        onClick={() => onChange(Math.min(MAX_QUANTITY, value + 1))}
        aria-label={`One more: ${label}`}
        className="h-10 w-9 cursor-pointer rounded-r-full text-[18px] font-bold text-ink hover:text-red"
      >
        +
      </button>
    </div>
  );
}
