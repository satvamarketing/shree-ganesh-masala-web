/**
 * Site copy for the home and About pages.
 *
 * Client round 3: "Spices, not masalas". Every general use of "masala" says
 * spices; the 1969 product name "Shree Ganesh Masala" and "the ready masala
 * market" stay, because they are history.
 *
 * Client round 2: all content comes from the original shreeganesh.com.au (its
 * home and About Us pages), made more precise. Nothing here is a new claim:
 * where a line is shortened, the fact is still the original's. Headings are the
 * original's own section names. House style: no em dashes in rendered copy.
 */

/** The original home page's three benefit tiles, verbatim. */
export const benefits = [
  { title: "Fast, Free Local Delivery", body: "On all orders over $500." },
  { title: "Top Quality Products", body: "Hand-selected, customer approved." },
  { title: "Unbeatable Prices", body: "Wholesale pricing for everyone." },
] as const;

/** From the About Us page's opening, shortened. */
export const welcome = [
  'Shree Ganesh was founded by Shri Vrajlal Manilal Shah, the first to see the potential of the ready masala market. In 1969 he introduced "Shree Ganesh Masala."',
  'Quality has guided us ever since, by our golden words "Health Is Wealth": healthy cooking without compromising on taste and aroma.',
] as const;

/**
 * "What we do", in Sagoon's three-pillar form, with each pillar one fact from
 * the original About Us page.
 */
export const whatWeDo = [
  {
    title: "Spices since 1969",
    body: "Regular and premium spices, from the range our founder introduced as Shree Ganesh Masala.",
  },
  {
    title: "Instant Mixes",
    body: 'For changing times and busy lifestyles, we launched "Shree Ganesh Instant Mix."',
  },
  {
    title: "Tested for Quality",
    body: "Every product is tested with state-of-the-art technology and measurement before it reaches you.",
  },
] as const;

/** Exact titles, in order, as patterns for pickShowcase's lead list. */
const titles = (...names: string[]) =>
  names.map((n) => new RegExp(`^${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, " +")}$`));

/**
 * "Our Specialities": the home page's product rows, in the order the client
 * listed them in round 3 (Herbs & Spices, All Types of Flours, Snacks, Sweets,
 * Pickles, Ghee & Cold Pressed Oil, Amdavadi frozen snacks). Titles reuse the
 * original site's names where it had one. `prefer` is the lead order; spices
 * lead with pure spices, not masala blends, at the client's request.
 *
 * A row whose department has no matching lines yet (the ghee and oils, the
 * Amdavadi frozen snacks) shows a "coming soon" card instead of products.
 */
