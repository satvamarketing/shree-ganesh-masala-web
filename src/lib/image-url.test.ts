import { describe, expect, it } from "vitest";
import { isAllowedImageUrl } from "./image-url";

const cloud = "shree-ganesh";

describe("isAllowedImageUrl", () => {
  it("accepts the site's own image folders and local uploads", () => {
    for (const url of [
      "/catalog/khakhra-methi-200gx25.webp",
      "/catalog-client/bhakhri-jav.webp",
      "/departments/snacks.webp",
      "/brands/amdavadi.webp",
      "/api/uploads/ganesh-hing-1729.webp",
    ]) {
      expect(isAllowedImageUrl(url, cloud), url).toBe(true);
    }
  });

  it("accepts this Cloudinary account's uploads only", () => {
    expect(isAllowedImageUrl("https://res.cloudinary.com/shree-ganesh/image/upload/v1/products/a.jpg", cloud)).toBe(true);
    expect(isAllowedImageUrl("https://res.cloudinary.com/someone-else/image/upload/v1/a.jpg", cloud)).toBe(false);
    expect(isAllowedImageUrl("https://res.cloudinary.com/shree-ganesh/image/upload/v1/a.jpg", null)).toBe(false);
  });

  it("refuses anything else", () => {
    for (const url of [
      "https://example.com/a.jpg",
      "http://res.cloudinary.com/shree-ganesh/image/upload/a.jpg",
      "/catalog/../../etc/passwd",
      "/catalog/..",
      "javascript:alert(1)",
      "//evil.example/a.jpg",
      "/somewhere-else/a.jpg",
      "",
    ]) {
      expect(isAllowedImageUrl(url, cloud), url).toBe(false);
    }
  });
});
