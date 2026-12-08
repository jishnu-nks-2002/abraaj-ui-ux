import p200 from "@/assets/p200.png";
import p330 from "@/assets/p330.png";
import palk from "@/assets/palk.png";
import p500 from "@/assets/p500.png";
import p1500 from "@/assets/p1500.png";
import p5gal from "@/assets/p5gal.png";
import ptissue from "@/assets/ptissue.png";
import video1 from "@/assets/video/video-1.mp4";
import video1Poster from "@/assets/video/video-1-poster.jpg";
import banner1 from "@/assets/banner-1.png";
import Banner2 from "@/assets/banner-2.png";
import videop1 from "@/assets/p1-video-white.mp4";
import sidevideo1 from "@/assets/side-video-1.mp4";
import sidevideo2 from "@/assets/side-video-2.mp4";
import moment1 from "@/assets/p-1-video.mp4";
import moment2 from "@/assets/p-2-video.mp4";
import moment3 from "@/assets/p1-video-white.mp4";
import abraajBanner500 from "@/assets/abraaj-banner-500ml.jpg";
import abraajBanner5Gal from "@/assets/abraaj-banner-5gallon.jpg";
import abraajBanner1500 from "@/assets/abraaj-banner-1500ml.jpg";
import sectionPureVideo from "@/assets/video/section-pure.mp4";
import sectionPurePoster from "@/assets/video/section-pure-poster.jpg";
import sectionAlkalineVideo from "@/assets/video/section-alkaline.mp4";
import sectionAlkalinePoster from "@/assets/video/section-alkaline-poster.jpg";
import sectionGallonsVideo from "@/assets/video/section-gallons.mp4";
import sectionGallonsPoster from "@/assets/video/section-gallons-poster.jpg";

export type Product = {
  id: string;
  name: string;
  size: string;
  pack: string;
  price: number;
  category: "Bottles" | "Gallons" | "Alkaline" | "Essentials" | "Booklets";
  image: string;
  blurb: string;
  /** Points earned when this product is ordered (loyalty rewards). */
  points: number;
  /** Digital products are issued instantly at checkout: no delivery, no delivery fee. */
  digital?: boolean;
  /** Set on e-coupon booklets: what the booklet contains. */
  booklet?: BookletSpec;
};

/** An e-coupon booklet: `coupons` prepaid coupons, each worth one unit of `redeemsFor`. */
export type BookletSpec = {
  /** "Starter", "Family", "Office" */
  label: string;
  coupons: number;
  /** Product id each coupon pays for (the 5 Gallon refill). */
  redeemsFor: string;
  validityMonths: number;
  /** Cover colours, used for the booklet art and the 3D cover. */
  cover: { from: string; to: string; foil: string };
  tag?: string;
};

export const products: Product[] = [
  {
    id: "gal5",
    name: "Abraaj 5 Gallon",
    size: "18.9 L",
    pack: "Single bottle",
    price: 1,
    category: "Gallons",
    image: p5gal,
    blurb: "Home and office dispenser bottle, sealed and delivered fresh.",
    points: 60,
  },
  {
    id: "gal5x2",
    name: "Abraaj 5 Gallon",
    size: "18.9 L",
    pack: "Pack of 2",
    price: 1.9,
    category: "Gallons",
    image: p5gal,
    blurb: "Two sealed dispenser bottles, delivered together and always in stock.",
    points: 120,
  },
  {
    id: "ml500",
    name: "Abraaj 500 ml",
    size: "500 ml",
    pack: "Pack of 24",
    price: 0.75,
    category: "Bottles",
    image: p500,
    blurb: "The everyday bottle for desks, cars and gym bags.",
    points: 45,
  },
  {
    id: "l15",
    name: "Abraaj 1.5 Litre",
    size: "1.5 L",
    pack: "Pack of 6",
    price: 0.9,
    category: "Bottles",
    image: p1500,
    blurb: "Family size bottle for the dinner table and long days out.",
    points: 55,
  },
  {
    id: "gal5disp",
    name: "Abraaj Disposable Gallon",
    size: "18.9 L",
    pack: "Single bottle · no return",
    price: 1.5,
    category: "Gallons",
    image: p5gal,
    blurb: "One-way 5 gallon bottle. Use it and recycle it, no empty bottle to hand back.",
    points: 70,
  },
  // Alkaline comes in one bottle size (330 ml), sold as a single bottle or a case.
  {
    id: "alk330x1",
    name: "Abraaj Alkaline 330 ml",
    size: "330 ml",
    pack: "Single bottle",
    price: 0.075,
    category: "Alkaline",
    image: palk,
    blurb: "Balanced pH 8+ alkaline water in a compact bottle.",
    points: 5,
  },
  {
    id: "alk330",
    name: "Abraaj Alkaline 330 ml",
    size: "330 ml",
    pack: "Case of 24",
    price: 1.5,
    category: "Alkaline",
    image: palk,
    blurb: "A case of 24 balanced pH 8+ alkaline bottles.",
    points: 90,
  },
  {
    id: "ml330",
    name: "Abraaj 330 ml",
    size: "330 ml",
    pack: "Pack of 24",
    price: 0.65,
    category: "Bottles",
    image: p330,
    blurb: "Small, light and perfect for meetings and events.",
    points: 40,
  },
  {
    id: "ml200",
    name: "Abraaj 200 ml",
    size: "200 ml",
    pack: "Pack of 48",
    price: 1.2,
    category: "Bottles",
    image: p200,
    blurb: "Mini bottles for kids, cafes and hospitality trays.",
    points: 70,
  },
  {
    id: "tissue",
    name: "Abraaj Facial Tissue",
    size: "150 x 2 ply",
    pack: "Single box",
    price: 0.35,
    category: "Essentials",
    image: ptissue,
    blurb: "Soft everyday tissues to add to your water delivery.",
    points: 20,
  },
  {
    id: "tissue10",
    name: "Abraaj Facial Tissue",
    size: "150 x 2 ply",
    pack: "Box of 10",
    price: 2.5,
    category: "Essentials",
    image: ptissue,
    blurb: "A box of 10 soft everyday tissue packs, the better value for the home or office.",
    points: 150,
  },
];

