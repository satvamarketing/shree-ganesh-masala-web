import { describe, expect, it } from "vitest";
import type { Product } from "@/data/catalog";
import { applyCatalogOverrides } from "./catalog-overrides";

function product(over: Partial<Product>): Product {
  return {
    handle: "x",
    title: "Item",
    rawTitle: "Item",
    brand: "Imported",
    isHouseBrand: false,
    departments: ["snacks"],
    size: null,
    unitsPerCarton: null,
    image: null,
    description: "",
    ...over,
  };
}

const none = { images: {}, brands: {}, added: [], houseBrands: ["Shree Ganesh"] };

describe("applyCatalogOverrides", () => {
  it("swaps in the client's photo for a product", () => {
    const [result] = applyCatalogOverrides(
      [product({ handle: "toast-butter-200gx40", image: null })],
      { ...none, images: { "toast-butter-200gx40": "/catalog-client/toast-butter-200gx40.webp" } },
    );
    expect(result.image).toBe("/catalog-client/toast-butter-200gx40.webp");
  });

  it("corrects a brand, and a house brand counts as one of the client's own", () => {
    const [result] = applyCatalogOverrides(
      [product({ handle: "bhakhri-jeera-180gx36", brand: "Imported", isHouseBrand: false })],
      { ...none, brands: { "bhakhri-jeera-180gx36": "Shree Ganesh" } },
    );
    expect(result.brand).toBe("Shree Ganesh");
    expect(result.isHouseBrand).toBe(true);
  });

  it("adds a product the import does not have", () => {
    const result = applyCatalogOverrides([product({ handle: "existing" })], {
      ...none,
      added: [
        {
          title: "Premium Chilli Powder",
          size: "500g",
          brand: "Shree Ganesh",
          departments: ["herbs-and-spices"],
          image: "/catalog-client/premium-chilli-powder-500g.webp",
        },
      ],
    });
    expect(result).toHaveLength(2);
    expect(result[1]).toEqual({
      handle: "premium-chilli-powder-500g",
      title: "Premium Chilli Powder",
      rawTitle: "Premium Chilli Powder 500g",
      brand: "Shree Ganesh",
      isHouseBrand: true,
      departments: ["herbs-and-spices"],
      size: "500g",
      unitsPerCarton: null,
      image: "/catalog-client/premium-chilli-powder-500g.webp",
      description: "",
    });
  });

  it("refuses a correction for a product that does not exist", () => {
    const products = [product({ handle: "turmeric-powder-200g-x20" })];
    expect(() =>
      applyCatalogOverrides(products, { ...none, images: { "tumeric-powder-200g-x20": "/x.webp" } }),
    ).toThrow(/tumeric-powder-200g-x20/);
    expect(() =>
      applyCatalogOverrides(products, { ...none, brands: { "no-such-product": "Shree Ganesh" } }),
    ).toThrow(/no-such-product/);
  });

  it("refuses a new product whose address is already taken", () => {
    expect(() =>
      applyCatalogOverrides([product({ handle: "butter-rusk" })], {
        ...none,
        added: [{ title: "Butter Rusk", brand: "Shree Ganesh", departments: [], image: "/x.webp" }],
      }),
    ).toThrow(/butter-rusk/);
  });
});
