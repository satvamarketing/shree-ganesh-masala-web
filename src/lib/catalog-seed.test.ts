import { describe, expect, it } from "vitest";
import type { Product } from "@/data/catalog";
import { buildCatalogSeed, type CatalogSource } from "./catalog-seed";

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

const base: CatalogSource = {
  products: [],
  houseBrands: [],
  departments: [{ name: "Snacks", slug: "snacks", image: "/departments/snacks.webp" }],
  specialities: [],
};

describe("buildCatalogSeed", () => {
  it("carries every product across, its brand linked by slug", () => {
    const seed = buildCatalogSeed({
      ...base,
      products: [
        product({
          handle: "khakhra-methi-200gx25",
          title: "Khakhra Methi",
          rawTitle: "Khakhra Methi 200gx25",
          brand: "Shree Ganesh",
          isHouseBrand: true,
          size: "200g",
          unitsPerCarton: 25,
          image: "/catalog/khakhra-methi-200gx25.webp",
          description: "Thin roasted wheat crisp.",
        }),
      ],
    });
    expect(seed.products).toEqual([
      {
        handle: "khakhra-methi-200gx25",
        title: "Khakhra Methi",
        rawTitle: "Khakhra Methi 200gx25",
        brandSlug: "shree-ganesh",
        departmentSlugs: ["snacks"],
        size: "200g",
        unitsPerCarton: 25,
        description: "Thin roasted wheat crisp.",
        imageUrl: "/catalog/khakhra-methi-200gx25.webp",
      },
    ]);
  });

  it("lists the house brands first, in order, then every other brand once", () => {
    const seed = buildCatalogSeed({
      ...base,
      houseBrands: [
        { name: "Shree Ganesh", slug: "shree-ganesh", logo: "/brands/sg.webp", bg: "#FFF8EE", blurb: "Spices." },
        { name: "Amdavadi", slug: "amdavadi", logo: null, bg: "#FBF3E4", blurb: "Farsan." },
      ],
      products: [
        product({ handle: "a", brand: "Cadbury" }),
        product({ handle: "b", brand: "Amdavadi", isHouseBrand: true }),
        product({ handle: "c", brand: "Cadbury" }),
        product({ handle: "d", brand: "Imported" }),
      ],
    });
    expect(seed.brands).toEqual([
      { name: "Shree Ganesh", slug: "shree-ganesh", isHouseBrand: true, logoUrl: "/brands/sg.webp", logoBackground: "#FFF8EE", blurb: "Spices.", position: 0 },
      { name: "Amdavadi", slug: "amdavadi", isHouseBrand: true, logoUrl: null, logoBackground: "#FBF3E4", blurb: "Farsan.", position: 1 },
      { name: "Cadbury", slug: "cadbury", isHouseBrand: false, logoUrl: null, logoBackground: "#FFF8EE", blurb: "", position: 2 },
      { name: "Imported", slug: "imported", isHouseBrand: false, logoUrl: null, logoBackground: "#FFF8EE", blurb: "", position: 3 },
    ]);
  });

  it("keeps the departments in order with their cover photos", () => {
    const seed = buildCatalogSeed({
      ...base,
      departments: [
        { name: "Bakery & Biscuits", slug: "bakery-and-biscuits", image: "/departments/bakery.webp" },
        { name: "Instant Food", slug: "instant-food", image: "/departments/instant-food-trio.webp" },
      ],
    });
    expect(seed.departments).toEqual([
      { name: "Bakery & Biscuits", slug: "bakery-and-biscuits", imageUrl: "/departments/bakery.webp", position: 0 },
      { name: "Instant Food", slug: "instant-food", imageUrl: "/departments/instant-food-trio.webp", position: 1 },
    ]);
  });

  it("refuses a product filed under a department that does not exist", () => {
    expect(() =>
      buildCatalogSeed({ ...base, products: [product({ handle: "lost-tea", departments: ["tea-and-cofee"] })] }),
    ).toThrow(/lost-tea.*tea-and-cofee/);
  });

  it("keeps each speciality row's products in order, and empty rows empty", () => {
    const seed = buildCatalogSeed({
      ...base,
      products: [product({ handle: "sev" }), product({ handle: "khakhra" })],
      specialities: [
        { title: "Premium Snacks", blurb: "Farsan and more.", department: "snacks", handles: ["khakhra", "sev"] },
        { title: "Amdavadi Frozen Snacks", blurb: "Coming soon.", department: "snacks", handles: [] },
      ],
    });
    expect(seed.specialities).toEqual([
      { title: "Premium Snacks", blurb: "Farsan and more.", departmentSlug: "snacks", position: 0, productHandles: ["khakhra", "sev"] },
      { title: "Amdavadi Frozen Snacks", blurb: "Coming soon.", departmentSlug: "snacks", position: 1, productHandles: [] },
    ]);
  });

  it("refuses a speciality row naming a product that does not exist", () => {
    expect(() =>
      buildCatalogSeed({
        ...base,
        specialities: [{ title: "Pickles", blurb: "", department: "snacks", handles: ["ghost-pickle"] }],
      }),
    ).toThrow(/Pickles.*ghost-pickle/);
  });

  it("treats brand names that differ only in capitals as one brand, spelled the usual way", () => {
    const seed = buildCatalogSeed({
      ...base,
      products: [
        product({ handle: "a", brand: "dabur" }),
        product({ handle: "b", brand: "Dabur" }),
        product({ handle: "c", brand: "Dabur" }),
      ],
    });
    expect(seed.brands.map((b) => b.name)).toEqual(["Dabur"]);
    expect(seed.products.map((p) => p.brandSlug)).toEqual(["dabur", "dabur", "dabur"]);
  });

  it("refuses two brand names that would share an address", () => {
    expect(() =>
      buildCatalogSeed({
        ...base,
        products: [product({ handle: "a", brand: "Tea & Co" }), product({ handle: "b", brand: "Tea and Co" })],
      }),
    ).toThrow(/Tea & Co.*Tea and Co/);
  });
});
