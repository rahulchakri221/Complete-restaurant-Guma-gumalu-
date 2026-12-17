import { useEffect, useState } from "react";
import {
  Phone,
  Star,
  Plus,
  ShoppingBag,
  Utensils,
  Sparkles,
  Calendar,
  ShieldCheck,
} from "lucide-react";
import {
  RESTAURANT_INFO,
  RESTAURANT_IMAGES,
  MENU_ITEMS,
  GUEST_REVIEWS,
  RATING_DISTRIBUTION,
  MenuItem,
} from "./data/restaurantData";
import { RoyalTable3D } from "./components/RoyalTable3D";
import { VisitAndMapSection } from "./components/VisitAndMapSection";
import { OrderReservationDrawer, CartEntry } from "./components/OrderReservationDrawer";
import { CinematicHeroBackdrop } from "./components/CinematicHeroBackdrop";

type MenuCategory = "All" | MenuItem["category"];

function DishPhoto({
  src,
  alt,
  className = "",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#3A161A] via-[#26110E] to-[#1A0E0C] text-[#E8C57B] p-6 text-center ${className}`}
      >
        <Utensils className="w-8 h-8 mb-2 opacity-80" />
        <span className="text-xs font-medium tracking-wide">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export default function App() {
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>("All");
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener("gmp-quota-exceeded", onQuotaExceeded);
    return () => window.removeEventListener("gmp-quota-exceeded", onQuotaExceeded);
  }, []);

  const addToCart = (item: MenuItem, openDrawer = false) => {
    setCart((prev) => {
      const existing = prev.find((entry) => entry.item.id === item.id);
      if (existing) {
        return prev.map((entry) =>
          entry.item.id === item.id
            ? { ...entry, quantity: entry.quantity + 1 }
            : entry
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
    if (openDrawer) setDrawerOpen(true);
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.item.id === id
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  };

  const removeCartItem = (id: string) => {
    setCart((prev) => prev.filter((entry) => entry.item.id !== id));
  };

  const clearCart = () => setCart([]);

  const totalItemsInBag = cart.reduce((sum, entry) => sum + entry.quantity, 0);

  const visibleMenu =
    selectedCategory === "All"
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === selectedCategory);

  const sundayChicken = MENU_ITEMS[0];
  const sundayMutton = MENU_ITEMS[1];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6EE] text-[#1D1512]">
      {/* Demo Key Quota Exceeded Notice */}
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{" "}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{" "}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Top Bar Contract: [1-line Brand] — [4-5 nav links] — [1 primary action] */}
      <header className="sticky top-0 z-40 bg-[#FAF6EE]/95 border-b border-[#1D1512]/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-xl font-bold tracking-tight text-[#4A141E] whitespace-nowrap shrink-0"
          >
            Guma Gumalu
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A3A34]"
          >
            <a
              href="#sunday-special"
              className="hover:text-[#7A1C24] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Sunday Special
            </a>
            <a
              href="#royal-table-3d"
              className="hover:text-[#7A1C24] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              3D Table
            </a>
            <a
              href="#menu"
              className="hover:text-[#7A1C24] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Menu
            </a>
            <a
              href="#ambience"
              className="hover:text-[#7A1C24] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Ambience
            </a>
            <a
              href="#visit"
              className="hover:text-[#7A1C24] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Visit Us
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#7A1C24] text-[#FAF6EE] text-xs font-semibold hover:bg-[#5E141B] transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>
                {totalItemsInBag > 0 ? `Order (${totalItemsInBag})` : "Reserve / Order"}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* 1. Cinematic Round Table Video-Style Hero Section */}
        <CinematicHeroBackdrop>
          <p className="text-sm md:text-base font-medium text-[#E8C57B] tracking-wide">
            {RESTAURANT_INFO.teluguName}
          </p>

          <h1 className="mt-3 font-display text-[clamp(2.25rem,4.3vw,3.85rem)] font-semibold leading-[1.08] tracking-tight text-[#FAF6EE] text-balance">
            A Royal Round Table of Andhra Dum & Spice
          </h1>

          <p className="mt-4 text-base md:text-lg text-[#EDE2D2] leading-relaxed max-w-2xl">
            Experience authentic family dining on SH 57, Chinthaputhayapalli, Badvel — from steaming Chicken Lollipop Biryani and sizzling Chicken 555 to our Sunday Special Chittimuthyalu Chicken & Mutton Dum Biryani.
          </p>

          {/* Clean unboxed metadata strip */}
          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs md:text-sm text-[#E5D5BE] tabular-nums">
            <span className="inline-flex items-center gap-1 font-semibold text-[#E8C57B]">
              <Star className="w-3.5 h-3.5 fill-[#E8C57B] text-[#E8C57B]" />
              3.6 ({RESTAURANT_INFO.reviewCount} reviews)
            </span>
            <span aria-hidden="true">·</span>
            <span>{RESTAURANT_INFO.priceRange}</span>
            <span aria-hidden="true">·</span>
            <span>Dine-in · Takeaway · Delivery</span>
            <span aria-hidden="true">·</span>
            <span>{RESTAURANT_INFO.hoursSummary}</span>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#menu"
              className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-[#C6923A] text-[#180E0C] text-sm font-semibold hover:bg-[#D8A54D] transition-colors whitespace-nowrap shrink-0"
            >
              Explore Menu & Sunday Biryani
            </a>
            <a
              href={RESTAURANT_INFO.phoneHref}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#FAF6EE]/30 text-[#FAF6EE] text-sm font-medium hover:bg-[#FAF6EE]/10 transition-colors whitespace-nowrap shrink-0"
            >
              <Phone className="w-4 h-4 text-[#E8C57B]" />
              <span className="tabular-nums">{RESTAURANT_INFO.phoneDisplay}</span>
            </a>
          </div>
        </CinematicHeroBackdrop>

        {/* 2. Sunday Special Spotlight: Chittimuthyalu Dum Biryani (Chicken & Mutton) */}
        <section
          id="sunday-special"
          className="py-16 md:py-24 px-6 md:px-10 bg-[#2A0E13] text-[#FAF6EE]"
        >
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 rounded-xl overflow-hidden border border-[#E8C57B]/20 min-h-[340px]">
              <DishPhoto
                src={RESTAURANT_IMAGES.sundayChittimuthyalu}
                alt="Sunday Special Chittimuthyalu Chicken and Mutton Dum Biryani in hammered copper handi with raita and mirchi ka salan"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center space-y-6 py-2">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#E8C57B]">
                  <Calendar className="w-4 h-4" />
                  <span>Every Sunday Special · Badvel Exclusive</span>
                </div>
                <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#FAF6EE] leading-tight text-balance">
                  Chittimuthyalu Chicken & Mutton Dum Biryani
                </h2>
                <p className="text-sm font-medium text-[#E8C57B]">
                  ప్రతి ఆదివారం ప్రత్యేక చిట్టిముత్యాల చికెన్ & మటన్ దమ్ బిర్యానీ
                </p>
                <p className="text-sm md:text-base text-[#E7D8C5] leading-relaxed">
                  Prepared exclusively every Sunday with prized short-grain aromatic Andhra Chittimuthyalu pearl rice, pure cow ghee, freshly pounded Rayalaseema spices, crisp caramelized onions, and roasted cashews — sealed slow on dum with tender bone-in chicken or succulent goat cuts.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="bg-[#3B151C] border border-[#E8C57B]/20 rounded-xl p-4 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#E8C57B]">Sunday Chicken Dum</p>
                    <p className="text-base font-semibold text-[#FAF6EE] mt-0.5">
                      Chittimuthyalu Chicken
                    </p>
                    <p className="text-sm font-semibold text-[#E8C57B] tabular-nums mt-1">
                      ₹{sundayChicken.price}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addToCart(sundayChicken, true)}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#C6923A] text-[#180E0C] text-xs font-semibold hover:bg-[#D8A54D] transition-colors whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Pre-Book / Add</span>
                  </button>
                </div>

                <div className="bg-[#3B151C] border border-[#E8C57B]/20 rounded-xl p-4 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#E8C57B]">Sunday Mutton Dum</p>
                    <p className="text-base font-semibold text-[#FAF6EE] mt-0.5">
                      Chittimuthyalu Mutton
                    </p>
                    <p className="text-sm font-semibold text-[#E8C57B] tabular-nums mt-1">
                      ₹{sundayMutton.price}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addToCart(sundayMutton, true)}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#C6923A] text-[#180E0C] text-xs font-semibold hover:bg-[#D8A54D] transition-colors whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Pre-Book / Add</span>
                  </button>
                </div>
              </div>

              <p className="text-xs text-[#CDBAA4]">
                Served hot from 11:30 AM every Sunday · Family buckets & takeaway packs available on advance call at{" "}
                <a href={RESTAURANT_INFO.phoneHref} className="underline text-[#E8C57B] tabular-nums">
                  {RESTAURANT_INFO.phoneDisplay}
                </a>
                .
              </p>
            </div>
          </div>
        </section>

        {/* 3. Interactive 3D Royal Round Table Feast (Three.js) */}
        <section id="royal-table-3d" className="py-16 md:py-20 px-6 md:px-10 bg-[#180E0C] text-[#FAF6EE]">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold tracking-wider uppercase text-[#D4A146]">
                  360° Table Experience
                </p>
                <h2 className="mt-2 font-display text-3xl md:text-4xl font-semibold text-[#FAF6EE] tracking-tight text-balance">
                  Explore Our Round Family Table in 3D
                </h2>
              </div>
              <p className="text-sm text-[#CDBAA4] max-w-md">
                Drag to orbit around the copper Chittimuthyalu dum handi, Chicken Lollipop platter, Chicken 555 skillet, and butter naan basket.
              </p>
            </div>

            <RoyalTable3D />
          </div>
        </section>

        {/* 4. Photo-Rich Signature Menu */}
        <section id="menu" className="py-20 px-6 md:px-10 bg-[#FAF6EE]">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <p className="text-xs font-semibold tracking-wider uppercase text-[#7A1C24]">
                  Crafted Fresh Daily · ₹200–400 Per Person
                </p>
                <h2 className="mt-2 font-display text-3xl md:text-4xl font-semibold text-[#1D1512] tracking-tight text-balance">
                  Signature Biryanis & Starters
                </h2>
              </div>

              {/* Interactive Category Filter Segmented Control */}
              <div
                role="tablist"
                aria-label="Menu Categories"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#EAE0D0]"
              >
                {(["All", "Sunday Special", "Biryanis", "Starters & Breads"] as const).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={selectedCategory === cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        selectedCategory === cat
                          ? "bg-[#7A1C24] text-[#FAF6EE]"
                          : "text-[#4A3A34] hover:text-[#1D1512]"
                      }`}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {visibleMenu.map((item) => {
                const inCart = cart.find((c) => c.item.id === item.id);
                return (
                  <article
                    key={item.id}
                    className="flex flex-col bg-[#F4ECE0] border border-[#1D1512]/10 rounded-xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#26130E]">
                      <DishPhoto
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                      />
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-[#6B544A]">
                          <span className="font-medium text-[#7A1C24]">{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.spiceLevel}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.serves}</span>
                        </div>

                        <h3 className="mt-1.5 text-lg font-semibold text-[#1D1512] leading-snug">
                          {item.name}
                        </h3>
                        <p className="text-xs font-medium text-[#7A1C24] mt-0.5">
                          {item.teluguName}
                        </p>

                        <p className="mt-2.5 text-sm text-[#4D3B34] leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#1D1512]/10 flex items-center justify-between gap-3">
                        <span className="text-lg font-bold text-[#1D1512] tabular-nums">
                          ₹{item.price}
                        </span>

                        <button
                          type="button"
                          onClick={() => addToCart(item)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#7A1C24] text-[#FAF6EE] text-xs font-semibold hover:bg-[#5E141B] transition-colors whitespace-nowrap shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>
                            {inCart ? `Add (${inCart.quantity} in bag)` : "Add to Order"}
                          </span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. A/C Family Dining Ambience & Authentic Guest Reviews */}
        <section
          id="ambience"
          className="py-20 px-6 md:px-10 bg-[#F2EADF] border-t border-[#1D1512]/10"
        >
          <div className="max-w-6xl mx-auto space-y-16">
            {/* Ambience Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-7 rounded-xl overflow-hidden border border-[#1D1512]/10 min-h-[340px]">
                <DishPhoto
                  src={RESTAURANT_IMAGES.acDiningHall}
                  alt="Guma Gumalu A/C Family Restaurant air-conditioned dining hall with round teak tables and warm pendant lanterns"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="lg:col-span-5 flex flex-col justify-center space-y-5">
                <p className="text-xs font-semibold tracking-wider uppercase text-[#7A1C24]">
                  Air-Conditioned Family Hall
                </p>
                <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#1D1512] leading-tight text-balance">
                  Spacious A/C Comfort for Families & Travelers
                </h2>
                <p className="text-sm md:text-base text-[#4D3B34] leading-relaxed">
                  Designed around generous round teak tables so families, highway travelers along SH 57, and weekend groups can share hot dum handis, crisp starters, and tandoori breads in cool, welcoming comfort.
                </p>

                <div className="pt-2 space-y-3 border-t border-[#1D1512]/10 text-sm text-[#2E221D]">
                  <div className="flex items-start gap-3">
                    <Sparkles className="w-4 h-4 text-[#7A1C24] mt-1 shrink-0" />
                    <p>
                      <strong className="font-semibold">Fresh Batch Cooking:</strong> Biryanis and starters cooked in rotating batches; request mild salt or low-oil preparation anytime.
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-4 h-4 text-[#7A1C24] mt-1 shrink-0" />
                    <p>
                      <strong className="font-semibold">Cleanliness Commitment:</strong> Sanitized round tables, chilled drinking water, and attentive table service throughout peak hours.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Guest Reviews & Rating Breakdown */}
            <div className="pt-12 border-t border-[#1D1512]/10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                <div className="lg:col-span-4 space-y-4">
                  <p className="text-xs font-semibold tracking-wider uppercase text-[#7A1C24]">
                    Google Maps Guest Feedback
                  </p>
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-5xl font-bold text-[#1D1512] tabular-nums">
                      3.6
                    </span>
                    <div className="text-sm text-[#4D3B34]">
                      <div className="flex items-center gap-0.5 text-[#B8862D]">
                        <Star className="w-4 h-4 fill-current" />
                        <Star className="w-4 h-4 fill-current" />
                        <Star className="w-4 h-4 fill-current" />
                        <Star className="w-4 h-4 fill-current opacity-60" />
                        <Star className="w-4 h-4 opacity-30" />
                      </div>
                      <p className="mt-1 tabular-nums">386 verified Google reviews</p>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2">
                    {RATING_DISTRIBUTION.map((row) => (
                      <div key={row.stars} className="flex items-center gap-2.5 text-xs">
                        <span className="w-6 text-right font-medium tabular-nums text-[#4D3B34]">
                          {row.stars}★
                        </span>
                        <div className="flex-1 h-2 rounded-full bg-[#1D1512]/10 overflow-hidden">
                          <div
                            className="h-full bg-[#B8862D] rounded-full"
                            style={{ width: `${row.share}%` }}
                          />
                        </div>
                        <span className="w-8 text-right tabular-nums text-[#5E4A42]">
                          {row.share}%
                        </span>
                      </div>
                    ))}
                  </div>

                  <p className="text-xs text-[#5E4A42] pt-2">
                    Most mentioned dishes: Mutton Biryani (5), Chicken Dum Biryani (2), Army Chicken (2), Butter Naan (2).
                  </p>
                </div>

                <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-5">
                  {GUEST_REVIEWS.map((review) => (
                    <article
                      key={review.id}
                      className="bg-[#FAF6EE] border border-[#1D1512]/10 rounded-xl p-5 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs text-[#5E4A42]">
                          <span className="font-semibold text-[#7A1C24] tabular-nums">
                            {review.rating}.0 ★
                          </span>
                          <span>{review.date}</span>
                        </div>
                        {review.highlight && (
                          <p className="mt-2 text-xs font-semibold text-[#1D1512]">
                            {review.highlight}
                          </p>
                        )}
                        <p className="mt-2 text-sm text-[#4D3B34] leading-relaxed">
                          “{review.comment}”
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#1D1512]/10">
                        <p className="text-xs font-semibold text-[#1D1512]">
                          {review.author}
                        </p>
                        <p className="text-[11px] text-[#6B544A] mt-0.5">{review.badge}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. Interactive Google Map & Local Badvel Grounding */}
        <VisitAndMapSection />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#180E0C] text-[#E5D5BE] border-t border-[#D4A146]/20 py-12 px-6 md:px-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <p className="font-display text-xl font-semibold text-[#FAF6EE]">
              {RESTAURANT_INFO.name}
            </p>
            <p className="text-xs text-[#D4A146] mt-1">{RESTAURANT_INFO.teluguName}</p>
            <p className="text-xs text-[#BDA992] mt-2 max-w-md">
              {RESTAURANT_INFO.address} · Open daily until 10:30 PM · {RESTAURANT_INFO.phoneDisplay}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#E5D5BE]">
            <a href="#sunday-special" className="hover:text-[#D4A146] transition-colors">
              Sunday Special
            </a>
            <a href="#royal-table-3d" className="hover:text-[#D4A146] transition-colors">
              3D Table
            </a>
            <a href="#menu" className="hover:text-[#D4A146] transition-colors">
              Menu
            </a>
            <a href="#ambience" className="hover:text-[#D4A146] transition-colors">
              Ambience
            </a>
            <a href="#visit" className="hover:text-[#D4A146] transition-colors">
              Directions
            </a>
          </div>
        </div>
      </footer>

      {/* Order & Reservation Slide-Over Drawer */}
      <OrderReservationDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        cart={cart}
        onUpdateQty={updateCartQty}
        onRemoveItem={removeCartItem}
        onClearCart={clearCart}
      />
    </div>
  );
}
