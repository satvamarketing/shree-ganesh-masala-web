import { describe, expect, it } from "vitest";
import imageLoader from "./image-loader";

describe("imageLoader", () => {
  it("asks Cloudinary for the width, with automatic format and quality", () => {
    expect(
      imageLoader({ src: "https://res.cloudinary.com/shree/image/upload/v1733/products/hing.jpg", width: 640 }),
    ).toBe("https://res.cloudinary.com/shree/image/upload/f_auto,q_auto,c_limit,w_640/v1733/products/hing.jpg");
  });

  it("serves the site's own images as they are", () => {
    expect(imageLoader({ src: "/catalog/hing-100g.webp", width: 1080 })).toBe("/catalog/hing-100g.webp");
  });

  it("leaves other addresses alone", () => {
    expect(imageLoader({ src: "https://example.com/upload/x.jpg", width: 640 })).toBe("https://example.com/upload/x.jpg");
  });
});
