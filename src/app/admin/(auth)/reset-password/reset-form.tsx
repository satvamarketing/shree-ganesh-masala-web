"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button, Input, Label, Notice } from "@/components/admin/ui";
import { authClient } from "@/lib/auth-client";

const MIN_LENGTH = 10;

export function ResetForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // Better Auth sends people here with ?error= when a link is used up or old.
  if (!token || params.get("error")) {
    return (
      <div className="grid gap-4">
        <Notice tone="error">This link has expired or has already been used.</Notice>
        <Link href="/admin/forgot-password" className="text-center text-[14.5px] font-bold text-red hover:text-red-dark">
          Send a new link
        </Link>
      </div>
    );
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    if (password.length < MIN_LENGTH) return setError(`Use at least ${MIN_LENGTH} characters.`);
    if (password !== String(form.get("confirm"))) return setError("The two passwords don't match.");
    setPending(true);
    setError(null);
    const { error } = await authClient.resetPassword({ newPassword: password, token: token! });
    if (error) {
      setPending(false);
      return setError("This link has expired or has already been used. Ask for a new one.");
    }
    router.replace("/admin/login?reset=1");
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      <div>
        <Label htmlFor="password" hint={`at least ${MIN_LENGTH} characters`}>
          New password
        </Label>
        <Input id="password" name="password" type="password" autoComplete="new-password" minLength={MIN_LENGTH} required />
      </div>
      <div>
        <Label htmlFor="confirm">Type it again</Label>
        <Input id="confirm" name="confirm" type="password" autoComplete="new-password" required />
      </div>
      {error ? <Notice tone="error">{error}</Notice> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save password"}
      </Button>
    </form>
  );
}
