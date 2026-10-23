"use client";

import Link from "next/link";
import { useState } from "react";
import { quantityText } from "@/lib/enquiry-kinds";
import type { OrderUnit } from "@/lib/order-estimate";
import { MAX_QUANTITY } from "@/lib/order-list-input";
import { orderList, useOrderList } from "@/lib/order-list-store";

/** A product card's button: adds one of the usual unit, then links to the list. */
export function AddToListButton({ handle, title, unit }: { handle: string; title: string; unit: OrderUnit }) {
  const inList = useOrderList().some((l) => l.handle === handle);
  if (inList) {
    return (
      <Link href="/order-list" className="text-[13.5px] font-bold text-ink hover:text-red">
        ✓ In your list
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={() => orderList.add(handle, unit, 1)}
      aria-label={`Add ${title} to your order list`}
      className="-my-1.5 cursor-pointer rounded-full border-[1.5px] border-line-deep bg-white px-3 py-1.5 text-[13px] font-bold text-ink transition-colors hover:border-ink"
    >
      + Add to list
    </button>
  );
}

/** The product page's quantity, unit and "Add to order list". */
export function AddToListForm({
  handle,
  unitsPerCarton,
  unit: initialUnit,
}: {
  handle: string;
  unitsPerCarton: number | null;
  unit: OrderUnit;
}) {
  const lines = useOrderList().filter((l) => l.handle === handle);
  const [unit, setUnit] = useState(initialUnit);
  const [quantity, setQuantity] = useState(1);
  const [full, setFull] = useState(false);

  const step = (by: number) => setQuantity((q) => Math.min(MAX_QUANTITY, Math.max(1, q + by)));

  return (
    <div className="mb-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setFull(!orderList.add(handle, unit, quantity));
        }}
        className="flex flex-wrap items-center gap-3"
      >
        <div className="flex items-center rounded-full border-[1.5px] border-field-line bg-white">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="One fewer"
            className="h-12 w-11 cursor-pointer rounded-l-full text-[20px] font-bold text-ink hover:text-red"
          >
            −
          </button>
          <label htmlFor="add-quantity" className="sr-only-label">
            Quantity
          </label>
          <input
            id="add-quantity"
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_QUANTITY}
            value={quantity}
            onChange={(e) => setQuantity(Math.min(MAX_QUANTITY, Math.max(1, Math.trunc(Number(e.target.value)) || 1)))}
            className="h-12 w-14 [appearance:textfield] bg-transparent text-center text-[17px] font-bold text-ink outline-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="One more"
            className="h-12 w-11 cursor-pointer rounded-r-full text-[20px] font-bold text-ink hover:text-red"
          >
            +
          </button>
        </div>
        <label htmlFor="add-unit" className="sr-only-label">
          Cartons or units
        </label>
        <select
          id="add-unit"
          value={unit}
          onChange={(e) => setUnit(e.target.value as OrderUnit)}
          className="h-12 cursor-pointer rounded-full border-[1.5px] border-field-line bg-white px-4 text-[15px] font-semibold text-ink outline-none focus:border-red"
        >
          <option value="carton">{unitsPerCarton ? `Cartons of ${unitsPerCarton}` : "Cartons"}</option>
          <option value="unit">Single units</option>
        </select>
        <button
          type="submit"
          className="h-12 cursor-pointer rounded-full bg-red px-7 text-[14.5px] font-extrabold tracking-[0.4px] text-white transition-colors hover:bg-red-dark"
        >
          Add to order list
        </button>
      </form>
      <div aria-live="polite" className="mt-3 text-[14.5px] text-body">
        {full ? (
          <span className="font-semibold text-red">Your order list is full. Send it, then start another.</span>
        ) : lines.length > 0 ? (
          <span>
            In your list: {lines.map((l) => quantityText({ ...l, unitsPerCarton })).join(" and ")}.{" "}
            <Link href="/order-list" className="font-bold text-red hover:text-red-dark">
              View order list →
            </Link>
          </span>
        ) : null}
      </div>
    </div>
  );
}
