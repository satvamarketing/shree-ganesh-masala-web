import { auth } from "@/lib/auth";
import { buildSubscriberWorkbook } from "@/lib/subscriber-store";

/** Every newsletter subscriber as an Excel file (staff only). */
export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return new Response("Sign in first.", { status: 401 });
  const file = await buildSubscriberWorkbook();
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Australia/Brisbane" }).format(new Date());
  return new Response(new Uint8Array(file), {
    headers: {
      "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "content-disposition": `attachment; filename="shree-ganesh-subscribers-${date}.xlsx"`,
      "cache-control": "no-store",
    },
  });
}
