export const site = {
  name: "Shree Ganesh",
  legalName: "Shree Ganesh Australia",
  description:
    "Shree Ganesh: herbs and spices, all types of flours, snacks, sweets, pickles, ghee and cold pressed oil, since 1969. Wholesale pricing for everyone, with fast, free local delivery on orders over $500. Acacia Ridge, Brisbane.",
  foundedYear: 1969,
  address: {
    street: "Shed 3/32 Success St",
    suburb: "Acacia Ridge",
    state: "QLD",
    postcode: "4110",
    country: "AU",
  },
  phone: "0490 729 900",
  phoneHref: "tel:+61490729900",
  email: "info@shreeganesh.com.au",
  // Round 3: 10am to 3:30pm, weekends closed (client's figures).
  hours: "Mon–Fri 10am – 3:30pm",
  hoursNote: "Closed weekends",
  hoursLong: "Monday to Friday: 10am to 3:30pm. Weekends closed.",
  freeDeliveryThreshold: 500,
  // Shown with prices. The shop's own wording (no GST is calculated); it moves
  // into business details in the admin in milestone 4.
  gstNote: "Prices include GST where applicable.",
  deliveryArea: "Brisbane metro",
  // Empty until the client supplies real handles. The live Shopify site links
  // to facebook.com/shopify, an unreplaced default — see spec §8.4.
  social: { facebook: "", instagram: "" },
  // Empty until the client supplies it — see spec §9.
  abn: "",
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

export function formattedAddress(): string {
  const a = site.address;
  return `${a.street}, ${a.suburb} ${a.state} ${a.postcode}`;
}
