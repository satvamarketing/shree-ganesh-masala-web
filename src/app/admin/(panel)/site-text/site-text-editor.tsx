"use client";

import { useState } from "react";
import { Button, Card, Label, Notice } from "@/components/admin/ui";
import { hardLimit, type SiteTextEntry } from "@/lib/site-text";
import { saveSiteTextAction } from "./actions";

type Entry = SiteTextEntry & { current: string };

const field =
  "w-full rounded-xl border-[1.5px] border-field-line bg-white px-4 py-3 text-[16px] text-ink outline-none transition-colors focus:border-red";

/**
 * One page's texts, by section. Only fields staff change are sent, by a
 * plain call (spec: Server Actions are never form actions).
 */
export function SiteTextEditor({ publicPath, entries }: { publicPath: string; entries: Entry[] }) {
  // What the website shows now, and what is typed in the boxes.
  const [saved, setSaved] = useState(() => Object.fromEntries(entries.map((e) => [e.id, e.current])));
  const [values, setValues] = useState(saved);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<"saved" | "failed" | null>(null);

  const changed = entries.filter((e) => values[e.id] !== saved[e.id]);
  const sections = [...new Set(entries.map((e) => e.section))];

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (changed.length === 0) return;
    setPending(true);
    setNotice(null);
    try {
      const result = await saveSiteTextAction(Object.fromEntries(changed.map((e) => [e.id, values[e.id]])));
      if (result.errors) {
        setErrors(result.errors);
      } else {
        // The server tidies spacing; show the boxes as they were stored.
        const tidy = Object.fromEntries(changed.map((e) => [e.id, values[e.id].replace(/\s+/g, " ").trim()]));
        setSaved({ ...saved, ...tidy });
        setValues({ ...values, ...tidy });
        setErrors({});
        setNotice("saved");
      }
    } catch {
      setNotice("failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={save} noValidate className="grid grid-cols-1 gap-4">
      {Object.keys(errors).length > 0 ? <Notice tone="error">Please fix the problems below, then save again.</Notice> : null}

      {sections.map((section) => (
        <Card key={section}>
          <h2 className="mb-4 text-[17px] font-bold text-ink">{section}</h2>
          <div className="grid gap-5">
            {entries
              .filter((e) => e.section === section)
              .map((e) => {
                const value = values[e.id];
                const length = value.replace(/\s+/g, " ").trim().length;
                const over = length > e.max;
                const tooLong = length > hardLimit(e);
                const id = `text-${e.id}`;
                const describedBy = [`${id}-count`, errors[e.id] ? `${id}-error` : ""].filter(Boolean).join(" ");
                const input = {
                  id,
                  value,
                  onChange: (ev: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                    setValues({ ...values, [e.id]: ev.target.value });
                    setNotice(null);
                  },
                  "aria-invalid": errors[e.id] || tooLong ? true : undefined,
                  "aria-describedby": describedBy,
                  className: `${field} ${tooLong ? "border-red" : ""}`,
                };
                return (
                  <div key={e.id}>
                    <Label htmlFor={id}>{e.label}</Label>
                    {e.long ? (
                      // Grows to fit its text where the browser can (field-sizing); otherwise a fixed height.
                      <textarea rows={Math.min(6, Math.ceil(e.max / 70) + 1)} {...input} className={`${input.className} [field-sizing:content] min-h-24`} />
                    ) : (
                      <input type="text" {...input} />
                    )}
                    <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <p id={`${id}-count`} className={`text-[13.5px] ${tooLong ? "font-bold text-red" : over ? "text-red-dark" : "text-muted"}`}>
                        {length} of {e.max} characters
                        {tooLong ? ": too long to save" : over ? ": longer than recommended, check the page still looks right" : ""}
                      </p>
                      {value !== e.original ? (
                        <button
                          type="button"
                          onClick={() => setValues({ ...values, [e.id]: e.original })}
                          title={e.original}
                          className="cursor-pointer text-[13.5px] font-bold text-red hover:text-red-dark"
                        >
                          Put back the original
                        </button>
                      ) : null}
                    </div>
                    {errors[e.id] ? (
                      <p id={`${id}-error`} className="mt-1 text-[14px] font-semibold text-red">
                        {errors[e.id]}
                      </p>
                    ) : null}
                  </div>
                );
              })}
          </div>
        </Card>
      ))}

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-3 border-t border-line bg-sand/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
        <Button type="submit" disabled={pending || changed.length === 0}>
          {pending ? "Saving…" : changed.length === 0 ? "No changes" : `Save ${changed.length} ${changed.length === 1 ? "change" : "changes"}`}
        </Button>
        {notice === "saved" ? <Notice tone="success">Saved. The website shows the new text now.</Notice> : null}
        {notice === "failed" ? <Notice tone="error">Could not save. Check your connection and try again.</Notice> : null}
        <a href={publicPath} target="_blank" rel="noopener" className="ml-auto text-[14px] font-bold text-red hover:text-red-dark">
          See it on the website ↗
        </a>
      </div>
    </form>
  );
}
