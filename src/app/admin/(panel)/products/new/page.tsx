import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/admin/ui";
import { getProductFormOptions } from "@/lib/product-store";
import { requireStaff } from "@/lib/staff";
import { ProductForm } from "../product-form";

export const metadata: Metadata = { title: "Add product" };

export default async function NewProductPage() {
  await requireStaff();
  const options = await getProductFormOptions();
  return (
    <>
      <Link href="/admin/products" className="mb-3 inline-block text-[14.5px] font-bold text-red hover:text-red-dark">
        ← All products
      </Link>
      <PageTitle>Add a product</PageTitle>
      <ProductForm
        handle={null}
        options={options}
        initial={{
          title: "",
          brandId: "",
          departmentIds: [],
          size: "",
          unitsPerCarton: "",
          description: "",
          unitPrice: "",
          cartonPrice: "",
          hidden: false,
        }}
      />
    </>
  );
}
