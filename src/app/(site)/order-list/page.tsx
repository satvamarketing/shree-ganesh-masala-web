import type { Metadata } from "next";
import { Eyebrow } from "@/components/ui";
import { getBusiness } from "@/lib/site-data";
import { OrderListView } from "./order-list-view";

export const metadata: Metadata = {
  title: "Your order list",
  description: "Choose cartons or units for each product, then send your list to Shree Ganesh for a quote.",
  // Each visitor's own list: nothing here for a search engine.
  robots: { index: false, follow: true },
  alternates: { canonical: "/order-list" },
};

/**
 * The visitor's order list (spec: Order list). The page itself is static;
 * the list lives in the browser and is drawn by OrderListView.
 */
export default async function OrderListPage() {
  const business = await getBusiness();
  return (
    <>
      <section className="border-b border-line bg-sand">
        <div className="shell py-[clamp(36px,4vw,56px)]">
          <Eyebrow className="mb-3.5">Order list</Eyebrow>
          <h1 className="mb-4 font-serif text-[clamp(36px,4.4vw,58px)] leading-[1.06] font-normal text-ink">
            Your order list
          </h1>
          <p className="max-w-[560px] text-[clamp(15.5px,1vw,17px)] leading-[1.65] text-body">
            Choose cartons or units for each product, then send us the list. We will reply with a quote.
            Nothing is paid online.
          </p>
        </div>
      </section>

      <section className="shell py-[clamp(32px,4vw,56px)]">
        <OrderListView gstNote={business.gstNote} phone={business.phone} />
      </section>
    </>
  );
}
