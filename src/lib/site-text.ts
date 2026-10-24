/**
 * Every heading and paragraph staff can edit (spec: Site text), with the
 * wording the site had before the admin as each one's original.
 *
 * IDs reuse the client's Word content sheet (docs/content-sheet) where one
 * existed; new places got new IDs in the same style. The database keeps only
 * text staff have changed, so until they edit something the site reads as it
 * always has, and any field can be put back to its original. Text that is
 * worked out (counts, the brand list, prices, business details) is not here;
 * labels say where an editable sentence sits beside it.
 *
 * Copy rules from rounds 2 and 3 still hold for the originals: the original
 * site's facts, "spices" not "masalas" (except the 1969 product name), no em
 * dashes.
 */

export type SiteTextEntry = {
  id: string;
  page: string;
  section: string;
  label: string;
  /** Recommended maximum length; up to half again more is accepted. */
  max: number;
  /** A paragraph (several lines to type in) rather than a heading or label. */
  long?: boolean;
  original: string;
};

const entries = [
  // ------------------------------------------------------------- Every page
  {
    id: "G1",
    page: "Every page",
    section: "Google",
    label: "Search description (shown under the site's name in Google)",
    max: 170,
    long: true,
    original:
      "Shree Ganesh: herbs and spices, all types of flours, snacks, sweets, pickles, ghee and cold pressed oil, since 1969. Wholesale pricing for everyone, with fast, free local delivery on orders over $500. Acacia Ridge, Brisbane.",
  },
  {
    id: "F1",
    page: "Every page",
    section: "Footer",
    label: "Footer text (the list of brands follows it automatically)",
    max: 60,
    original: "Herbs & spices since 1969.",
  },

  // -------------------------------------------------------------- Home page
  { id: "H2", page: "Home page", section: "Benefits strip", label: "Benefit 1, title", max: 30, original: "Fast, Free Local Delivery" },
  { id: "H3", page: "Home page", section: "Benefits strip", label: "Benefit 1, text", max: 40, original: "On all orders over $500." },
  { id: "H4", page: "Home page", section: "Benefits strip", label: "Benefit 2, title", max: 30, original: "Top Quality Products" },
  { id: "H5", page: "Home page", section: "Benefits strip", label: "Benefit 2, text", max: 40, original: "Hand-selected, customer approved." },
  { id: "H6", page: "Home page", section: "Benefits strip", label: "Benefit 3, title", max: 30, original: "Unbeatable Prices" },
  { id: "H7", page: "Home page", section: "Benefits strip", label: "Benefit 3, text", max: 40, original: "Wholesale pricing for everyone." },
  { id: "H8", page: "Home page", section: "Welcome", label: "Heading", max: 40, original: "Welcome to Shree Ganesh" },
  {
    id: "H9",
    page: "Home page",
    section: "Welcome",
    label: "Paragraph 1",
    max: 260,
    long: true,
    original:
      'Shree Ganesh was founded by Shri Vrajlal Manilal Shah, the first to see the potential of the ready masala market. In 1969 he introduced "Shree Ganesh Masala."',
  },
  {
    id: "H10",
    page: "Home page",
    section: "Welcome",
    label: "Paragraph 2",
    max: 220,
    long: true,
    original:
      'Quality has guided us ever since, by our golden words "Health Is Wealth": healthy cooking without compromising on taste and aroma.',
  },
  { id: "H11", page: "Home page", section: "Welcome", label: "Button", max: 20, original: "About us" },
  { id: "H19", page: "Home page", section: "Products", label: "Heading above the product rows", max: 30, original: "Our Specialities" },
  { id: "H30", page: "Home page", section: "Departments", label: "Heading", max: 30, original: "All Departments" },

  // ------------------------------------------- Shared by home and About pages
  { id: "H12", page: "Home and About pages", section: "What We Do", label: "Heading", max: 30, original: "What We Do" },
  { id: "H13", page: "Home and About pages", section: "What We Do", label: "Box 1, title", max: 30, original: "Spices since 1969" },
  {
    id: "H14",
    page: "Home and About pages",
    section: "What We Do",
    label: "Box 1, text",
    max: 140,
    long: true,
    original: "Regular and premium spices, from the range our founder introduced as Shree Ganesh Masala.",
  },
  { id: "H15", page: "Home and About pages", section: "What We Do", label: "Box 2, title", max: 30, original: "Instant Mixes" },
  {
    id: "H16",
    page: "Home and About pages",
    section: "What We Do",
    label: "Box 2, text",
    max: 140,
    long: true,
    original: 'For changing times and busy lifestyles, we launched "Shree Ganesh Instant Mix."',
  },
  { id: "H17", page: "Home and About pages", section: "What We Do", label: "Box 3, title", max: 30, original: "Tested for Quality" },
  {
    id: "H18",
    page: "Home and About pages",
    section: "What We Do",
    label: "Box 3, text",
    max: 140,
    long: true,
    original: "Every product is tested with state-of-the-art technology and measurement before it reaches you.",
  },
  { id: "H31", page: "Home and About pages", section: "Our Brands", label: "Heading", max: 30, original: "Our Brands" },
  { id: "H32", page: "Home and About pages", section: "Why Choose Us", label: "Heading", max: 30, original: "Why Choose Us" },
  {
    id: "H33",
    page: "Home and About pages",
    section: "Why Choose Us",
    label: "Paragraph 1",
    max: 300,
    long: true,
    original:
      "At Shree Ganesh, our sole objective is 100% customer satisfaction. Our spices, flours, snacks, sweets and pickles hold an indispensable place on kitchen shelves.",
  },
  {
    id: "H34",
    page: "Home and About pages",
    section: "Why Choose Us",
    label: "Paragraph 2",
    max: 300,
    long: true,
    original:
      "Every product that reaches the end user passes consistent testing with state-of-the-art technology and measurement, so it never falls short of the mark we set. We never compromise on quality or quantity.",
  },
  { id: "H35", page: "Home and About pages", section: "Owned & operated", label: "Heading", max: 40, original: "Australian Owned & Operated" },
  { id: "H36", page: "Home and About pages", section: "Owned & operated", label: "Badge caption", max: 30, original: "Owned & operated" },
  { id: "H39", page: "Home and About pages", section: "Contact band", label: "Heading", max: 30, original: "Contact Us" },

  // ------------------------------------------------------------- About page
  {
    id: "A10",
    page: "About page",
    section: "Google",
    label: "Search description for this page",
    max: 170,
    long: true,
    original:
      'Founded by Shri Vrajlal Manilal Shah, who introduced "Shree Ganesh Masala" in 1969. Quality has been our guiding force ever since.',
  },
  { id: "A1", page: "About page", section: "Title", label: "Small label above the title", max: 30, original: "About us" },
  { id: "A2", page: "About page", section: "Title", label: "Page title", max: 40, original: "Welcome to Shree Ganesh" },
  {
    id: "A3",
    page: "About page",
    section: "Our story",
    label: "Paragraph 1",
    max: 400,
    long: true,
    original:
      'The founder of Shree Ganesh, Shri Vrajlal Manilal Shah, had a vision he called "Quality Vision." Gifted with foresight and sharp business acumen, he was the first to identify the potential of the fast-growing ready masala market. In 1969, he introduced "Shree Ganesh Masala."',
  },
  { id: "A4", page: "About page", section: "Our story", label: "Quote", max: 40, original: "Health Is Wealth." },
  { id: "A5", page: "About page", section: "Our story", label: "Under the quote", max: 30, original: "Our golden words" },
  {
    id: "A6",
    page: "About page",
    section: "Our story",
    label: "Paragraph 2",
    max: 320,
    long: true,
    original:
      "Since the company began, quality has been our guiding force. We believe healthy cooking is the foundation of a healthy life, and our spices carry a Quality Assurance for healthy cooking without compromising on taste and aroma.",
  },
  {
    id: "A7",
    page: "About page",
    section: "Our story",
    label: "Paragraph 3",
    max: 320,
    long: true,
    original:
      'Our spices and instant mixes hold a special place in our customers\' hearts because we understand their needs. Recognising the demand for products that keep up with changing times and busier lifestyles, we launched "Shree Ganesh Instant Mix."',
  },
  { id: "A8", page: "About page", section: "Our story", label: "Vision box, label", max: 30, original: "Our Vision" },
  {
    id: "A9",
    page: "About page",
    section: "Our story",
    label: "Vision box, text",
    max: 300,
    long: true,
    original:
      'The vision set by our founder, Shri Parmanand Shah, is to provide quality products to end users and earn a well-deserved place in millions of hearts, establishing the brand value of "Shree Ganesh."',
  },

  // ---------------------------------------------------------- Products page
  { id: "P1", page: "Products page", section: "Title", label: "Page title", max: 30, original: "Our Products" },
  {
    id: "P2",
    page: "Products page",
    section: "Title",
    label: "Text under the title (after the automatic department count)",
    max: 80,
    original: "Wholesale pricing for everyone.",
  },
  { id: "P3", page: "Products page", section: "Red box", label: "Heading", max: 40, original: "Wholesale pricing for everyone" },
  { id: "P4", page: "Products page", section: "Red box", label: "Text", max: 120, long: true, original: "Fast, free local delivery on all orders over $500." },
  { id: "P11", page: "Products page", section: "Each product's page", label: "Enquiry button", max: 30, original: "Enquire about this product" },

  // ------------------------------------------------------- Departments page
  { id: "D1", page: "Departments page", section: "Title", label: "Page title", max: 30, original: "All Departments" },
  {
    id: "D2",
    page: "Departments page",
    section: "Title",
    label: "Text under the title (after the automatic counts)",
    max: 100,
    original: "from spices and frozen to kitchenware and religious items.",
  },
  { id: "D3", page: "Departments page", section: "Newsletter", label: "Heading", max: 30, original: "Newsletter" },
  {
    id: "D4",
    page: "Departments page",
    section: "Newsletter",
    label: "Text",
    max: 120,
    long: true,
    original: "Subscribe to hear about new products. Unsubscribe any time.",
  },

  // ----------------------------------------------------------- Contact page
  { id: "C1", page: "Contact page", section: "Title", label: "Page title", max: 40, original: "Customer Support" },
  { id: "C2", page: "Contact page", section: "Title", label: "Text under the title", max: 120, original: "Call, email or send us a message." },
  { id: "C3", page: "Contact page", section: "Message form", label: "Form heading", max: 40, original: "Send us a message" },
  { id: "C4", page: "Contact page", section: "Message form", label: "After sending, heading", max: 30, original: "Message sent" },
  { id: "C5", page: "Contact page", section: "Message form", label: "After sending, text", max: 120, original: "Thanks, we'll get back to you soon." },

  // -------------------------------------------------------- Order list page
  { id: "O1", page: "Order list page", section: "Title", label: "Page title", max: 40, original: "Your order list" },
  {
    id: "O2",
    page: "Order list page",
    section: "Title",
    label: "Text under the title",
    max: 200,
    long: true,
    original: "Choose cartons or units for each product, then send us the list. We will reply with a quote. Nothing is paid online.",
  },
] as const satisfies readonly SiteTextEntry[];

