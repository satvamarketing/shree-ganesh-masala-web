"use client";

import { useState } from "react";
import { PhotoField } from "@/components/admin/photo-field";
import { Button, Card, Input, Label, Notice } from "@/components/admin/ui";
import { BANNER_ALT_MAX, BANNER_MAX } from "@/lib/banner-input";
import type { LinkOptions } from "@/lib/link-options";
import { bannerUploadTargetAction, saveBannersAction } from "./actions";

type Row = { key: string; imageUrl: string; alt: string; href: string };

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
 * Every banner at once, in slider order. Pictures upload straight away but
 * reach the website only on Save, with the rest of the slider (spec: Server
 * Actions are called directly, never as form actions).
 */
export function BannerEditor({
  initial,
  links,
}: {
  initial: { id: string; imageUrl: string; alt: string; href: string }[];
  links: LinkOptions;
}) {
  const [rows, setRows] = useState<Row[]>(initial.map((b) => ({ key: b.id, imageUrl: b.imageUrl, alt: b.alt, href: b.href })));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const change = (key: string, patch: Partial<Row>) => {
    setRows((now) => now.map((r) => (r.key === key ? { ...r, ...patch } : r)));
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
    setFailed(false);
    try {
      const result = await saveBannersAction(rows.map(({ imageUrl, alt, href }) => ({ imageUrl, alt, href })));
      setErrors(result.errors ?? {});
      setSaved(!result.errors);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }

  const problems = Object.keys(errors).filter((k) => k !== "form").length;
  return (
    <form onSubmit={save} className="grid grid-cols-1 gap-5" noValidate>
      {errors.form ? <Notice tone="error">{errors.form}</Notice> : null}
      {problems > 0 ? (
        <Notice tone="error">Please fix the {problems === 1 ? "problem" : "problems"} below, then save again.</Notice>
      ) : null}
      {rows.length === 0 ? (
        <Card>
          <p className="text-[15px] text-body">No banners: the home page opens straight on its benefits strip.</p>
        </Card>
      ) : null}

      <ol className="grid grid-cols-1 gap-3">
        {rows.map((row, i) => {
          const err = (field: string) =>
            errors[`${i}.${field}`] ? { "aria-invalid": true, "aria-describedby": `b${i}-${field}-error` } : {};
          return (
            <li key={row.key}>
              <Card className="grid gap-4 !p-4 sm:!p-5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[15px] font-bold text-ink">Banner {i + 1}</span>
                  <span className="ml-auto flex gap-2">
                    <button type="button" className={small} disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move banner ${i + 1} up`}>↑</button>
                    <button type="button" className={small} disabled={i === rows.length - 1} onClick={() => move(i, 1)} aria-label={`Move banner ${i + 1} down`}>↓</button>
                    <button
                      type="button"
                      className={`${small} hover:border-red hover:text-red`}
                      onClick={() => (setRows(rows.filter((r) => r.key !== row.key)), setErrors({}), setSaved(false))}
                      aria-label={`Remove banner ${i + 1}`}
                    >
                      ✕
                    </button>
                  </span>
                </div>
                <PhotoField
                  bare
                  shape="banner"
                  heading={`Banner ${i + 1} picture`}
                  imageUrl={row.imageUrl || null}
                  alt={row.alt}
                  getTarget={bannerUploadTargetAction}
                  save={async (url) => {
                    if (url) change(row.key, { imageUrl: url });
                    return {};
                  }}
                  removable={false}
                  emptyText="No picture yet"
                  savedText="Uploaded. Save changes to put it on the website."
                />
                <FieldError id={`b${i}-imageUrl-error`} message={errors[`${i}.imageUrl`]} />
                <div>
                  <Label htmlFor={`b${i}-alt`} hint="what the picture shows, for people who cannot see it">
                    Description
                  </Label>
                  <Input
                    id={`b${i}-alt`}
                    value={row.alt}
                    maxLength={BANNER_ALT_MAX + 20}
                    onChange={(e) => change(row.key, { alt: e.target.value })}
                    {...err("alt")}
                  />
                  <FieldError id={`b${i}-alt-error`} message={errors[`${i}.alt`]} />
                </div>
                <div className="max-w-[420px]">
                  <Label htmlFor={`b${i}-href`}>Links to</Label>
                  <select id={`b${i}-href`} value={row.href} onChange={(e) => change(row.key, { href: e.target.value })} className={select} {...err("href")}>
                    <option value="">No link</option>
                    <optgroup label="Pages">
                      {links.pages.map((o) => <option key={o.href} value={o.href}>{o.label}</option>)}
                    </optgroup>
                    <optgroup label="Departments">
                      {links.departments.map((o) => <option key={o.href} value={o.href}>{o.label}</option>)}
                    </optgroup>
                  </select>
                  <FieldError id={`b${i}-href-error`} message={errors[`${i}.href`]} />
                </div>
              </Card>
            </li>
          );
        })}
      </ol>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="secondary"
          disabled={rows.length >= BANNER_MAX}
          onClick={() => (setRows([...rows, { key: `new-${nextKey++}`, imageUrl: "", alt: "", href: "" }]), setSaved(false))}
        >
          Add banner
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save changes"}
        </Button>
        {saved ? <Notice tone="success">Saved. The home page shows the new banners now.</Notice> : null}
        {failed ? <Notice tone="error">Could not save. Check your connection and try again.</Notice> : null}
      </div>
    </form>
  );
}