export const categories = ["All", "Bottles", "Gallons", "Alkaline", "Essentials"] as const;

/* ------------------------------------------------------------------ */
/* E-coupon booklets                                                   */
/* ------------------------------------------------------------------ */
/*
 * Booklets are ordinary catalogue products (so the cart, checkout, orders and
 * points all work unchanged), kept out of `products` so they don't appear in the
 * shop grid. Each coupon inside pays for one 5 Gallon bottle.
 *
 * There is only one booklet now: the 20-coupon Family booklet.
 */

/** The product an e-coupon pays for. */
export const GALLON_ID = "gal5";

/** Small booklet illustration (SVG data URI) used as the product image in cart and orders. */
function bookletArt(count: number, cover: BookletSpec["cover"]) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${cover.from}"/><stop offset="1" stop-color="${cover.to}"/></linearGradient></defs>
<rect x="30" y="16" width="66" height="92" rx="6" fill="#d9e4f5"/>
<rect x="26" y="13" width="66" height="92" rx="6" fill="#eef3fb"/>
<rect x="22" y="10" width="66" height="92" rx="6" fill="url(#g)"/>
<rect x="22" y="10" width="7" height="92" rx="3" fill="#000" opacity=".16"/>
<rect x="36" y="22" width="44" height="13" rx="6.5" fill="#fff" opacity=".95"/>
<text x="58" y="31.5" font-family="Arial,sans-serif" font-size="8" font-weight="700" fill="${cover.from}" text-anchor="middle">ABRAAJ</text>
<text x="58" y="70" font-family="Arial,sans-serif" font-size="30" font-weight="800" fill="#fff" text-anchor="middle">${count}</text>
<text x="58" y="82" font-family="Arial,sans-serif" font-size="7" font-weight="700" fill="#fff" text-anchor="middle" letter-spacing=".6">COUPONS</text>
<rect x="36" y="89" width="44" height="3" rx="1.5" fill="${cover.foil}"/>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const bookletSpecs: (BookletSpec & { id: string; price: number; points: number })[] = [
  {
    id: "bk20",
    label: "Family",
    coupons: 20,
    redeemsFor: GALLON_ID,
    validityMonths: 12,
    price: 17.5,
    points: 650,
    cover: { from: "#1c2f86", to: "#2f8fd6", foil: "#e9c46a" },
    tag: "Most popular",
  },
];

export const bookletProducts: Product[] = bookletSpecs.map(({ id, price, points, ...spec }) => ({
  id,
  name: `${spec.coupons} Gallon booklet`,
  size: `${spec.coupons} coupons`,
  pack: `Valid ${spec.validityMonths} months`,
  price,
  category: "Booklets",
  image: bookletArt(spec.coupons, spec.cover),
  blurb: `${spec.coupons} e-coupons, each good for one Abraaj 5 Gallon bottle.`,
  points,
  digital: true,
  booklet: spec,
}));

export type Plan = {
  id: string;
  name: string;
  every: string;
  discount: string;
  note: string;
};

export const plans: Plan[] = [
  { id: "weekly", name: "Weekly", every: "Every 7 days", discount: "Save 15%", note: "Best for families" },
  { id: "biweekly", name: "Bi-weekly", every: "Every 14 days", discount: "Save 10%", note: "Most popular" },
  { id: "monthly", name: "Monthly", every: "Every 30 days", discount: "Save 5%", note: "Light usage" },
];

