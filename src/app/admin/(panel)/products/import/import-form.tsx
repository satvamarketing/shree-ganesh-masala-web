"use client";

import { useRef, useState } from "react";
import { Button, Card, Notice } from "@/components/admin/ui";
import { applyImportAction, type ImportPreview, previewImportAction } from "./actions";

export function ImportForm() {
  const form = useRef<HTMLFormElement>(null);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [message, setMessage] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const [busy, setBusy] = useState<"checking" | "saving" | null>(null);

  async function check() {
    setMessage(null);
    setPreview(null);
    setBusy("checking");
    const result = await previewImportAction(new FormData(form.current!));
    setBusy(null);
    if ("error" in result) return setMessage({ tone: "error", text: result.error });
    setPreview(result);
  }

  async function save() {
    if (!preview) return;
    setBusy("saving");
    const data = new FormData(form.current!);
    data.set("fingerprint", preview.fingerprint);
    const result = await applyImportAction(data);
    setBusy(null);
    if ("error" in result) return setMessage({ tone: "error", text: result.error });
    setPreview(null);
    form.current!.reset();
    setMessage({ tone: "success", text: `Saved ${result.saved} ${result.saved === 1 ? "product" : "products"}. The website shows the changes now.` });
  }

  return (
    <div className="grid gap-5">
      <Card>
        <form ref={form} onSubmit={(e) => (e.preventDefault(), check())} className="flex flex-wrap items-center gap-3">
          <label htmlFor="sheet" className="sr-only-label">Excel file</label>
          <input
            id="sheet"
            name="file"
            type="file"
            accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            onChange={() => (setPreview(null), setMessage(null))}
            className="min-w-0 flex-1 text-[15px] file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-sand file:px-4 file:py-2.5 file:font-bold file:text-ink"
          />
          <Button type="submit" disabled={busy !== null}>
            {busy === "checking" ? "Checking…" : "Check the file"}
          </Button>
        </form>
      </Card>

      {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}

      {preview && preview.errors.length > 0 ? (
        <Card>
          <h2 className="mb-1 text-[17px] font-bold text-red-dark">
            {preview.errors.length} {preview.errors.length === 1 ? "problem" : "problems"}. Nothing will be saved.
          </h2>
          <p className="mb-4 text-[14px] text-muted">Fix these in the file, then check it again.</p>
          <ul className="grid gap-2 text-[15px]">
            {preview.errors.map((e, i) => (
              <li key={i} className="rounded-lg bg-red/5 px-3 py-2 text-ink">
                {e.row ? <strong>Row {e.row}: </strong> : null}
                {e.message}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {preview && preview.errors.length === 0 ? (
        preview.changeCount === 0 ? (
          <Notice tone="info">This file changes nothing.</Notice>
        ) : (
          <Card>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[17px] font-bold text-ink">
                {preview.changeCount} {preview.changeCount === 1 ? "product" : "products"} will change
              </h2>
              <Button type="button" onClick={save} disabled={busy !== null}>
                {busy === "saving" ? "Saving…" : `Save ${preview.changeCount} ${preview.changeCount === 1 ? "change" : "changes"}`}
              </Button>
            </div>
            <ul className="divide-y divide-line">
              {preview.changes.map((c) => (
                <li key={c.handle} className="py-3">
                  <div className="mb-1 text-[14px] font-bold text-ink">
                    {c.handle} <span className="font-normal text-muted">· row {c.row}</span>
                  </div>
                  <ul className="grid gap-0.5 text-[14px]">
                    {c.diffs.map((d) => (
                      <li key={d.field} className="break-words">
                        <span className="text-muted">{d.field}:</span> {d.from} → <strong>{d.to}</strong>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
            {preview.changeCount > preview.changes.length ? (
              <p className="mt-3 text-[14px] text-muted">
                …and {preview.changeCount - preview.changes.length} more, all saved together.
              </p>
            ) : null}
          </Card>
        )
      ) : null}
    </div>
  );
}
