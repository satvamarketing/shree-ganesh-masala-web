export const site = {
  name: "Shree Ganesh",
  legalName: "Shree Ganesh Australia",
  description:
    "Shree Ganesh: herbs and spices, all types of flours, snacks, sweets, pickles, ghee and cold pressed oil, since 1969. Wholesale pricing for everyone, with fast, free local delivery on orders over $500. Acacia Ridge, Brisbane.",
  foundedYear: 1969,
  // Phone, email, address, hours, GST note, ABN and social links are
  // business details, edited in the admin (lib/site-data.ts getBusiness()).
  deliveryArea: "Brisbane metro",
} as const;

/**
 * The header nav. Round 2 of client feedback dropped the story chapters and the
 * trade account, so this is a plain distributor site: who we are, what we make,
 * how to reach us. "Enquire now" sits beside it as the one call to action.
 */
export const nav = [
  { label: "Home", href: "/" },
  { label: "Our products", href: "/range" },
  { label: "Departments", href: "/departments" },
  { label: "About us", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export const enquireHref = "/contact";

/** The contact form, with its subject already filled in for this product. */
export function productEnquiryHref(title: string): string {
  return `/contact?subject=${encodeURIComponent(`Product enquiry: ${title}`)}`;
}
