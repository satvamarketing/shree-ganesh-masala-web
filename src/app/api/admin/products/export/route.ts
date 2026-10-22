import { auth } from "@/lib/auth";
import { buildExportWorkbook, loadSheetProducts } from "@/lib/product-sheet";

/** Every product as an Excel file, for bulk editing (staff only). */
export async function GET(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return new Response("Sign in first.", { status: 401 });
  const { products } = await loadSheetProducts();
  const file = await buildExportWorkbook(products);
  // Brisbane's date, not UTC's: a morning export would otherwise say yesterday.
  const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Australia/Brisbane" }).format(new Date());
  return new Response(new Uint8Array(file), {
    headers: {
      "content-type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "content-disposition": `attachment; filename="shree-ganesh-products-${date}.xlsx"`,
      "cache-control": "no-store",
    },
  });
}
