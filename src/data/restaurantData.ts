export interface MenuItem {
  id: string;
  name: string;
  teluguName: string;
  category: "Sunday Special" | "Biryanis" | "Starters & Breads";
  price: number;
  spiceLevel: "Mild" | "Medium" | "Andhra Spice";
  tag?: string;
  description: string;
  image: string;
  serves: string;
}

export interface GuestReview {
  id: string;
  author: string;
  badge: string;
  date: string;
  rating: number;
  highlight?: string;
  comment: string;
}

export const RESTAURANT_IMAGES = {
  heroRoundTable: "/src/assets/images/hero_round_table_feast_1797468796935.jpg",
  sundayChittimuthyalu: "/src/assets/images/sunday_chittimuthyalu_biryani_1797468797362.jpg",
  chickenLollipopBiryani: "/src/assets/images/chicken_lollipop_biryani_1797468797341.jpg",
  chicken555: "/src/assets/images/chicken_555_starter_1797468795596.jpg",
  muttonAndArmy: "/src/assets/images/mutton_dum_army_chicken_1797468798048.jpg",
  acDiningHall: "/src/assets/images/ac_family_dining_ambience_1797468799135.jpg",
} as const;

export const RESTAURANT_INFO = {
  name: "Guma Gumalu A/C Family Restaurant",
  shortName: "Guma Gumalu",
  teluguName: "ఘుమ ఘుమలు A/C ఫ్యామిలీ రెస్టారెంట్",
  rating: 3.6,
  reviewCount: 386,
  priceRange: "₹200–400 per person",
  plusCode: "P3RC+XPV",
  address: "P3RC+XPV, SH 57, Chinthaputhayapalli, Badvel, Andhra Pradesh 516233",
  phoneDisplay: "9052222525",
  phoneHref: "tel:+919052222525",
  hoursSummary: "Open daily · Closes 10:30 PM",
  coordinates: {
    lat: 14.7429,
    lng: 79.0544,
  },
  googleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Guma+Gumalu+AC+Family+Restaurant+SH+57+Chinthaputhayapalli+Badvel+Andhra+Pradesh+516233",
  services: ["Dine-in", "Takeaway", "Delivery"],
} as const;

