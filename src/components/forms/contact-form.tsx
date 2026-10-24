"use client";

import { useSearchParams } from "next/navigation";
import { Field, Honeypot } from "@/components/forms/field";
import { useFormPost } from "@/lib/use-form-post";

/** The form's own wording, edited as site text (C3 to C5). */
export type ContactFormText = { heading: string; sentHeading: string; sentText: string };

/**
 * The contact form with its subject taken from `?subject=`, which the product
 * pages' "Enquire" links set. Reading search params opts out of static
 * rendering, so the page wraps this in Suspense with the plain form as the
 * fallback: the static HTML still carries a working form.
 */
export function PrefilledContactForm({ text }: { text: ContactFormText }) {
  const subject = useSearchParams().get("subject")?.slice(0, 200) ?? "";
  // Keyed so a new product enquiry remounts with its own subject.
  return <ContactForm key={subject} subject={subject} text={text} />;
}

export function ContactForm({ subject = "", text }: { subject?: string; text: ContactFormText }) {
  const { state, error, submit, reset } = useFormPost("/api/contact");

  if (state === "sent") {
    return (
      <div className="px-2.5 py-10 text-center">
        <div className="mb-4 text-[46px] leading-none text-ink" aria-hidden="true">
          ✓
        </div>
        <h2 className="mb-3 font-serif text-[30px] font-normal text-ink">
          {text.sentHeading}
        </h2>
        <p className="mb-6 text-base leading-[1.65] text-body">
          {text.sentText}
        </p>
        <button
          type="button"
          onClick={reset}
          className="cursor-pointer rounded-full bg-red px-6.5 py-3.5 text-[14.5px] font-bold text-white hover:bg-red-dark"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-5.5 font-serif text-[clamp(26px,3vw,34px)] font-normal text-ink">
        {text.heading}
      </h2>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          void submit(Object.fromEntries(data.entries()));
        }}
        className="grid gap-3.5"
      >
        <Field name="name" label="Your name" required />
        <Field name="email" label="Email" type="email" required />
        <Field name="subject" label="Subject" required defaultValue={subject} />
        <Field name="message" label="How can we help?" rows={6} required />
        <Honeypot />

        {error ? (
          <p role="alert" className="text-[14px] font-semibold text-red">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={state === "sending"}
          className="cursor-pointer rounded-full bg-red px-7 py-4.5 text-base font-bold text-white transition-colors hover:bg-ink disabled:cursor-wait disabled:opacity-70"
        >
          {state === "sending" ? "Sending…" : "Send message"}
        </button>
      </form>
    </div>
  );
}