/**
 * How long a subscription runs. A subscription line in the cart carries both a
 * frequency (`plans` above — how often it's delivered) and a duration (below —
 * for how long), which together give the start / end / next-delivery dates.
 */
export type Duration = {
  id: string;
  label: string;
  value: number;
  unit: "MONTH" | "YEAR";
};

export const durations: Duration[] = [
  { id: "3m", label: "3 months", value: 3, unit: "MONTH" },
  { id: "6m", label: "6 months", value: 6, unit: "MONTH" },
  { id: "1y", label: "1 year", value: 1, unit: "YEAR" },
  { id: "2y", label: "2 years", value: 2, unit: "YEAR" },
];

export const DEFAULT_DURATION = "1y";

export function durationById(id: string | undefined) {
  return durations.find((d) => d.id === id) ?? durations.find((d) => d.id === DEFAULT_DURATION)!;
}

/** Days between deliveries for each frequency plan. */
export const PLAN_INTERVAL_DAYS: Record<string, number> = {
  weekly: 7,
  biweekly: 14,
  monthly: 30,
};

/* ------------------------------------------------------------------ */
/* Deal pricing                                                        */
/* ------------------------------------------------------------------ */

/** Percentage knocked off the list price for the one-time deal price. */
export const DEAL_OFF = 10;
/** Percentage knocked off the list price when the customer subscribes. */
export const SUB_OFF = 15;

/** Points already earned from past orders, shown before anything is in the cart. */
export const BASE_POINTS = 480;

export function money(n: number) {
  // Kuwaiti dinar has 3 decimal places (1 KWD = 1,000 fils).
  return (Math.round(n * 1000) / 1000).toFixed(3);
}

export function dealPrices(price: number) {
  return {
    was: price,
    oneTime: price * (1 - DEAL_OFF / 100),
    sub: price * (1 - SUB_OFF / 100),
  };
}

export function byId(id: string) {
  return products.find((p) => p.id === id) ?? bookletProducts.find((p) => p.id === id);
}

/* ------------------------------------------------------------------ */
/* Hero banner (home carousel) — content-managed, each slide points     */
/* somewhere via `link` instead of a hardcoded onClick.                */
/* ------------------------------------------------------------------ */

/**
 * Where a hero slide's CTA button sends the customer:
 * - "product"  -> opens the product sheet for that exact product id
 * - "category" -> jumps to Shop, pre-filtered to that category
 * - "tab"      -> switches straight to a named app tab (e.g. "plan")
 * Keep the "tab" union in sync with the app's Tab type.
 */
export type HeroLink =
  | { type: "product"; productId: string }
  | { type: "category"; category: (typeof categories)[number] }
  | { type: "tab"; tab: "home" | "shop" | "deals" | "plan" | "cart" | "account" };

export type HeroSlide = {
  badge: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  image: string;
  imageAlt: string;
  /** Optional: when provided, the video plays full-bleed instead of the image. */
  video?: string;
  poster?: string;
  /**
   * Optional: the image is a finished banner artwork (logo, copy and product
   * already designed in). It is shown full-bleed without the gradient / text
   * overlay, and the whole slide is tappable.
   */
  artwork?: boolean;
  /** Optional CSS object-position for the image, to keep the product in frame. */
  imagePosition?: string;
  link: HeroLink;
};

export const heroSlides: HeroSlide[] = [
  {
    badge: "Abraaj water",
    title: "Pure. Safe. Refreshing.",
    subtitle: "Abraaj 500 ml bottles.",
    ctaLabel: "Shop now",
    image: abraajBanner500,
    imageAlt: "Abraaj Water 500 ml bottle — pure water, safe & healthy, cool refreshment, eco friendly",
    artwork: true,
    imagePosition: "35% center",
    link: { type: "product", productId: "ml500" },
  },
  {
    badge: "Abraaj water",
    title: "5 gallon, delivered",
    subtitle: "Abraaj 5 gallon bottle.",
    ctaLabel: "Order now",
    image: abraajBanner5Gal,
    imageAlt: "Abraaj Water 5 gallon bottle — pure water, safe & healthy, cool refreshment, eco friendly",
    artwork: true,
    imagePosition: "35% center",
    link: { type: "product", productId: "gal5" },
  },
  {
    badge: "Abraaj water",
    title: "Abraaj 1.5 L",
    subtitle: "Pure refreshment.",
    ctaLabel: "Shop now",
    image: abraajBanner1500,
    imageAlt: "Abraaj Water 1.5 L bottle on a rock with a water splash",
    artwork: true,
    imagePosition: "35% center",
    link: { type: "product", productId: "l15" },
  },
  {
    badge: "Subscribe & save",
    title: "Up to 15% off every delivery",
    subtitle: "Pause or skip any time.",
    ctaLabel: "Start a plan",
    // Dummy video slide — swap for a real hero clip whenever one's ready.
    video: videop1,
    poster: video1Poster,
    image: products[0]!.image,
    imageAlt: "Abraaj 5 gallon bottle",
    link: { type: "tab", tab: "plan" },
  },
  {
    badge: "Free delivery",
    title: "Free delivery over KWD 4",
    subtitle: "Same-day drop-off across Dubai.",
    ctaLabel: "Shop now",
    image: banner1,
    imageAlt: "Abraaj water bottles",
    link: { type: "category", category: "Bottles" },
  },
  {
    badge: "New",
    title: "Try Abraaj Alkaline",
    subtitle: "Balanced pH 8+ for everyday hydration.",
    ctaLabel: "Explore",
    image: Banner2,
    imageAlt: "Abraaj Alkaline bottle",
    link: {
      type: "product",
      productId: products.find((p) => p.category === "Alkaline")?.id ?? products[0]!.id,
    },
  },
];

