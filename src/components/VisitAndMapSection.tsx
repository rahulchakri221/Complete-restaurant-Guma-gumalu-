import { useState, FormEvent } from "react";
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  APILoadingStatus,
} from "@vis.gl/react-google-maps";
import {
  MapPin,
  Phone,
  Clock,
  Navigation,
  Search,
  ExternalLink,
  Loader2,
  Compass,
} from "lucide-react";
import { RESTAURANT_INFO, POPULAR_TIMES } from "../data/restaurantData";

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() ?? "";

interface GroundedPlace {
  name: string;
  url: string;
  reviewSnippets: string[];
}

interface GroundedSource {
  url: string;
  title: string;
}

function RestaurantPinWithInfo() {
  const [markerRef, markerEl] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={RESTAURANT_INFO.coordinates}
        onClick={() => setInfoOpen((prev) => !prev)}
        title={RESTAURANT_INFO.name}
      >
        <Pin background="#7A1C24" borderColor="#D4A146" glyphColor="#FAF6EE" scale={1.25} />
      </AdvancedMarker>
      {infoOpen && markerEl && (
        <InfoWindow anchor={markerEl} maxWidth={260} onCloseClick={() => setInfoOpen(false)}>
          <div className="p-1 text-[#1D1512]">
            <p className="font-semibold text-sm">{RESTAURANT_INFO.name}</p>
            <p className="text-xs text-[#5E4A42] mt-1">
              SH 57, Chinthaputhayapalli, Badvel, AP 516233
            </p>
            <p className="text-xs font-medium text-[#7A1C24] mt-1.5">
              3.6 ★ ({RESTAURANT_INFO.reviewCount} reviews) · Closes 10:30 PM
            </p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function MapViewport() {
  const status = useApiLoadingStatus();

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="h-[400px] w-full rounded-xl bg-[#F2EADF] border border-[#1D1512]/10 flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-7 h-7 text-[#7A1C24] mb-2" />
        <p className="text-sm font-semibold text-[#1D1512]">Interactive Map Unavailable</p>
        <p className="text-xs text-[#5E4A42] mt-1 max-w-sm">
          Open our exact Plus Code ({RESTAURANT_INFO.plusCode}) directly in Google Maps for turn-by-turn directions along SH 57.
        </p>
        <a
          href={RESTAURANT_INFO.googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#7A1C24] text-[#FAF6EE] text-xs font-medium hover:bg-[#5E141B] transition-colors whitespace-nowrap shrink-0"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>Open in Google Maps</span>
        </a>
      </div>
    );
  }

  return (
    <div className="h-[400px] w-full rounded-xl overflow-hidden border border-[#1D1512]/15 bg-[#EFE6D8]">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        defaultCenter={RESTAURANT_INFO.coordinates}
        defaultZoom={15}
        gestureHandling="cooperative"
        internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
        style={{ width: "100%", height: "100%" }}
      >
        <RestaurantPinWithInfo />
      </GoogleMap>
    </div>
  );
}

const PRESET_MAP_PROMPTS = [
  "Directions from Badvel Bus Stand to SH 57 Chinthaputhayapalli",
  "Popular temples and family spots near Badvel, Andhra Pradesh",
];

const PRESET_SEARCH_PROMPTS = [
  "What makes Andhra Chittimuthyalu rice special for dum biryani?",
  "Best time to visit Badvel and Sidhout Fort near Kadapa",
];

export function VisitAndMapSection() {
  const [explorerMode, setExplorerMode] = useState<"maps" | "search">("maps");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [answerText, setAnswerText] = useState<string | null>(null);
  const [places, setPlaces] = useState<GroundedPlace[]>([]);
  const [sources, setSources] = useState<GroundedSource[]>([]);

  const runExplorerQuery = async (promptText: string, mode: "maps" | "search") => {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    setLoading(true);
    setErrorMsg(null);
    setAnswerText(null);
    setPlaces([]);
    setSources([]);

    try {
      const endpoint = mode === "maps" ? "/api/maps/grounding" : "/api/search/explore";
      const payload =
        mode === "maps"
          ? {
              query: trimmed,
              latitude: RESTAURANT_INFO.coordinates.lat,
              longitude: RESTAURANT_INFO.coordinates.lng,
            }
          : { query: trimmed };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to fetch local insights right now.");
      } else {
        setAnswerText(data.answer || "");
        if (Array.isArray(data.places)) setPlaces(data.places);
        if (Array.isArray(data.sources)) setSources(data.sources);
      }
    } catch {
      setErrorMsg("Network error while fetching live insights. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runExplorerQuery(query, explorerMode);
  };

  const activePresets = explorerMode === "maps" ? PRESET_MAP_PROMPTS : PRESET_SEARCH_PROMPTS;

  return (
    <section id="visit" className="py-20 px-6 md:px-10 bg-[#FAF6EE] border-t border-[#1D1512]/10">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-xs font-semibold tracking-wider uppercase text-[#7A1C24]">
              Location & Hours · Badvel, Andhra Pradesh
            </p>
            <h2 className="mt-2 text-3xl md:text-4xl font-semibold text-[#1D1512] tracking-tight text-balance">
              Visit Us on State Highway 57
            </h2>
          </div>
          <p className="text-sm text-[#5E4A42] max-w-md">
            Conveniently located in Chinthaputhayapalli with dedicated A/C family seating, easy highway parking, takeaway counter, and Badvel local delivery.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column: Address, Phone, Hours, Popular Times */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-[#F2EADF] border border-[#1D1512]/10 rounded-xl p-6 md:p-8">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-[#1D1512]">
                  {RESTAURANT_INFO.name}
                </h3>
                <p className="text-sm text-[#7A1C24] font-medium mt-0.5">
                  {RESTAURANT_INFO.teluguName}
                </p>
              </div>

              <div className="space-y-4 pt-2 border-t border-[#1D1512]/10 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#7A1C24] mt-1 shrink-0" />
                  <div>
                    <p className="font-medium text-[#1D1512]">Address</p>
                    <p className="text-[#5E4A42] mt-0.5">{RESTAURANT_INFO.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#7A1C24] mt-1 shrink-0" />
                  <div>
                    <p className="font-medium text-[#1D1512]">Dining Hours</p>
                    <p className="text-[#5E4A42] mt-0.5">
                      Open daily · 9:00 AM – 10:30 PM (Sunday Special from 11:30 AM)
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#7A1C24] mt-1 shrink-0" />
                  <div>
                    <p className="font-medium text-[#1D1512]">Direct Phone & Parcel Desk</p>
                    <a
                      href={RESTAURANT_INFO.phoneHref}
                      className="text-[#7A1C24] font-semibold hover:underline tabular-nums mt-0.5 inline-block"
                    >
                      {RESTAURANT_INFO.phoneDisplay}
                    </a>
                  </div>
                </div>
              </div>

              {/* Popular Times Chart */}
              <div className="pt-5 border-t border-[#1D1512]/10">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-semibold text-[#1D1512]">
                    Popular Dining Times
                  </p>
                  <span className="text-xs text-[#5E4A42]">Peak: 1 PM & 8 PM</span>
                </div>
                <div className="grid grid-cols-7 gap-2 items-end h-24 pt-2">
                  {POPULAR_TIMES.map((slot) => (
                    <div
                      key={slot.hour}
                      className="flex flex-col items-center justify-end h-full group"
                      title={`${slot.label}: ${slot.note}`}
                    >
                      <div className="w-full bg-[#1D1512]/10 rounded-t-sm h-16 flex items-end overflow-hidden">
                        <div
                          className={`w-full rounded-t-sm transition-all ${
                            slot.level >= 80 ? "bg-[#7A1C24]" : "bg-[#B8862D]"
                          }`}
                          style={{ height: `${slot.level}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-[#5E4A42] mt-1.5 tabular-nums">
                        {slot.hour}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#1D1512]/10 flex flex-wrap gap-3">
              <a
                href={RESTAURANT_INFO.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#7A1C24] text-[#FAF6EE] text-xs font-semibold hover:bg-[#5E141B] transition-colors whitespace-nowrap shrink-0"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Get Directions</span>
              </a>
              <a
                href={RESTAURANT_INFO.phoneHref}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#1D1512]/20 text-[#1D1512] text-xs font-semibold hover:bg-[#1D1512]/5 transition-colors whitespace-nowrap shrink-0"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call {RESTAURANT_INFO.phoneDisplay}</span>
              </a>
            </div>
          </div>

          {/* Right Column: Interactive Google Map + Live Maps/Search Explorer */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {MAPS_API_KEY ? (
              <APIProvider
                apiKey={MAPS_API_KEY}
                libraries={["marker"]}
                language="en"
                region="IN"
              >
                <MapViewport />
              </APIProvider>
            ) : (
              <div className="h-[400px] w-full rounded-xl bg-[#F2EADF] border border-[#1D1512]/10 flex flex-col items-center justify-center p-6 text-center">
                <MapPin className="w-7 h-7 text-[#7A1C24] mb-2" />
                <p className="text-sm font-semibold text-[#1D1512]">
                  SH 57, Chinthaputhayapalli, Badvel
                </p>
                <p className="text-xs text-[#5E4A42] mt-1 max-w-sm">
                  Plus Code {RESTAURANT_INFO.plusCode} · 14.7429° N, 79.0544° E
                </p>
                <a
                  href={RESTAURANT_INFO.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#7A1C24] text-[#FAF6EE] text-xs font-medium hover:bg-[#5E141B] transition-colors whitespace-nowrap shrink-0"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Open in Google Maps</span>
                </a>
              </div>
            )}

            {/* Live Google Maps & Google Search Grounding Explorer */}
            <div className="bg-[#F2EADF] border border-[#1D1512]/10 rounded-xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#1D1512]">
                    Badvel & Culinary Guide
                  </h3>
                  <p className="text-xs text-[#5E4A42]">
                    Ask for live local route tips or Andhra culinary details backed by Google Maps & Search
                  </p>
                </div>

                <div className="inline-flex items-center p-1 rounded-lg bg-[#E4D9C8]">
                  <button
                    type="button"
                    onClick={() => setExplorerMode("maps")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      explorerMode === "maps"
                        ? "bg-[#FAF6EE] text-[#1D1512] shadow-sm"
                        : "text-[#5E4A42] hover:text-[#1D1512]"
                    }`}
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>Maps Nearby</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setExplorerMode("search")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      explorerMode === "search"
                        ? "bg-[#FAF6EE] text-[#1D1512] shadow-sm"
                        : "text-[#5E4A42] hover:text-[#1D1512]"
                    }`}
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>Culinary Search</span>
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  maxLength={300}
                  placeholder={
                    explorerMode === "maps"
                      ? "e.g., Landmarks near Chinthaputhayapalli on SH 57..."
                      : "e.g., What is Chittimuthyalu rice in Andhra biryani?"
                  }
                  className="flex-1 min-w-0 px-3.5 py-2.5 rounded-lg bg-[#FAF6EE] border border-[#1D1512]/15 text-sm text-[#1D1512] placeholder:text-[#8C776C] focus:outline-none focus:border-[#7A1C24]"
                />
                <button
                  type="submit"
                  disabled={loading || !query.trim()}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1D1512] text-[#FAF6EE] text-xs font-semibold hover:bg-[#3A2B26] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                >
                  {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                  <span>{loading ? "Searching..." : "Ask Guide"}</span>
                </button>
              </form>

              <div className="mt-2.5 flex flex-wrap gap-2">
                {activePresets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setQuery(preset);
                      void runExplorerQuery(preset, explorerMode);
                    }}
                    className="text-left text-xs text-[#7A1C24] hover:underline"
                  >
                    Try: {preset}
                  </button>
                ))}
              </div>

              {errorMsg && (
                <p className="mt-3 text-xs text-[#8B1E24] bg-[#8B1E24]/10 border border-[#8B1E24]/20 rounded-lg px-3 py-2">
                  {errorMsg}
                </p>
              )}

              {answerText && (
                <div className="mt-4 pt-4 border-t border-[#1D1512]/10 space-y-3">
                  <div className="text-sm text-[#2E221D] leading-relaxed whitespace-pre-line">
                    {answerText}
                  </div>

                  {places.length > 0 && (
                    <div className="space-y-2 pt-2">
                      <p className="text-xs font-semibold text-[#1D1512]">
                        Referenced Places on Google Maps
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {places.map((p) => (
                          <a
                            key={p.url}
                            href={p.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF6EE] border border-[#1D1512]/15 text-xs font-medium text-[#7A1C24] hover:border-[#7A1C24] transition-colors"
                          >
                            <span>{p.name}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {sources.length > 0 && (
                    <div className="space-y-1.5 pt-2">
                      <p className="text-xs font-semibold text-[#1D1512]">Web Sources</p>
                      <div className="flex flex-wrap gap-3">
                        {sources.map((s) => (
                          <a
                            key={s.url}
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-[#7A1C24] hover:underline"
                          >
                            <span>{s.title}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
