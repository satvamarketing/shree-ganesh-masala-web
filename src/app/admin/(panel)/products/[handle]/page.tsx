import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Notice, PageTitle } from "@/components/admin/ui";
import { getAdminProduct, getProductFormOptions } from "@/lib/product-store";
import { requireStaff } from "@/lib/staff";
import { PhotoField } from "@/components/admin/photo-field";
import { productPhotoTargetAction, setProductPhotoAction } from "../actions";
import { ProductForm } from "../product-form";

export const metadata: Metadata = { title: "Edit product" };

const money = (cents: number | null) => (cents === null ? "" : (cents / 100).toFixed(2));

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ handle: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireStaff();
  const [{ handle }, sp] = await Promise.all([params, searchParams]);
  const [product, options] = await Promise.all([getAdminProduct(handle), getProductFormOptions()]);
  if (!product) notFound();

  return (
    <>
      <Link href="/admin/products" className="mb-3 inline-block text-[14.5px] font-bold text-red hover:text-red-dark">
        ← All products
      </Link>
      <PageTitle
        action={
          product.hidden ? null : (
            <Link href={`/range/${product.handle}`} target="_blank" className="text-[14.5px] font-bold text-red hover:text-red-dark">
              View on the website ↗
            </Link>
          )
        }
      >
        {product.title}
      </PageTitle>
      {sp.created ? <div className="mb-5"><Notice tone="success">Added. It is on the website now.</Notice></div> : null}
      <PhotoField
        heading="Photo"
        imageUrl={product.imageUrl}
        alt={product.title}
        getTarget={productPhotoTargetAction}
        save={setProductPhotoAction.bind(null, product.handle)}
        removedText="Photo removed. The website shows the name instead."
      />
      <ProductForm
        handle={product.handle}
        options={options}
        initial={{
          title: product.title,
          brandId: product.brandId,
          departmentIds: product.departments.map((d) => d.id),
          size: product.size ?? "",
          unitsPerCarton: product.unitsPerCarton?.toString() ?? "",
          description: product.description,
          unitPrice: money(product.unitPriceCents),
          cartonPrice: money(product.cartonPriceCents),
          hidden: product.hidden,
        }}
      />
    </>
  );
}