export const MENU_ITEMS: MenuItem[] = [
  {
    id: "sunday-chittimuthyalu-chicken",
    name: "Sunday Chittimuthyalu Chicken Dum Biryani",
    teluguName: "సండే చిట్టిముత్యాల చికెన్ దమ్ బిర్యానీ",
    category: "Sunday Special",
    price: 290,
    spiceLevel: "Andhra Spice",
    tag: "Every Sunday Only",
    description:
      "Fragrant short-grain Andhra Chittimuthyalu pearl rice layered with slow-marinated bone-in chicken, pure ghee, crisp fried onions, and roasted cashews, sealed on dum.",
    image: RESTAURANT_IMAGES.sundayChittimuthyalu,
    serves: "1–2 Guests",
  },
  {
    id: "sunday-chittimuthyalu-mutton",
    name: "Sunday Chittimuthyalu Mutton Dum Biryani",
    teluguName: "సండే చిట్టిముత్యాల మటన్ దమ్ బిర్యానీ",
    category: "Sunday Special",
    price: 360,
    spiceLevel: "Andhra Spice",
    tag: "Sunday Chef Signature",
    description:
      "Tender slow-braised goat cuts cooked inside aromatic Chittimuthyalu rice with saffron, fresh pudina, whole Rayalaseema spices, served with mirchi ka salan and raita.",
    image: RESTAURANT_IMAGES.sundayChittimuthyalu,
    serves: "1–2 Guests",
  },
  {
    id: "chicken-lollipop-biryani",
    name: "Chicken Lollipop Biryani",
    teluguName: "చికెన్ లాలిపాప్ బిర్యానీ",
    category: "Biryanis",
    price: 310,
    spiceLevel: "Medium",
    tag: "House Favourite",
    description:
      "Crispy frenched chicken lollipops glazed in smoky red Andhra masala, crowned over steaming spice-infused dum biryani rice with mint raita.",
    image: RESTAURANT_IMAGES.chickenLollipopBiryani,
    serves: "1–2 Guests",
  },
  {
    id: "royal-mutton-dum-biryani",
    name: "Mutton Dum Biryani",
    teluguName: "మటన్ దమ్ బిర్యానీ",
    category: "Biryanis",
    price: 350,
    spiceLevel: "Andhra Spice",
    tag: "Top Reviewed",
    description:
      "Classic copper-handi dum biryani with succulent spiced mutton pieces, long-grain saffron basmati, caramelized shallots, and rich salan.",
    image: RESTAURANT_IMAGES.muttonAndArmy,
    serves: "1–2 Guests",
  },
  {
    id: "chicken-dum-biryani",
    name: "Chicken Dum Biryani",
    teluguName: "చికెన్ దమ్ బిర్యానీ",
    category: "Biryanis",
    price: 260,
    spiceLevel: "Medium",
    description:
      "Our everyday Badvel favorite — tender spiced chicken sealed under saffron-kissed rice, served hot with cooling onion raita and tangy gravy.",
    image: RESTAURANT_IMAGES.heroRoundTable,
    serves: "1–2 Guests",
  },
  {
    id: "chicken-555",
    name: "Chicken 555",
    teluguName: "చికెన్ 555",
    category: "Starters & Breads",
    price: 250,
    spiceLevel: "Andhra Spice",
    tag: "Menu Highlight",
    description:
      "Boneless chicken strips flash-tossed with garlic, slit green chillies, crisp curry leaves, and house crimson spice glaze, finished with charred lemon.",
    image: RESTAURANT_IMAGES.chicken555,
    serves: "2–3 Guests",
  },
  {
    id: "army-chicken",
    name: "Army Chicken",
    teluguName: "ఆర్మీ చికెన్",
    category: "Starters & Breads",
    price: 240,
    spiceLevel: "Andhra Spice",
    description:
      "Crisp golden fried chicken tossed with roasted dry red chillies, aromatic curry leaf tadka, and crushed black pepper — a beloved local table starter.",
    image: RESTAURANT_IMAGES.muttonAndArmy,
    serves: "2 Guests",
  },
  {
    id: "butter-naan-combo",
    name: "Tandoori Butter Naan & Gravy Pair",
    teluguName: "బటర్ నాన్ & గ్రేవీ",
    category: "Starters & Breads",
    price: 160,
    spiceLevel: "Mild",
    description:
      "Hand-stretched clay-oven naans brushed generously with melted butter and fresh coriander, paired with rich house curry.",
    image: RESTAURANT_IMAGES.muttonAndArmy,
    serves: "2 Guests",
  },
];

export const POPULAR_TIMES = [
  { hour: "9a", label: "9 AM", level: 24, note: "Morning tiffin & early travel" },
  { hour: "12p", label: "12 PM", level: 68, note: "Lunch rush begins" },
  { hour: "1p", label: "1 PM", level: 92, note: "Peak family lunch" },
  { hour: "3p", label: "3 PM", level: 48, note: "Relaxed afternoon dining" },
  { hour: "6p", label: "6 PM", level: 55, note: "Evening starters & tea" },
  { hour: "8p", label: "8 PM", level: 96, note: "Peak A/C family dinner" },
  { hour: "9p", label: "9 PM", level: 84, note: "Late dinner & takeaway" },
];

export const GUEST_REVIEWS: GuestReview[] = [
  {
    id: "vinodkumar",
    author: "Vinodkumar Anamala",
    badge: "Local Guide · 20 reviews",
    date: "1 month ago",
    rating: 5,
    highlight: "Budget friendly · Nice service",
    comment: "Tasty food and budget friendly, nice service. Food: 5/5.",
  },
  {
    id: "kalyan",
    author: "Kalyan Teja",
    badge: "Local Guide · 621 reviews",
    date: "Google Maps Guide",
    rating: 4,
    highlight: "Ambience & Value",
    comment:
      "Good taste and value pricing. First let me talk about ambience — better than many places in the Badvel vicinity, comfortable for families.",
  },
  {
    id: "ramesh",
    author: "RAMESH L V",
    badge: "Local Guide · 298 reviews",
    date: "5 months ago",
    rating: 2,
    highlight: "Feedback We Acted On",
    comment:
      "Shared concern on excess salt, oiliness, and table cleaning. We took this feedback seriously — implementing lighter spice balance options and hourly A/C hall sanitization.",
  },
];

export const RATING_DISTRIBUTION = [
  { stars: 5, share: 42 },
  { stars: 4, share: 24 },
  { stars: 3, share: 13 },
  { stars: 2, share: 7 },
  { stars: 1, share: 14 },
];
