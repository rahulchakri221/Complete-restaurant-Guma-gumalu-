import { ReactNode, useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { RESTAURANT_IMAGES } from "../data/restaurantData";

interface HeroScene {
  id: string;
  label: string;
  src: string;
  alt: string;
  motionClass: string;
}

const HERO_SCENES: HeroScene[] = [
  {
    id: "round-table",
    label: "Grand Round Table",
    src: RESTAURANT_IMAGES.heroRoundTable,
    alt: "Guma Gumalu grand round teak dining table filled with copper handi biryani, Chicken Lollipop, Chicken 555, Mutton Biryani, and butter naan",
    motionClass: "hero-motion-0",
  },
  {
    id: "sunday-handi",
    label: "Sunday Chittimuthyalu",
    src: RESTAURANT_IMAGES.sundayChittimuthyalu,
    alt: "Steaming hammered copper handi of Sunday Special Chittimuthyalu Chicken and Mutton Dum Biryani",
    motionClass: "hero-motion-1",
  },
  {
    id: "lollipop-biryani",
    label: "Lollipop Biryani",
    src: RESTAURANT_IMAGES.chickenLollipopBiryani,
    alt: "Signature crispy Chicken Lollipop Biryani served hot with fragrant spices",
    motionClass: "hero-motion-2",
  },
  {
    id: "dining-hall",
    label: "A/C Family Hall",
    src: RESTAURANT_IMAGES.acDiningHall,
    alt: "Warm air-conditioned family dining hall with round teak tables and brass tableware",
    motionClass: "hero-motion-3",
  },
];

interface SteamWisp {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  life: number;
  maxLife: number;
  isEmber: boolean;
}

export function CinematicHeroBackdrop({ children }: { children: ReactNode }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Cycle realistic cinema shots smoothly every 6.5 seconds
  useEffect(() => {
    if (!playing) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_SCENES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [playing]);

  // Subtle realistic rising biryani steam wisps & warm chandelier bokeh motes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !playing) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let width = canvas.clientWidth || 1280;
    let height = canvas.clientHeight || 680;

    const resize = () => {
      if (!canvas) return;
      width = canvas.clientWidth || 1280;
      height = canvas.clientHeight || 680;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const createWisp = (startAtBottom = false): SteamWisp => {
      const isEmber = Math.random() < 0.28;
      if (isEmber) {
        return {
          x: Math.random() * width,
          y: startAtBottom ? height * (0.6 + Math.random() * 0.4) : Math.random() * height,
          vx: (Math.random() - 0.5) * 14,
          vy: -(10 + Math.random() * 18),
          radius: 1.4 + Math.random() * 2.2,
          alpha: 0.14 + Math.random() * 0.24,
          life: 0,
          maxLife: 5 + Math.random() * 5,
          isEmber: true,
        };
      }
      return {
        x: width * (0.38 + Math.random() * 0.44),
        y: startAtBottom ? height * (0.62 + Math.random() * 0.25) : height * (0.2 + Math.random() * 0.65),
        vx: (Math.random() - 0.42) * 12,
        vy: -(16 + Math.random() * 20),
        radius: 55 + Math.random() * 90,
        alpha: 0.045 + Math.random() * 0.055,
        life: Math.random() * 3,
        maxLife: 6 + Math.random() * 4,
        isEmber: false,
      };
    };

    const wisps: SteamWisp[] = Array.from({ length: 30 }, () => createWisp(false));
    let last = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.08);
      last = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < wisps.length; i++) {
        const w = wisps[i];
        w.life += dt;
        if (w.life >= w.maxLife || w.y < -w.radius) {
          wisps[i] = createWisp(true);
          continue;
        }

        const progress = w.life / w.maxLife;
        const fade = Math.sin(progress * Math.PI);

        w.x += (w.vx + Math.sin(now * 0.0008 + i) * 7) * dt;
        w.y += w.vy * dt;

        if (!w.isEmber) {
          const currentRadius = w.radius * (0.85 + progress * 0.55);
          const grad = ctx.createRadialGradient(w.x, w.y, 0, w.x, w.y, currentRadius);
          grad.addColorStop(0, `rgba(255, 245, 230, ${w.alpha * fade})`);
          grad.addColorStop(0.5, `rgba(255, 232, 200, ${w.alpha * 0.45 * fade})`);
          grad.addColorStop(1, "rgba(255, 232, 200, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(w.x, w.y, currentRadius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const grad = ctx.createRadialGradient(w.x, w.y, 0, w.x, w.y, w.radius * 3.2);
          grad.addColorStop(0, `rgba(255, 205, 110, ${w.alpha * fade})`);
          grad.addColorStop(1, "rgba(255, 180, 70, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(w.x, w.y, w.radius * 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(renderFrame);
    };

    animId = requestAnimationFrame(renderFrame);
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [playing]);

  const activeScene = HERO_SCENES[activeIndex];

  return (
    <section className="relative min-h-[580px] lg:min-h-[700px] flex items-end overflow-hidden bg-[#180E0C]">
      {/* Cross-fading Photorealistic Cinema Layers */}
      <div className="absolute inset-0 overflow-hidden bg-[#140A08]" aria-hidden="true">
        {HERO_SCENES.map((scene, idx) => {
          const isCurrent = idx === activeIndex;
          const isFailed = Boolean(failedImages[scene.id]);
          return (
            <div
              key={scene.id}
              className={`absolute inset-0 transition-opacity duration-[1800ms] ease-out ${
                isCurrent ? "opacity-100" : "opacity-0"
              }`}
            >
              {isFailed ? (
                <div className="w-full h-full bg-gradient-to-br from-[#3A161A] via-[#26110E] to-[#140A08]" />
              ) : (
                <img
                  src={scene.src}
                  alt={scene.alt}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [scene.id]: true }))
                  }
                  className={`w-full h-full object-cover object-center will-change-transform ${
                    scene.motionClass
                  } ${playing ? "" : "hero-motion-paused"}`}
                />
              )}
            </div>
          );
        })}

        {/* Atmospheric Steam & Warm Bokeh Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {/* Cinema Letterbox & Readability Contrast Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#140A08]/95 via-[#140A08]/55 to-[#140A08]/30" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#140A08]/80 via-[#140A08]/35 to-transparent" />
      </div>

      {/* Hero Foreground Container */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-10 py-14 md:py-20 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="max-w-3xl">{children}</div>

        {/* Subtle Cinema Reel Selector */}
        <div className="flex items-center gap-1.5 bg-[#180E0C]/85 border border-[#E8C57B]/25 rounded-lg p-1.5 self-start lg:self-end shrink-0">
          {HERO_SCENES.map((scene, idx) => (
            <button
              key={scene.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Show ${scene.label}`}
              title={scene.label}
              className={`px-2.5 py-1.5 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                idx === activeIndex
                  ? "bg-[#C6923A] text-[#180E0C]"
                  : "text-[#E5D5BE] hover:text-[#FAF6EE] hover:bg-[#FAF6EE]/10"
              }`}
            >
              {`0${idx + 1}`}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause hero motion" : "Play hero motion"}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-medium text-[#E8C57B] hover:bg-[#FAF6EE]/10 transition-colors whitespace-nowrap shrink-0"
          >
            {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{activeScene.label}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
