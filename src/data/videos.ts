/**
 * The client's product videos (October 2026), in the order the home page
 * shows them: spices first, then flours, then snacks. The files are built by
 * scripts/build-videos.mjs into public/videos (one MP4 and one poster each).
 *
 * `handles` are the products whose pages show the video, every pack size of
 * that product. Four have no product on the site yet (Rajwadi Garam Masala,
 * Chaas Masala, Sooji, Amdavadi Papad): they appear in the home page row only,
 * with an enquiry in place of a product link, until those products are added.
 *
 * Server-side data: client components get only what they show (see
 * toPlayable), never the product handles.
 */
export type ProductVideo = {
  slug: string;
  title: string;
  brand: string;
  /** Length in seconds, shown on the card. */
  seconds: number;
  handles: string[];
};

export const videos: ProductVideo[] = [
  {
    slug: "turmeric-powder",
    title: "Turmeric Powder",
    brand: "Shree Ganesh",
    seconds: 37,
    handles: ["turmeric-powder-200g-x20", "turmeric-powder-454gx20", "turmeric-powder-908gx10"],
  },
  {
    slug: "kashmiri-chilli-powder",
    title: "Kashmiri Chilli Powder",
    brand: "Shree Ganesh",
    seconds: 34,
    handles: ["chilli-powder-kashmiri-200g-x20", "chilli-powder-kashmiri-454g-x20", "chilli-powder-kashmiri-908g-x10"],
  },
  { slug: "rajwadi-garam-masala", title: "Rajwadi Garam Masala", brand: "Shree Ganesh", seconds: 26, handles: [] },
  { slug: "hing", title: "Hing", brand: "Shree Ganesh", seconds: 27, handles: ["hing-50g", "hing-100g"] },
  {
    slug: "pickle-masala",
    title: "Pickle Masala",
    brand: "Shree Ganesh",
    seconds: 37,
    handles: ["pickle-masala-200g-x-20", "pickle-masala-200gx50", "pickle-masala-500g-x20"],
  },
  { slug: "tea-masala", title: "Tea Masala", brand: "Shree Ganesh", seconds: 41, handles: ["ganesh-tea-masala-100gx10"] },
  { slug: "chaas-masala", title: "Chaas Masala", brand: "Shree Ganesh", seconds: 31, handles: [] },
  {
    slug: "wheat-atta",
    title: "Natural Wheat Atta",
    brand: "Shree Ganesh",
    seconds: 22,
    handles: ["ganesh-wheat-flour-1kgx10", "ganesh-wheat-flour-5kgx4", "ganesh-wheat-flour-10kgx2"],
  },
  { slug: "sooji", title: "Sooji", brand: "Shree Ganesh", seconds: 27, handles: [] },
  { slug: "sing-bhujia", title: "Sing Bhujia", brand: "Amdavadi", seconds: 26, handles: ["amdavadi-sing-bhujia-200g-x24"] },
  { slug: "amdavadi-papad", title: "Papad", brand: "Amdavadi", seconds: 19, handles: [] },
];

/** What a card and the player need: no handles, so it is safe to send to the browser. */
export type PlayableVideo = {
  slug: string;
  title: string;
  brand: string;
  seconds: number;
  src: string;
  poster: string;
  /** The product page, or the contact form with the subject filled in. */
  href: string;
  linkLabel: string;
};

export function toPlayable(video: ProductVideo): PlayableVideo {
  const product = video.handles[0];
  return {
    slug: video.slug,
    title: video.title,
    brand: video.brand,
    seconds: video.seconds,
    src: `/videos/${video.slug}.mp4`,
    poster: `/videos/${video.slug}.webp`,
    href: product
      ? `/range/${product}`
      : `/contact?subject=${encodeURIComponent(`Product enquiry: ${video.brand} ${video.title}`)}`,
    linkLabel: product ? "View product" : "Enquire",
  };
}

/** The video for a product page, if its product has one. */
export function videoForProduct(handle: string): ProductVideo | undefined {
  return videos.find((v) => v.handles.includes(handle));
}
