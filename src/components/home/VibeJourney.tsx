"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { cx, img, inr, initialChoices, priceWithOptions } from "@/lib/utils";
import type { VibeCorner } from "@/lib/types";

/**
 * A styled corner as a scroll-driven "camera move": the corner opens wide, then each scroll step
 * glides the view toward one of its pieces (zoom + pan on the still image), traces that piece's outline
 * and shows its label,
 * and finally pulls back out with the whole-corner call to action.
 *
 * Playback is eased like the hero film: the view glides toward the scroll position.
 */
const MAX_STOPS = 4; // pieces visited
const STEP_VH = 85; // scroll distance per stop
const EASE_MS = 190; // how softly the view follows the scroll
const TRAVEL = 0.42; // share of each step spent moving; the rest holds on the piece

type Frame = { s: number; x: number; y: number }; // scale and translation (px) of the camera layer
export type Framing = {
  /** How close the camera goes (bigger pieces need less). */
  zoom: number;
  /** The piece's outline as an SVG path in image pixels; drawn around it while the camera rests there. */
  outline?: string;
};

// Quick, decisive move with a soft start and landing.
const glide = (t: number) => (t < 0.5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2);
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function VibeJourney({
  corner,
  ratio = 1246 / 1120,
  framing = {},
  size = [1672, 941],
}: {
  corner: VibeCorner;
  /** Width / height of the corner image. */
  ratio?: number;
  /** Per product slug: camera zoom and the outline to highlight. */
  framing?: Record<string, Framing>;
  /** Pixel size of the corner image (the outlines' coordinate space). */
  size?: [number, number];
}) {
  const stops = useMemo(() => (corner.items ?? []).filter((it) => it.product).slice(0, MAX_STOPS), [corner.items]);
  const steps = stops.length + 2; // wide opening + each piece + wide ending
  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const camRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = sectionRef.current!;
    const stage = stageRef.current!;
    const cam = camRef.current!;
    const plate = plateRef.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frames: Frame[] = [];
    let target = 0;
    let shown = 0;
    let raf = 0;
    let last = 0;
    let current = -1;

    /** Lay the photo out to cover the stage, and work out the camera frame for each stop. */
    function layout() {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      const cover = W / H > ratio ? { w: W, h: W / ratio } : { w: H * ratio, h: H };
      const ox = (W - cover.w) / 2;
      const oy = (H - cover.h) / 2;
      Object.assign(plate.style, { left: `${ox}px`, top: `${oy}px`, width: `${cover.w}px`, height: `${cover.h}px` });

      const phone = W < 768;
      // The piece lands in the middle of the screen; its label sits small in the bottom corner.
      const aim = { x: W * 0.5, y: H * (phone ? 0.42 : 0.48) };
      const wide: Frame = { s: 1, x: 0, y: 0 };
      frames = [
        wide,
        ...stops.map((it) => {
          const zoom = (framing[it.product!.slug]?.zoom ?? 1.6) * (phone ? 1.15 : 1);
          const px = ox + (Number(it.x) / 100) * cover.w;
          const py = oy + (Number(it.y) / 100) * cover.h;
          // Keep the photo covering the stage: never pan past its edges.
          const x = clamp(aim.x - zoom * px, W - zoom * (ox + cover.w), -zoom * ox);
          const y = clamp(aim.y - zoom * py, H - zoom * (oy + cover.h), -zoom * oy);
          return { s: zoom, x, y };
        }),
        wide,
      ];
      render(shown);
    }

    function render(p: number) {
      const pos = p * (frames.length - 1);
      const i = Math.min(frames.length - 2, Math.floor(pos));
      // Hold on the current view, then move to the next one in the last part of the step.
      const t = glide(clamp((pos - i - (1 - TRAVEL)) / TRAVEL, 0, 1));
      const a = frames[i];
      const b = frames[i + 1];
      const s = a.s + (b.s - a.s) * t;
      const x = a.x + (b.x - a.x) * t;
      const y = a.y + (b.y - a.y) * t;
      cam.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
      const nearest = t > 0.5 ? i + 1 : i;
      if (nearest !== current) {
        current = nearest;
        setActive(nearest);
      }
    }

    function tick(now: number) {
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      shown += (target - shown) * (1 - Math.exp(-dt / EASE_MS));
      if (Math.abs(target - shown) < 0.0003) shown = target;
      render(shown);
      raf = shown === target ? 0 : requestAnimationFrame(tick);
      if (!raf) last = 0;
    }

    function onScroll() {
      const rect = section.getBoundingClientRect();
      const total = rect.height - stage.clientHeight;
      target = total > 0 ? clamp(-rect.top / total, 0, 1) : 0;
      if (reduce) {
        shown = target;
        render(shown);
      } else if (!raf) raf = requestAnimationFrame(tick);
    }

    layout();
    onScroll();
    window.addEventListener("resize", layout);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", layout);
      window.removeEventListener("scroll", onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- framing is a static config object
  }, [stops, ratio]);

  const ending = active === steps - 1;
  const stop = active > 0 && !ending ? stops[active - 1] : null;

  return (
    <div ref={sectionRef} data-clear-header="dark" className="relative bg-stone-100" style={{ height: `${steps * STEP_VH + 100}vh` }}>
      <div ref={stageRef} className="sticky top-0 h-[100svh] overflow-hidden">
        {/* The camera layer: everything inside moves and scales together */}
        <div ref={camRef} className="absolute inset-0 origin-top-left will-change-transform">
          <div ref={plateRef} className="absolute">
            <Image src={img(corner.image, 2400)} alt={`${corner.name} corner`} fill priority sizes="180vw" className="object-cover" />
            {/* Highlight: the active piece's outline draws itself in a fine glowing line; nothing else changes */}
            <svg aria-hidden viewBox={`0 0 ${size[0]} ${size[1]}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
              {stops.map((it) => {
                const d = framing[it.product!.slug]?.outline;
                if (!d) return null;
                const on = stop?.id === it.id;
                return (
                  <path
                    key={it.id}
                    d={d}
                    pathLength={1}
                    fill="none"
                    stroke="#fffdf8"
                    strokeWidth={2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    strokeDasharray={1}
                    strokeDashoffset={on ? 0 : 1}
                    className={cx(
                      "[filter:drop-shadow(0_0_5px_rgba(255,244,220,0.95))_drop-shadow(0_0_1.5px_rgba(60,45,30,0.55))] motion-reduce:transition-none",
                      on
                        ? "opacity-100 [transition:stroke-dashoffset_1.3s_cubic-bezier(0.22,1,0.36,1)_0.25s,opacity_0.3s_0.25s]"
                        : "opacity-0 [transition:opacity_0.3s,stroke-dashoffset_0s_0.3s]",
                    )}
                  />
                );
              })}
            </svg>
          </div>
        </div>

        {/* Soft shade in the bottom-left corner only, behind the opening / ending text */}
        <span
          aria-hidden
          className={cx(
            "pointer-events-none absolute bottom-0 left-0 h-[55%] w-[70%] bg-[radial-gradient(ellipse_at_bottom_left,rgba(40,28,16,0.42),rgba(40,28,16,0)_68%)] transition-opacity duration-700",
            active === 0 || ending ? "opacity-100" : "opacity-0",
          )}
        />

        {/* Opening and ending text (wide view) */}
        <div
          className={cx(
            "absolute bottom-7 left-[var(--gutter)] w-[min(26rem,calc(100%-2*var(--gutter)))] text-ivory [text-shadow:0_1px_14px_rgba(40,28,16,0.55),0_0_2px_rgba(40,28,16,0.35)] transition-[opacity,transform] duration-700 ease-lux md:bottom-10",
            active === 0 || ending ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
          )}
        >
          <p className="eyebrow !text-ivory">Shop by Vibe</p>
          <h2 className="display mt-3 text-[clamp(2.25rem,4vw,3.75rem)]">{corner.name}</h2>
          {corner.tagline && <p className="mt-2 text-sm md:text-base">{corner.tagline}</p>}
          {ending ? (
            <Link href={`/vibes/${corner.slug}`} className="btn btn-light mt-6 !min-h-11 [text-shadow:none]">
              Shop the entire corner <ArrowRight size={14} />
            </Link>
          ) : (
            <p className="mt-6 flex items-center gap-3 text-[0.68rem] tracking-[0.22em] uppercase">
              <span className="h-px w-10 bg-ivory" /> Scroll to step into the corner
            </p>
          )}
        </div>

        {/* One small label per piece, tucked in the corner so the piece itself stays in view */}
        {stops.map((it, i) => {
          const p = it.product!;
          const price = priceWithOptions(p.price, p.options, initialChoices(p.options, it.default_options));
          const on = stop?.id === it.id;
          return (
            <Link
              key={it.id}
              href={`/products/${p.slug}`}
              aria-hidden={!on}
              tabIndex={on ? 0 : -1}
              className={cx(
                "group absolute bottom-5 right-[var(--gutter)] flex max-w-[calc(100%-2*var(--gutter))] items-center gap-4 rounded-full bg-ivory/92 py-2.5 pl-5 pr-2.5 shadow-[0_20px_40px_-20px_rgba(43,40,37,0.45)] backdrop-blur-md transition-[opacity,transform] duration-700 ease-lux md:bottom-8",
                on ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
              )}
            >
              <span className="text-[0.62rem] tracking-[0.2em] text-stone-400">
                {String(i + 1).padStart(2, "0")}/{String(stops.length).padStart(2, "0")}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-display text-base leading-tight md:text-lg">{p.name}</span>
                <span className="block text-xs text-stone-600">{p.is_coming_soon ? "Coming soon" : inr(price)}</span>
              </span>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-ivory transition-transform duration-500 group-hover:translate-x-0.5">
                <ArrowRight size={14} />
              </span>
            </Link>
          );
        })}

        {/* Progress */}
        <div className="pointer-events-none absolute left-1/2 top-[calc(var(--header-height)+1.25rem)] flex -translate-x-1/2 gap-1.5">
          {Array.from({ length: steps }, (_, i) => (
            <span key={i} className={cx("h-1 rounded-full bg-ivory shadow transition-all duration-500", i === active ? "w-8 opacity-100" : "w-2 opacity-60")} />
          ))}
        </div>
      </div>
    </div>
  );
}
