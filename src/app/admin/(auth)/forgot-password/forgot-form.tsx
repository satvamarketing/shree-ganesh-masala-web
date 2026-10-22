"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, Input, Label, Notice } from "@/components/admin/ui";
import { authClient } from "@/lib/auth-client";

export function ForgotForm() {
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    await authClient.requestPasswordReset({
      email: String(new FormData(event.currentTarget).get("email")),
      redirectTo: "/admin/reset-password",
    });
    // The same message whether or not the email is a staff account, so the
    // form cannot be used to find out who works there.
    setSent(true);
    setPending(false);
  }

  if (sent) {
    return (
      <div className="grid gap-4">
        <Notice tone="success">
          If that email belongs to a staff account, a link to set a new password is on its way. It works for one hour.
        </Notice>
        <Link href="/admin/login" className="text-center text-[14.5px] font-bold text-red hover:text-red-dark">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4">
      <p className="text-[15px] text-body">Enter your email and we will send you a link to set a new password.</p>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="username" required />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send the link"}
      </Button>
      <Link href="/admin/login" className="text-center text-[14.5px] font-bold text-red hover:text-red-dark">
        Back to sign in
      </Link>
    </form>
  );
}