/* ------------------------------------------------------------------ */
/* Category showcases (video / photo banner + two deal cards)          */
/* ------------------------------------------------------------------ */

export type Tone = "blue" | "red" | "green" | "sand";

export type Showcase = {
  id: string;
  /** Small label printed between the two hairlines above the banner. */
  label: string;
  headline: string;
  headlineAccent: string;
  /** Text inside the round "starburst" badge on the banner. */
  badge: string;
  /** Repeating text that runs along the diagonal ribbon. */
  ribbon: string;
  tone: Tone;
  /** Optional looping background video for the banner. */
  video?: string;
  poster?: string;
  productIds: string[];
  /** Category the "see all" link filters the shop by. */
  filter: (typeof categories)[number];
};

export const showcases: Showcase[] = [
  {
    id: "pure",
    label: "Pure",
    headline: "Hydrate their day,",
    headlineAccent: "the Abraaj way",
    badge: "Compact to carry",
    ribbon: "Return refreshed",
    tone: "blue",
    video: sectionPureVideo,
    poster: sectionPurePoster,
    productIds: ["ml200", "ml500"],
    filter: "Bottles",
  },
  {
    id: "alkaline",
    label: "Alkaline",
    headline: "Balance every sip,",
    headlineAccent: "pH 8+ all day",
    badge: "Balanced pH 8+",
    ribbon: "Stay balanced",
    tone: "green",
    video: sectionAlkalineVideo,
    poster: sectionAlkalinePoster,
    // Single bottle + case: the only Alkaline size.
    productIds: ["alk330x1", "alk330"],
    filter: "Alkaline",
  },
  {
    id: "gallons",
    label: "Gallons",
    headline: "Refills at home,",
    headlineAccent: "never run dry",
    badge: "Sealed at source",
    ribbon: "Return refreshed",
    tone: "red",
    video: sectionGallonsVideo,
    poster: sectionGallonsPoster,
    productIds: ["gal5", "gal5x2"],
    filter: "Gallons",
  },
  {
    id: "essentials",
    label: "Essentials",
    headline: "Little messes,",
    headlineAccent: "Abraaj has it covered",
    badge: "Gentle on skin",
    ribbon: "Everyday care",
    tone: "sand",
    video: sidevideo2,
    productIds: ["tissue", "tissue10"],
    filter: "Essentials",
  },
];

/* ------------------------------------------------------------------ */
/* Moments (tall, swipeable lifestyle cards)                           */
/* ------------------------------------------------------------------ */

export type Moment = {
  id: string;
  title: string;
  caption: string;
  tone: Tone;
  /** Product / lifestyle image sitting on the card. Swap for a photo when you have one. */
  image: string;
  /** Optional looping video used as the card background. */
  video?: string;
  poster?: string;
};

export const moments: Moment[] = [
  {
    id: "m1",
    title: "Bold impression",
    caption: "Alkaline on the move",
    tone: "green",
    image: palk,
    video: moment1,
    poster: video1Poster,
  },
  {
    id: "m2",
    title: "Road trip ready",
    caption: "1.5 L for the long drive",
    tone: "blue",
    image: p1500,
    video: moment2,
    
  },
  {
    id: "m3",
    title: "Desk companion",
    caption: "500 ml, always in reach",
    tone: "red",
    image: p500,
    video: moment3,
    
  },
  {
    id: "m4",
    title: "Kitchen refill",
    caption: "5 gallon, delivered",
    tone: "sand",
    image: p5gal,
    video: sidevideo2,
   
  },
];

/* ------------------------------------------------------------------ */
/* Sidebar menu                                                        */
/* ------------------------------------------------------------------ */

export const APP_VERSION = "1.0.0 (1)";