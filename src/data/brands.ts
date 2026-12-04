export type Brand = {
  name: string;
  slug: string;
  /**
   * Null when no usable logo file exists. Consumers must fall back to a
   * typographic wordmark rather than rendering an empty <Image>.
   */
  logo: string | null;
  bg: string;
  blurb: string;
};

/**
 * Blurbs describe what each brand's lines in the catalogue actually are (client
 * round 2: all content from the original site). Two v7 blurbs were wrong: the
 * Herbs & Spices brand is herbal powders, and Henaa is incense and basmati
 * rice, not henna.
 */
export const brands: Brand[] = [
  {
    name: "Shree Ganesh",
    slug: "shree-ganesh",
    logo: "https://res.cloudinary.com/mcb1gut8/image/upload/v1796405267/shree-ganesh/brands/shree-ganesh.webp",
    bg: "#FFF8EE",
    blurb:
      "Spices, flours, pickles, khakhra, sweets and instant mixes.",
  },
  {
    name: "Amdavadi",
    slug: "amdavadi",
    logo: "https://res.cloudinary.com/mcb1gut8/image/upload/v1796405266/shree-ganesh/brands/amdavadi.25ab697e.webp",
    bg: "#FFF8EE",
    blurb:
      "Farsan, chevda, gathia, sev and mukhvas.",
  },
  {
    name: "Herbs & Spices",
    slug: "herbs-and-spices",
    logo: "https://res.cloudinary.com/mcb1gut8/image/upload/v1796405267/shree-ganesh/brands/herbs-and-spices.webp",
    bg: "#FFF8EE",
    blurb: "Herbal powders: amla, ashwagandha, neem, shikakai, triphala and more.",
  },
  {
    name: "Vipul Dudhiya",
    slug: "vipul-dudhiya",
    logo: "https://res.cloudinary.com/mcb1gut8/image/upload/v1796405267/shree-ganesh/brands/vipul-dudhiya.636be747.webp",
    bg: "#FFF8EE",
    blurb: "Frozen sweets: kaju katli, gajar halva, ghari, milk cake and more.",
  },
  {
    name: "Henaa",
    slug: "henaa",
    logo: "https://res.cloudinary.com/mcb1gut8/image/upload/v1796405266/shree-ganesh/brands/henaa.6b2b9239.webp",
    bg: "#FBF3E4",
    blurb: "Incense sticks and basmati rice.",
  },
];
