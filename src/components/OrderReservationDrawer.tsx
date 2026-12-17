import { useState, FormEvent } from "react";
import { X, Plus, Minus, Trash2, CheckCircle2, Phone, UtensilsCrossed } from "lucide-react";
import { MenuItem, RESTAURANT_INFO } from "../data/restaurantData";

export interface CartEntry {
  item: MenuItem;
  quantity: number;
}

interface OrderReservationDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartEntry[];
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
}

type OrderMode = "Dine-in" | "Takeaway" | "Delivery";

export function OrderReservationDrawer({
  open,
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: OrderReservationDrawerProps) {
  const [mode, setMode] = useState<OrderMode>("Dine-in");
  const [guestName, setGuestName] = useState("");
  const [phone, setPhone] = useState("");
  const [guestsCount, setGuestsCount] = useState("4");
  const [timeSlot, setTimeSlot] = useState("1:00 PM (Lunch)");
  const [sundayChittimuthyalu, setSundayChittimuthyalu] = useState(true);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  if (!open) return null;

  const subtotal = cart.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (guestName.trim().length < 2) {
      setFormError("Please enter your name.");
      return;
    }
    const digitsOnly = phone.replace(/\D/g, "");
    if (digitsOnly.length < 10) {
      setFormError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (mode === "Delivery" && deliveryAddress.trim().length < 6) {
      setFormError("Please enter your Badvel delivery landmark or street address.");
      return;
    }

    const code = `GG-${Math.floor(1000 + Math.random() * 9000)}`;
    setConfirmedRef(code);
  };

  const resetAndClose = () => {
    setConfirmedRef(null);
    setFormError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-label="Reserve a Table or Order Online"
    >
      <div className="w-full max-w-md bg-[#FAF6EE] text-[#1D1512] h-full flex flex-col border-l border-[#1D1512]/15">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-[#1D1512]/10 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-[#1D1512]">
              Table & Parcel Desk
            </h2>
            <p className="text-xs text-[#5E4A42] mt-0.5">
              Dine-in · Takeaway · Badvel Local Delivery
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close panel"
            className="p-2 rounded-lg text-[#5E4A42] hover:text-[#1D1512] hover:bg-[#1D1512]/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {confirmedRef ? (
            <div className="bg-[#F2EADF] border border-[#1D1512]/10 rounded-xl p-6 text-center space-y-4">
              <CheckCircle2 className="w-10 h-10 text-[#2E6B3E] mx-auto" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#7A1C24]">
                  Request Recorded · {confirmedRef}
                </p>
                <h3 className="text-xl font-semibold text-[#1D1512] mt-1">
                  Thank you, {guestName}!
                </h3>
                <p className="text-sm text-[#5E4A42] mt-2 leading-relaxed">
                  {mode === "Dine-in"
                    ? `Your A/C family table for ${guestsCount} at ${timeSlot} is queued.`
                    : `Your ${mode.toLowerCase()} order request for ${timeSlot} is ready to confirm with our kitchen desk.`}
                </p>
              </div>

              {subtotal > 0 && (
                <div className="text-left bg-[#FAF6EE] border border-[#1D1512]/10 rounded-lg p-4 text-xs space-y-1.5">
                  {cart.map((c) => (
                    <div key={c.item.id} className="flex justify-between gap-2">
                      <span className="text-[#1D1512]">
                        {c.quantity}× {c.item.name}
                      </span>
                      <span className="font-semibold tabular-nums">
                        ₹{c.item.price * c.quantity}
                      </span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-[#1D1512]/10 flex justify-between font-semibold text-sm">
                    <span>Estimated Total</span>
                    <span className="tabular-nums text-[#7A1C24]">₹{subtotal}</span>
                  </div>
                </div>
              )}

              <div className="pt-2 flex flex-col gap-2.5">
                <a
                  href={RESTAURANT_INFO.phoneHref}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#7A1C24] text-[#FAF6EE] text-xs font-semibold hover:bg-[#5E141B] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Confirm Directly: {RESTAURANT_INFO.phoneDisplay}</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    onClearCart();
                    resetAndClose();
                  }}
                  className="px-4 py-2 rounded-lg border border-[#1D1512]/20 text-xs font-medium text-[#1D1512] hover:bg-[#1D1512]/5 transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Service Mode Tabs */}
              <div>
                <p className="text-xs font-semibold text-[#5E4A42] mb-2">Service Type</p>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#EAE0D0] rounded-lg">
                  {(["Dine-in", "Takeaway", "Delivery"] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setMode(option)}
                      className={`py-2 px-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                        mode === option
                          ? "bg-[#FAF6EE] text-[#7A1C24] shadow-sm"
                          : "text-[#5E4A42] hover:text-[#1D1512]"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected Dishes Bag */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold text-[#1D1512]">
                    Selected Dishes ({cart.reduce((s, c) => s + c.quantity, 0)})
                  </p>
                  {cart.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearCart}
                      className="text-xs text-[#7A1C24] hover:underline"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                {cart.length === 0 ? (
                  <div className="bg-[#F2EADF] border border-[#1D1512]/10 rounded-lg p-4 text-center">
                    <UtensilsCrossed className="w-5 h-5 text-[#B8862D] mx-auto mb-1.5" />
                    <p className="text-xs text-[#5E4A42]">
                      No dishes selected yet — you can still reserve an A/C family table below or add dishes from the menu.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {cart.map(({ item, quantity }) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 bg-[#F2EADF] border border-[#1D1512]/10 rounded-lg p-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#1D1512] truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-[#5E4A42] tabular-nums mt-0.5">
                            ₹{item.price} each
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            aria-label={`Decrease ${item.name}`}
                            className="w-7 h-7 rounded bg-[#FAF6EE] border border-[#1D1512]/15 flex items-center justify-center hover:bg-[#1D1512]/5"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-semibold tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            aria-label={`Increase ${item.name}`}
                            className="w-7 h-7 rounded bg-[#FAF6EE] border border-[#1D1512]/15 flex items-center justify-center hover:bg-[#1D1512]/5"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                            aria-label={`Remove ${item.name}`}
                            className="w-7 h-7 rounded text-[#7A1C24] hover:bg-[#7A1C24]/10 flex items-center justify-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                    <div className="flex items-center justify-between pt-2 border-t border-[#1D1512]/10 text-sm font-semibold">
                      <span>Estimated Subtotal</span>
                      <span className="tabular-nums text-[#7A1C24]">₹{subtotal}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Booking / Order Details Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#1D1512] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#1D1512]/15 text-sm focus:outline-none focus:border-[#7A1C24]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1D1512] mb-1">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#1D1512]/15 text-sm tabular-nums focus:outline-none focus:border-[#7A1C24]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#1D1512] mb-1">
                      Preferred Time
                    </label>
                    <select
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-white border border-[#1D1512]/15 text-xs focus:outline-none focus:border-[#7A1C24]"
                    >
                      <option>12:30 PM (Lunch)</option>
                      <option>1:30 PM (Peak Lunch)</option>
                      <option>3:00 PM (Afternoon)</option>
                      <option>7:30 PM (Dinner)</option>
                      <option>9:00 PM (Late Dinner)</option>
                    </select>
                  </div>

                  {mode === "Dine-in" && (
                    <div>
                      <label className="block text-xs font-semibold text-[#1D1512] mb-1">
                        Family Seats
                      </label>
                      <select
                        value={guestsCount}
                        onChange={(e) => setGuestsCount(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg bg-white border border-[#1D1512]/15 text-xs focus:outline-none focus:border-[#7A1C24]"
                      >
                        <option value="2">2 Guests</option>
                        <option value="4">4 Guests (Round Table)</option>
                        <option value="6">6 Guests (Family Table)</option>
                        <option value="8+">8+ Group Dining</option>
                      </select>
                    </div>
                  )}
                </div>

                {mode === "Delivery" && (
                  <div>
                    <label className="block text-xs font-semibold text-[#1D1512] mb-1">
                      Badvel Delivery Address
                    </label>
                    <input
                      type="text"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="Street, colony, or landmark in Badvel"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#1D1512]/15 text-sm focus:outline-none focus:border-[#7A1C24]"
                    />
                  </div>
                )}

                <label className="flex items-start gap-2.5 text-xs text-[#2E221D] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sundayChittimuthyalu}
                    onChange={(e) => setSundayChittimuthyalu(e.target.checked)}
                    className="mt-0.5 accent-[#7A1C24]"
                  />
                  <span>
                    Reserve Sunday Special Chittimuthyalu Chicken / Mutton Dum Biryani batch (available every Sunday from 11:30 AM)
                  </span>
                </label>

                <div>
                  <label className="block text-xs font-semibold text-[#1D1512] mb-1">
                    Spice & Kitchen Preference (Optional)
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., Less salt & oil, extra raita"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#1D1512]/15 text-sm focus:outline-none focus:border-[#7A1C24]"
                  />
                </div>

                {formError && (
                  <p className="text-xs text-[#8B1E24] bg-[#8B1E24]/10 border border-[#8B1E24]/20 rounded-lg px-3 py-2">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-lg bg-[#7A1C24] text-[#FAF6EE] text-sm font-semibold hover:bg-[#5E141B] transition-colors"
                >
                  {mode === "Dine-in" ? "Request A/C Family Table" : `Submit ${mode} Request`}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
