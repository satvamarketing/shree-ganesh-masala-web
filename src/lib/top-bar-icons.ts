import {
  Amphora,
  Candy,
  Clock,
  Coffee,
  Cookie,
  Droplet,
  Flame,
  Gift,
  Heart,
  Leaf,
  type LucideIcon,
  Megaphone,
  Package,
  Percent,
  Phone,
  Snowflake,
  Sparkles,
  Sprout,
  Star,
  Truck,
  Wheat,
} from "lucide-react";

/**
 * The icons staff can choose for a top bar message, by stored name, with the
 * plain name shown in the admin. The first four are the original site's
 * (lucide has no jar, so the amphora stands in).
 */
export const TOP_BAR_ICONS: Record<string, { Icon: LucideIcon; label: string }> = {
  sprout: { Icon: Sprout, label: "Seedling" },
  cookie: { Icon: Cookie, label: "Cookie" },
  jar: { Icon: Amphora, label: "Jar" },
  droplet: { Icon: Droplet, label: "Drop of oil" },
  wheat: { Icon: Wheat, label: "Wheat" },
  flame: { Icon: Flame, label: "Flame" },
  candy: { Icon: Candy, label: "Sweet" },
  snowflake: { Icon: Snowflake, label: "Frozen" },
  leaf: { Icon: Leaf, label: "Leaf" },
  coffee: { Icon: Coffee, label: "Cup" },
  gift: { Icon: Gift, label: "Gift" },
  truck: { Icon: Truck, label: "Delivery truck" },
  package: { Icon: Package, label: "Box" },
  percent: { Icon: Percent, label: "Offer" },
  star: { Icon: Star, label: "Star" },
  sparkles: { Icon: Sparkles, label: "Sparkles" },
  megaphone: { Icon: Megaphone, label: "Announcement" },
  heart: { Icon: Heart, label: "Heart" },
  clock: { Icon: Clock, label: "Clock" },
  phone: { Icon: Phone, label: "Phone" },
};
