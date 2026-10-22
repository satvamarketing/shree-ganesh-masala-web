import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthFrame } from "../auth-frame";
import { ResetForm } from "./reset-form";

export const metadata: Metadata = { title: "Set your password" };

export default function ResetPasswordPage() {
  return (
    <AuthFrame title="Set your password">
      {/* The token arrives in the address, which only exists at request time. */}
      <Suspense fallback={null}>
        <ResetForm />
      </Suspense>
    </AuthFrame>
  );
}