export const showcase = [
  {
    title: "Herbs & Spices",
    blurb: "Chilli powder, salt, turmeric, cloves, cardamom and more.",
    department: "herbs-and-spices",
    prefer: titles(
      "Chilli Powder Kashmiri", "Turmeric Powder", "Coriander Cumin Powder", "Cumin Seeds",
      "Coriander Powder", "Cardemom Green", "Clove", "Cinnamon Sticks Round",
      "Black Pepper", "Mustard Seeds Small", "Fennel Seeds", "Hing",
    ),
  },
  {
    title: "All Types of Flours",
    blurb: "Atta, besan, bajri, rice, jowar, ragi, rajgira and more.",
    department: "flours",
    prefer: titles(
      "Ganesh Sharbati Gold Atta", "Besan", "Bajri Flour", "Rice Flour",
      "Jowar Red Flour", "Ragi Flour", "Rajgira Flour", "Semolina Fine",
      "Ganesh Wheat Flour", "Moong Flour Yellow", "Urad Flour", "Corn Flour White",
    ),
  },
  {
    title: "Premium Snacks",
    blurb: "Amdavadi, Shree Ganesh, Lays, MoM, Sikandar and more.",
    department: "snacks",
    prefer: titles(
      "Khakhra Chilli Coriander", "Amdavadi Fafda", "Khakhra Methi", "Amdavadi Farali Chevda",
      "Khakhra Jeera", "Amdavadi Usal Gathia", "Khakhra Bajri", "Amdavadi Nylon Sev",
      "Khakhra Masala", "Amdavadi Sing Bhujia", "Khakhra Mathia", "Amdavadi Khatta Mitha Mix",
    ),
  },
  {
    title: "Indian Sweets",
    blurb: "Ladoo, gajar halwa, kaju katli, barfi, peda and more.",
    department: "sweets-and-desserts",
    prefer: titles(
      "Ganesh Moongdal Halva", "Frozen Ganesh Kesar Katli", "Ganesh Motichur Laddu", "Ganesh Besan Laddu",
      "Ganesh Kaju Katli", "Ganesh Kaju Roll", "Ganesh Kaju Kamal", "Ganesh Assort Kaju Sweets",
      "Ganesh Pista Cassata", "Frozen Milk Cake", "Frozen Gajar Halva", "Frozen Tirangi Barfi",
    ),
  },
  {
    title: "Authentic Pickles",
    blurb: "Mango pickle, chilli pickle, aamla pickle, garlic pickle and more.",
    department: "pickles",
    prefer: titles(
      "Ganesh Mango Pickle", "Ganesh Gunda Pickle", "Ganesh Garlic Pickle", "Ganesh Dabla Pickle",
      "Ganesh Green Chilli Pickle", "Ganesh Mix Pickle", "Ganesh Amba Halder Pickle", "Ganesh Gorkeri Pickle",
      "Ganesh Hot Lime Pickle", "Ganesh Chhundo", "Ganesh Kerda Pickle", "Ganesh Red Chilli Pickle",
    ),
  },
  {
    title: "Ghee & Cold Pressed Oil",
    blurb: "Pure ghee and cold pressed oils.",
    department: "oils-and-ghee",
    prefer: null,
  },
  {
    title: "Amdavadi Frozen Snacks",
    blurb: "Frozen snacks from our Amdavadi brand.",
    department: "frozen-foods",
    prefer: null,
    brand: "Amdavadi",
  },
] as const satisfies readonly {
  title: string;
  blurb: string;
  department: string;
  prefer: readonly RegExp[] | null;
  brand?: string;
}[];

/** Products per speciality row; the row swipes, so this is not a page length. */
export const SHOWCASE_ROW_LIMIT = 12;

/** Why Choose Us, from the home and About Us pages, shortened. */
export const whyChooseUs = [
  "At Shree Ganesh, our sole objective is 100% customer satisfaction. Our spices, flours, snacks, sweets and pickles hold an indispensable place on kitchen shelves.",
  "Every product that reaches the end user passes consistent testing with state-of-the-art technology and measurement, so it never falls short of the mark we set. We never compromise on quality or quantity.",
] as const;

/* ---------------------------------- About --------------------------------- */

/** The About Us page's three paragraphs, shortened. */
export const aboutFounder = [
  'The founder of Shree Ganesh, Shri Vrajlal Manilal Shah, had a vision he called "Quality Vision." Gifted with foresight and sharp business acumen, he was the first to identify the potential of the fast-growing ready masala market. In 1969, he introduced "Shree Ganesh Masala."',
  "Since the company began, quality has been our guiding force. We believe healthy cooking is the foundation of a healthy life, and our spices carry a Quality Assurance for healthy cooking without compromising on taste and aroma.",
  'Our spices and instant mixes hold a special place in our customers\' hearts because we understand their needs. Recognising the demand for products that keep up with changing times and busier lifestyles, we launched "Shree Ganesh Instant Mix."',
] as const;

export const vision =
  'The vision set by our founder, Shri Parmanand Shah, is to provide quality products to end users and earn a well-deserved place in millions of hearts, establishing the brand value of "Shree Ganesh."';
