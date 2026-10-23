"use client";

import { useSyncExternalStore } from "react";
import type { OrderUnit } from "@/lib/order-estimate";
import { isListLine, MAX_LINES, MAX_QUANTITY, type ListLine } from "@/lib/order-list-input";

/**
 * The visitor's order list (spec: Order list), kept in this browser's local
 * storage until it is sent; there are no customer accounts. Lines are keyed
 * by product and unit, so 2 cartons and 6 units of one product are two lines.
 * Only handles, units and quantities are kept: names and prices are looked up
 * fresh when the list is shown, and again by the server when it is sent.
 */

const KEY = "shree-ganesh-order-list";
const EMPTY: ListLine[] = [];

let lines: ListLine[] | null = null;
const listeners = new Set<() => void>();

function load(): ListLine[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as { lines?: unknown } | null;
    return Array.isArray(saved?.lines) ? saved.lines.filter(isListLine).slice(0, MAX_LINES) : EMPTY;
  } catch {
    // Storage blocked or unreadable: start empty rather than fail.
    return EMPTY;
  }
}

function current(): ListLine[] {
  if (lines === null) lines = load();
  return lines;
}

function save(next: ListLine[]) {
  lines = next;
  try {
    localStorage.setItem(KEY, JSON.stringify({ lines: next }));
  } catch {
    // Kept in memory for this visit only.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Another tab changed the list.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return;
    lines = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** The list; empty during server rendering and hydration. */
export function useOrderList(): ListLine[] {
  return useSyncExternalStore(subscribe, current, () => EMPTY);
}

const noop = () => () => {};
/** False until the list can be read, so nothing flashes "empty" first. */
export function useListReady(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}

const clamp = (quantity: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.trunc(quantity) || 1));
const same = (a: { handle: string; unit: OrderUnit }, b: { handle: string; unit: OrderUnit }) =>
  a.handle === b.handle && a.unit === b.unit;

export const orderList = {
  /** Adds to the line for this product and unit, or starts one. False when the list is full. */
  add(handle: string, unit: OrderUnit, quantity: number): boolean {
    const list = current();
    if (list.some((l) => same(l, { handle, unit }))) {
      save(list.map((l) => (same(l, { handle, unit }) ? { ...l, quantity: clamp(l.quantity + quantity) } : l)));
      return true;
    }
    if (list.length >= MAX_LINES) return false;
    save([...list, { handle, unit, quantity: clamp(quantity) }]);
    return true;
  },
  setQuantity(line: ListLine, quantity: number) {
    save(current().map((l) => (same(l, line) ? { ...l, quantity: clamp(quantity) } : l)));
  },
  /** Switching to a unit the product already has a line for joins the two. */
  setUnit(line: ListLine, unit: OrderUnit) {
    const list = current();
    const target = { handle: line.handle, unit };
    if (list.some((l) => same(l, target))) {
      save(
        list
          .filter((l) => !same(l, line))
          .map((l) => (same(l, target) ? { ...l, quantity: clamp(l.quantity + line.quantity) } : l)),
      );
    } else {
      save(list.map((l) => (same(l, line) ? { ...l, unit } : l)));
    }
  },
  remove(line: ListLine) {
    save(current().filter((l) => !same(l, line)));
  },
  removeProducts(handles: string[]) {
    save(current().filter((l) => !handles.includes(l.handle)));
  },
  clear() {
    save(EMPTY);
  },
};
