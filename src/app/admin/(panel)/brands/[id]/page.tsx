import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PhotoField } from "@/components/admin/photo-field";
import { Card, Notice, PageTitle } from "@/components/admin/ui";
import { getBrand } from "@/lib/brand-store";
import { requireStaff } from "@/lib/staff";
import { brandLogoTargetAction, setBrandLogoAction } from "../actions";
import { BrandForm, DeleteBrand } from "../brand-forms";

export const metadata: Metadata = { title: "Edit brand" };

export default async function EditBrandPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireStaff();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const brand = await getBrand(id);
  if (!brand) notFound();
  return (
    <>
      <Link href="/admin/brands" className="mb-3 inline-block text-[14.5px] font-bold text-red hover:text-red-dark">
        ← All brands
      </Link>
      <PageTitle>{brand.name}</PageTitle>
      {sp.created ? (
        <div className="mb-5">
          <Notice tone="success">Added. You can now choose it as the brand when adding or editing a product.</Notice>
        </div>
      ) : null}
      <BrandForm id={brand.id} initial={{ name: brand.name, blurb: brand.blurb, isHouseBrand: brand.isHouseBrand }} />
      <PhotoField
        heading="Logo"
        imageUrl={brand.logoUrl}
        alt={brand.name}
        getTarget={brandLogoTargetAction}
        save={setBrandLogoAction.bind(null, brand.id)}
        transparent
        emptyText="No logo yet"
        removedText="Logo removed. The website shows the brand's name instead."
      />
      <Card className="text-[14.5px] text-body">
        {brand.products === 0 ? (
          <DeleteBrand id={brand.id} name={brand.name} />
        ) : (
          <p className="text-muted">
            {brand.products} {brand.products === 1 ? "product uses" : "products use"} this brand. To delete it, change
            their brand first.
          </p>
        )}
      </Card>
    </>
  );
}
