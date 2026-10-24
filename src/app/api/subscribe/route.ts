import { makeFormRoute } from "@/lib/form-route";
import { addSubscriber } from "@/lib/subscriber-store";
import type { FieldSpec } from "@/lib/validate";

export const SUBSCRIBE_FIELDS: FieldSpec[] = [
  { key: "email", label: "Email", required: true, email: true, max: 200 },
];

export const POST = makeFormRoute({
  name: "subscribe",
  spec: SUBSCRIBE_FIELDS,
  // Kept in the admin's Newsletter list; the shop is not emailed per sign-up.
  deliver: async (v) => addSubscriber(v.email),
  failureMessage: "We could not subscribe you just then. Please try again.",
});
