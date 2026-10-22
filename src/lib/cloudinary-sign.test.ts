import { describe, expect, it } from "vitest";
import { signCloudinaryParams } from "./cloudinary-sign";

describe("signCloudinaryParams", () => {
  it("matches Cloudinary's documented example", () => {
    // From Cloudinary's "Generating authentication signatures" documentation.
    expect(
      signCloudinaryParams(
        { timestamp: 1315060510, public_id: "sample_image", eager: "w_400,h_300,c_pad|w_260,h_200,c_crop" },
        "abcd",
      ),
    ).toBe("bfd09f95f331f558cbd1320e67aa8d488770583e");
  });
});
