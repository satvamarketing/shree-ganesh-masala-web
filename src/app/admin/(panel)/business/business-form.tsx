"use client";

import { useState } from "react";
import { Button, Card, Input, Label, Notice } from "@/components/admin/ui";
import { type BusinessRow, DAYS, type DayKey, describeHours } from "@/lib/business";
import { type BusinessErrors, STATES } from "@/lib/business-input";
import { saveBusinessAction } from "./actions";

function FieldError({ message, id }: { message?: string; id: string }) {
  return message ? (
    <p id={id} className="mt-1.5 text-[14px] font-semibold text-red">
      {message}
    </p>
  ) : null;
}

/**
 * Submitted by a plain call from onSubmit, not as a form action (spec:
 * Architecture), so what staff typed stays after an error.
 */
export function BusinessForm({ initial }: { initial: BusinessRow }) {
  const [errors, setErrors] = useState<BusinessErrors>({});
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  // Hours are previewed as the site will word them.
  const [days, setDays] = useState<DayKey[]>(initial.openDays.split(",") as DayKey[]);
  const [opensAt, setOpensAt] = useState(initial.opensAt);
  const [closesAt, setClosesAt] = useState(initial.closesAt);
  const err = (name: keyof BusinessRow) =>
    errors[name] ? { "aria-invalid": true, "aria-describedby": `${name}-error` } : {};

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setSaved(false);
    setFailed(false);
    try {
      const result = await saveBusinessAction(new FormData(event.currentTarget));
      setErrors(result.errors ?? {});
      setSaved(!result.errors);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  const preview = days.length > 0 && opensAt && closesAt && closesAt > opensAt ? describeHours(days, opensAt, closesAt) : null;

  return (
    <form noValidate onSubmit={submit} className="grid gap-4">
      {Object.keys(errors).length > 0 ? <Notice tone="error">Please fix the problems below.</Notice> : null}

      <Card>
        <h2 className="mb-4 text-[17px] font-bold text-ink">Phone and email</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" name="phone" type="tel" defaultValue={initial.phone} {...err("phone")} />
            <FieldError id="phone-error" message={errors.phone} />
          </div>
          <div>
            <Label htmlFor="email" hint="enquiry alerts are sent here">
              Email
            </Label>
            <Input id="email" name="email" type="email" defaultValue={initial.email} {...err("email")} />
            <FieldError id="email-error" message={errors.email} />
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 text-[17px] font-bold text-ink">Address</h2>
        <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
          <div className="sm:col-span-2">
            <Label htmlFor="street">Street</Label>
            <Input id="street" name="street" defaultValue={initial.street} {...err("street")} />
            <FieldError id="street-error" message={errors.street} />
          </div>
          <div>
            <Label htmlFor="suburb">Suburb</Label>
            <Input id="suburb" name="suburb" defaultValue={initial.suburb} {...err("suburb")} />
            <FieldError id="suburb-error" message={errors.suburb} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="state">State</Label>
              <select
                id="state"
                name="state"
                defaultValue={initial.state}
                className="w-full rounded-xl border-[1.5px] border-field-line bg-white px-3 py-3 text-[16px] text-ink outline-none focus:border-red"
              >
                {STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <FieldError id="state-error" message={errors.state} />
            </div>
            <div>
              <Label htmlFor="postcode">Postcode</Label>
              <Input id="postcode" name="postcode" inputMode="numeric" defaultValue={initial.postcode} {...err("postcode")} />
              <FieldError id="postcode-error" message={errors.postcode} />
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="mb-1 text-[17px] font-bold text-ink">Trading hours</h2>
        <p className="mb-4 text-[14px] text-muted">Tick the days you are open. Google gets the same hours.</p>
        <fieldset aria-describedby={errors.openDays ? "openDays-error" : undefined}>
          <legend className="sr-only-label">Open days</legend>
          <div className="flex flex-wrap gap-2">
            {DAYS.map((d) => (
              <label
                key={d.key}
                className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[1.5px] px-4 text-[15px] font-bold ${
                  days.includes(d.key) ? "border-ink bg-ink text-white" : "border-line-deep bg-white text-ink"
                }`}
              >
                <input
                  type="checkbox"
                  name={`day-${d.key}`}
                  checked={days.includes(d.key)}
                  onChange={(e) =>
                    setDays((now) =>
                      e.target.checked ? DAYS.map((x) => x.key).filter((k) => now.includes(k) || k === d.key) : now.filter((k) => k !== d.key),
                    )
                  }
                  className="sr-only-label"
                />
                {d.short}
              </label>
            ))}
          </div>
          <FieldError id="openDays-error" message={errors.openDays} />
        </fieldset>
        <div className="mt-4 grid max-w-[420px] grid-cols-2 gap-3">
          <div>
            <Label htmlFor="opensAt">Opens</Label>
            <Input id="opensAt" name="opensAt" type="time" value={opensAt} onChange={(e) => setOpensAt(e.target.value)} {...err("opensAt")} />
            <FieldError id="opensAt-error" message={errors.opensAt} />
          </div>
          <div>
            <Label htmlFor="closesAt">Closes</Label>
            <Input id="closesAt" name="closesAt" type="time" value={closesAt} onChange={(e) => setClosesAt(e.target.value)} {...err("closesAt")} />
            <FieldError id="closesAt-error" message={errors.closesAt} />
          </div>
        </div>
        <div className="mt-4 rounded-xl bg-sand px-4 py-3 text-[14.5px] text-body" aria-live="polite">
          <span className="font-bold text-ink">The site will say: </span>
          {preview ? (
            <>
              {preview.short}
              {preview.note ? `. ${preview.note}.` : "."}
            </>
          ) : (
            "choose at least one day and a closing time after the opening time."
          )}
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 text-[17px] font-bold text-ink">Prices and legal</h2>
        <div className="grid gap-4">
          <div>
            <Label htmlFor="gstNote" hint="shown with prices; leave empty for none">
              GST note
            </Label>
            <Input id="gstNote" name="gstNote" maxLength={140} defaultValue={initial.gstNote} {...err("gstNote")} />
            <FieldError id="gstNote-error" message={errors.gstNote} />
          </div>
          <div className="max-w-[320px]">
            <Label htmlFor="abn" hint="optional, shown in the footer">
              ABN
            </Label>
            <Input id="abn" name="abn" inputMode="numeric" defaultValue={initial.abn} {...err("abn")} />
            <FieldError id="abn-error" message={errors.abn} />
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="mb-1 text-[17px] font-bold text-ink">Social pages</h2>
        <p className="mb-4 text-[14px] text-muted">Optional. An icon appears in the footer for each page you add.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="facebook">Facebook page</Label>
            <Input id="facebook" name="facebook" type="url" placeholder="https://www.facebook.com/…" defaultValue={initial.facebook} {...err("facebook")} />
            <FieldError id="facebook-error" message={errors.facebook} />
          </div>
          <div>
            <Label htmlFor="instagram">Instagram page</Label>
            <Input id="instagram" name="instagram" type="url" placeholder="https://www.instagram.com/…" defaultValue={initial.instagram} {...err("instagram")} />
            <FieldError id="instagram-error" message={errors.instagram} />
          </div>
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save changes"}
        </Button>
        {saved ? <Notice tone="success">Saved. The website shows the new details.</Notice> : null}
        {failed ? <Notice tone="error">Could not save. Check your connection and try again.</Notice> : null}
      </div>
    </form>
  );
}