export type TextId = (typeof entries)[number]["id"];
export type SiteText = Record<TextId, string>;

export const SITE_TEXT: readonly SiteTextEntry[] = entries;

/** The pages, in the order the editor shows them. */
export const TEXT_PAGES = [...new Set(entries.map((e) => e.page))];

/** Text far beyond its recommended length breaks layouts, so it is refused. */
export const hardLimit = (entry: SiteTextEntry) => Math.ceil(entry.max * 1.5);

/** Every text as the site shows it: what staff saved, else the original. */
export function resolveSiteText(saved: Map<string, string>): SiteText {
  return Object.fromEntries(entries.map((e) => [e.id, saved.get(e.id) ?? e.original])) as SiteText;
}

/**
 * Checks staff's edits: known IDs only, not empty, within the hard limit.
 * Returns the changes to store (an original put back is a deletion), or the
 * problems keyed by ID.
 */
export function readSiteTextChanges(
  raw: unknown,
): { ok: true; save: { id: string; text: string }[]; reset: string[] } | { ok: false; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const save: { id: string; text: string }[] = [];
  const reset: string[] = [];
  const changes = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  for (const [id, value] of Object.entries(changes)) {
    const entry = entries.find((e) => e.id === id);
    if (!entry) {
      errors[id] = "This text is no longer on the website.";
      continue;
    }
    // Each text is one heading or one paragraph: line breaks become spaces.
    const text = String(value ?? "").replace(/\s+/g, " ").trim();
    if (!text) errors[id] = "Write something here, or put back the original.";
    else if (text.length > hardLimit(entry)) {
      errors[id] = `This is ${text.length} characters; keep it near ${entry.max} so the page layout holds.`;
    } else if (text === entry.original) reset.push(id);
    else save.push({ id, text });
  }
  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, save, reset };
}
