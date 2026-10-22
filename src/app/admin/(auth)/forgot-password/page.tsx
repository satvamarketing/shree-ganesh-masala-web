import type { Metadata } from "next";
import { AuthFrame } from "../auth-frame";
import { ForgotForm } from "./forgot-form";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <AuthFrame title="Forgot your password?">
      <ForgotForm />
    </AuthFrame>
  );
}
