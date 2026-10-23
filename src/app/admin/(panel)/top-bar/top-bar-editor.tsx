"use client";

import { useState } from "react";
import { Button, Card, Input, Label, Notice } from "@/components/admin/ui";
import { TopBarRotator } from "@/components/top-bar-rotator";
import { TOP_BAR_ICONS } from "@/lib/top-bar-icons";
import { TOP_BAR_LABEL_MAX, TOP_BAR_MAX_MESSAGES } from "@/lib/top-bar-input";
import type { LinkOption } from "@/lib/top-bar-store";
import { saveTopBarAction } from "./actions";

type Row = { key: string; label: string; href: string; icon: string };

const select =
  "w-full rounded-xl border-[1.5px] border-field-line bg-white px-3 py-3 text-[16px] outline-none focus:border-red";
const small =
  "flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-line-deep bg-white text-[16px] text-ink hover:border-ink disabled:cursor-not-allowed disabled:opacity-35";

function FieldError({ message, id }: { message?: string; id: string }) {
  return message ? (
    <p id={id} className="mt-1.5 text-[14px] font-semibold text-red">
      {message}
    </p>
  ) : null;
}

let nextKey = 0;

/**
 * Every message at once, with a live preview of the bar above them. Saved
 * whole by a plain call (spec: Server Actions are never form actions).
 */
export function TopBarEditor({
  initial,
  links,
}: {
  initial: { id: string; label: string; href: string; icon: string }[];
  links: { pages: LinkOption[]; departments: LinkOption[] };
}) {
  const [rows, setRows] = useState<Row[]>(initial.map((m) => ({ key: m.id, label: m.label, href: m.href, icon: m.icon })));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const change = (index: number, patch: Partial<Row>) => {
    setRows(rows.map((r, i) => (i === index ? { ...r, ...patch } : r)));
    setSaved(false);
  };
  const move = (index: number, direction: -1 | 1) => {
    const next = [...rows];
    [next[index], next[index + direction]] = [next[index + direction], next[index]];
    setRows(next);
    setErrors({});
    setSaved(false);
  };

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    const result = await saveTopBarAction(rows.map(({ label, href, icon }) => ({ label, href, icon })));
    setSaving(false);
    setErrors(result.errors ?? {});
    setSaved(!result.errors);
  }

  const problems = Object.keys(errors).filter((k) => k !== "form").length;
  return (
    <form onSubmit={save} className="grid grid-cols-1 gap-5" noValidate>
      <div>
        <div className="mb-2 text-[14px] font-bold text-ink">Preview</div>
        <div className="overflow-hidden rounded-xl border border-line">
          {rows.length > 0 ? (
            <TopBarRotator messages={rows.filter((r) => r.label.trim())} />
          ) : (
            <p className="bg-sand px-4 py-2.5 text-[14px] text-muted">No messages: the website shows no top bar.</p>
          )}
        </div>
      </div>

      {errors.form ? <Notice tone="error">{errors.form}</Notice> : null}
      {problems > 0 ? (
        <Notice tone="error">Please fix the {problems === 1 ? "problem" : "problems"} below, then save again.</Notice>
      ) : null}
      {saved ? <Notice tone="success">Saved. The website shows the new top bar now.</Notice> : null}

      <ol className="grid grid-cols-1 gap-3">
        {rows.map((row, i) => {
          const err = (field: string) =>
            errors[`${i}.${field}`] ? { "aria-invalid": true, "aria-describedby": `m${i}-${field}-error` } : {};
          const Icon = TOP_BAR_ICONS[row.icon]?.Icon;
          return (
            <li key={row.key}>
              <Card className="grid gap-4 !p-4 sm:!p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[15px] font-bold text-ink">Message {i + 1}</span>
                  <span className="ml-auto flex gap-2">
                    <button type="button" className={small} disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move message ${i + 1} up`}>↑</button>
                    <button type="button" className={small} disabled={i === rows.length - 1} onClick={() => move(i, 1)} aria-label={`Move message ${i + 1} down`}>↓</button>
                    <button
                      type="button"
                      className={`${small} hover:border-red hover:text-red`}
                      onClick={() => (setRows(rows.filter((_, j) => j !== i)), setErrors({}), setSaved(false))}
                      aria-label={`Remove message ${i + 1}`}
                    >
                      ✕
                    </button>
                  </span>
                </div>
                <div>
                  <Label htmlFor={`m${i}-label`} hint={`${row.label.trim().length} of ${TOP_BAR_LABEL_MAX}`}>Message</Label>
                  <Input
                    id={`m${i}-label`}
                    value={row.label}
                    maxLength={TOP_BAR_LABEL_MAX + 10}
                    onChange={(e) => change(i, { label: e.target.value })}
                    {...err("label")}
                  />
                  <FieldError id={`m${i}-label-error`} message={errors[`${i}.label`]} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor={`m${i}-icon`}>Icon</Label>
                    <div className="flex items-center gap-3">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-deeper text-white">
                        {Icon ? <Icon size={18} aria-hidden="true" /> : null}
                      </span>
                      <select id={`m${i}-icon`} value={row.icon} onChange={(e) => change(i, { icon: e.target.value })} className={select} {...err("icon")}>
                        <option value="">No icon</option>
                        {Object.entries(TOP_BAR_ICONS).map(([name, { label }]) => (
                          <option key={name} value={name}>{label}</option>
                        ))}
                      </select>
                    </div>
                    <FieldError id={`m${i}-icon-error`} message={errors[`${i}.icon`]} />
                  </div>
                  <div>
                    <Label htmlFor={`m${i}-href`}>Links to</Label>
                    <select id={`m${i}-href`} value={row.href} onChange={(e) => change(i, { href: e.target.value })} className={select} {...err("href")}>
                      <option value="">No link</option>
                      <optgroup label="Pages">
                        {links.pages.map((o) => <option key={o.href} value={o.href}>{o.label}</option>)}
                      </optgroup>
                      <optgroup label="Departments">
                        {links.departments.map((o) => <option key={o.href} value={o.href}>{o.label}</option>)}
                      </optgroup>
                    </select>
                    <FieldError id={`m${i}-href-error`} message={errors[`${i}.href`]} />
                  </div>
                </div>
              </Card>
            </li>
          );
        })}
      </ol>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save top bar"}</Button>
        <Button
          type="button"
          variant="secondary"
          disabled={rows.length >= TOP_BAR_MAX_MESSAGES}
          onClick={() => (setRows([...rows, { key: `new-${nextKey++}`, label: "", href: "", icon: "" }]), setSaved(false))}
        >
          {rows.length >= TOP_BAR_MAX_MESSAGES ? `Up to ${TOP_BAR_MAX_MESSAGES} messages` : "Add a message"}
        </Button>
      </div>
    </form>
  );
}
