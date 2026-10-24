/**
 * The shop's business details (spec: Business details), as the site uses
 * them. Staff edit one row in the admin; everything here is worked out from
 * it, so the hours text and Google's opening hours can never disagree.
 */

export const DAYS = [
  { key: "mon", short: "Mon", long: "Monday", schema: "Monday" },
  { key: "tue", short: "Tue", long: "Tuesday", schema: "Tuesday" },
  { key: "wed", short: "Wed", long: "Wednesday", schema: "Wednesday" },
  { key: "thu", short: "Thu", long: "Thursday", schema: "Thursday" },
  { key: "fri", short: "Fri", long: "Friday", schema: "Friday" },
  { key: "sat", short: "Sat", long: "Saturday", schema: "Saturday" },
  { key: "sun", short: "Sun", long: "Sunday", schema: "Sunday" },
] as const;
export type DayKey = (typeof DAYS)[number]["key"];

/** The row as stored. */
export type BusinessRow = {
  phone: string;
  email: string;
  street: string;
  suburb: string;
  state: string;
  postcode: string;
  /** Open days, e.g. "mon,tue,wed,thu,fri". */
  openDays: string;
  /** 24-hour "HH:MM". */
  opensAt: string;
  closesAt: string;
  gstNote: string;
  abn: string;
  facebook: string;
  instagram: string;
};

export type Business = BusinessRow & {
  phoneHref: string;
  /** "Shed 3/32 Success St, Acacia Ridge QLD 4110". */
  address: string;
  hours: {
    days: DayKey[];
    /** "Mon–Fri 10am – 3:30pm" */
    short: string;
    /** "Closed weekends", or "" when open every day. */
    note: string;
    /** "Monday to Friday: 10am to 3:30pm. Weekends closed." */
    long: string;
  };
};

/** "0490 729 900" → "tel:+61490729900". */
export function phoneHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return `tel:${digits}`;
  return `tel:+61${digits.replace(/^0/, "")}`;
}

/** "15:30" → "3:30pm", "10:00" → "10am", "12:00" → "12pm". */
export function clockTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}${m ? `:${String(m).padStart(2, "0")}` : ""}${h < 12 ? "am" : "pm"}`;
}

/** Runs of consecutive days, in week order: Mon–Fri and Sun are two runs. */
function runs(days: DayKey[]): (typeof DAYS)[number][][] {
  const out: (typeof DAYS)[number][][] = [];
  for (const day of DAYS) {
    if (!days.includes(day.key)) continue;
    const last = out.at(-1);
    const previous = DAYS[DAYS.indexOf(day) - 1];
    if (last && previous && last.at(-1) === previous) last.push(day);
    else out.push([day]);
  }
  return out;
}

const and = (words: string[]) =>
  words.length <= 1 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;

export function describeHours(openDays: DayKey[], opensAt: string, closesAt: string): Business["hours"] {
  const open = runs(openDays);
  const closed = DAYS.filter((d) => !openDays.includes(d.key));
  // Three or more days in a row read as a range; shorter runs are listed.
  const shortDays =
    closed.length === 0
      ? "Every day"
      : open.map((r) => (r.length >= 3 ? `${r[0].short}–${r.at(-1)!.short}` : r.map((d) => d.short).join(", "))).join(", ");
  const longDays =
    closed.length === 0
      ? "Every day"
      : and(open.flatMap((r) => (r.length >= 3 ? [`${r[0].long} to ${r.at(-1)!.long}`] : r.map((d) => d.long))));
  const weekends = closed.length === 2 && closed[0].key === "sat" && closed[1].key === "sun";

  return {
    days: openDays,
    short: `${shortDays} ${clockTime(opensAt)} – ${clockTime(closesAt)}`,
    note: closed.length === 0 ? "" : weekends ? "Closed weekends" : `Closed ${and(closed.map((d) => d.long))}`,
    long:
      `${longDays}: ${clockTime(opensAt)} to ${clockTime(closesAt)}.` +
      (closed.length === 0 ? "" : weekends ? " Weekends closed." : ` ${and(closed.map((d) => d.long))} closed.`),
  };
}

export function toBusiness(row: BusinessRow): Business {
  const days = row.openDays.split(",").filter((d): d is DayKey => DAYS.some((x) => x.key === d));
  return {
    ...row,
    phoneHref: phoneHref(row.phone),
    address: `${row.street}, ${row.suburb} ${row.state} ${row.postcode}`,
    hours: describeHours(days, row.opensAt, row.closesAt),
  };
}
