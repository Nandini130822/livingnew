"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { cx, img, inr, initialChoices, priceWithOptions } from "@/lib/utils";
import type { VibeCorner } from "@/lib/types";

/**
 * A styled corner as a scroll-driven "camera move": the corner opens wide, then each scroll step
 * glides the view toward one of its pieces (zoom + pan on the still image) and shows that piece's card,
 * and finally pulls back out with the whole-corner call to action.
 *
 * Playback is eased like the hero film: the view glides toward the scroll position.
 */
const MAX_STOPS = 4; // pieces visited
const STEP_VH = 85; // scroll distance per stop
const EASE_MS = 140;

type Frame = { s: number; x: number; y: number }; // scale and translation (px) of the camera layer

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function VibeJourney({
  corner,
  ratio = 1246 / 1120,
  zooms = {},
}: {
  corner: VibeCorner;
  /** Width / height of the corner image. */
  ratio?: number;
  /** How close the camera goes to each piece, by product slug (bigger pieces need less). Default 1.75. */
  zooms?: Record<string, number>;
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
      // Where a piece should land on screen: left of centre on desktop (its card sits on the right), upper half on phones.
      const aim = phone ? { x: W * 0.5, y: H * 0.36 } : { x: W * 0.38, y: H * 0.52 };
      const wide: Frame = { s: 1, x: 0, y: 0 };
      frames = [
        wide,
        ...stops.map((it) => {
          const zoom = (zooms[it.product!.slug] ?? 1.75) * (phone ? 1.2 : 1);
          const px = ox + (Number(it.x) / 100) * cover.w;
          const py = oy + (Number(it.y) / 100) * cover.h;
          return {
            s: zoom,
            // Keep the photo covering the stage: never pan past its edges.
            x: clamp(aim.x - zoom * px, W - zoom * (ox + cover.w), -zoom * ox),
            y: clamp(aim.y - zoom * py, H - zoom * (oy + cover.h), -zoom * oy),
          };
        }),
        wide,
      ];
      render(shown);
    }

    function render(p: number) {
      const pos = p * (frames.length - 1);
      const i = Math.min(frames.length - 2, Math.floor(pos));
      // Travel during the first 65% of a step, then hold on the piece.
      const t = smooth(clamp((pos - i) / 0.65, 0, 1));
      const a = frames[i];
      const b = frames[i + 1];
      const s = a.s + (b.s - a.s) * t;
      const x = a.x + (b.x - a.x) * t;
      const y = a.y + (b.y - a.y) * t;
      cam.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(4)})`;
      const nearest = t > 0.55 ? i + 1 : i;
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
    // eslint-disable-next-line react-hooks/exhaustive-deps -- zooms is a static config object
  }, [stops, ratio]);

  const ending = active === steps - 1;
  const stop = active > 0 && !ending ? stops[active - 1] : null;
  const card = "absolute inset-x-[var(--gutter)] bottom-6 md:inset-x-auto md:bottom-auto md:right-[var(--gutter)] md:top-1/2 md:w-[26rem] md:-translate-y-1/2";

  return (
    <div ref={sectionRef} className="relative bg-stone-100" style={{ height: `${steps * STEP_VH + 100}vh` }}>
      <div ref={stageRef} className="sticky top-0 h-[100svh] overflow-hidden">
        {/* The camera layer: everything inside moves and scales together */}
        <div ref={camRef} className="absolute inset-0 origin-top-left will-change-transform">
          <div ref={plateRef} className="absolute">
            <Image src={img(corner.image, 2400)} alt={`${corner.name} corner`} fill priority sizes="180vw" className="object-cover" />
          </div>
        </div>

        {/* Opening and ending cards (wide view) */}
        <div
          className={cx(
            "absolute inset-x-[var(--gutter)] bottom-6 max-w-[34rem] rounded-[18px] bg-ivory/90 p-6 shadow-[0_30px_60px_-30px_rgba(43,40,37,0.45)] backdrop-blur-md transition-[opacity,transform] duration-700 ease-lux md:bottom-12 md:p-9",
            active === 0 || ending ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
          )}
        >
          <p className="eyebrow">Shop by Vibe</p>
          <h2 className="display mt-4 text-[clamp(2rem,3.6vw,3.5rem)]">{corner.name}</h2>
          {corner.tagline && <p className="mt-3 text-sm text-stone-600 font-light leading-relaxed md:text-base">{corner.tagline}</p>}
          {ending ? (
            <Link href={`/vibes/${corner.slug}`} className="btn btn-dark mt-6">
              Shop the entire corner <ArrowRight size={14} />
            </Link>
          ) : (
            <p className="mt-6 flex items-center gap-3 text-[0.68rem] tracking-[0.22em] uppercase text-stone-600">
              <span className="h-px w-10 bg-stone-400" /> Scroll to step into the corner
            </p>
          )}
        </div>

        {/* One card per piece; only the active one shows */}
        {stops.map((it, i) => {
          const p = it.product!;
          const price = priceWithOptions(p.price, p.options, initialChoices(p.options, it.default_options));
          const on = stop?.id === it.id;
          return (
            <div
              key={it.id}
              aria-hidden={!on}
              className={cx(
                card,
                "rounded-[18px] bg-ivory/92 p-5 shadow-[0_30px_60px_-30px_rgba(43,40,37,0.45)] backdrop-blur-md transition-[opacity,transform] duration-700 ease-lux md:p-7",
                on ? "opacity-100 md:translate-x-0" : "pointer-events-none opacity-0 md:translate-x-6",
              )}
            >
              <p className="flex items-center gap-4 text-[0.68rem] tracking-[0.28em] uppercase text-stone-600">
                <span className="font-display text-2xl tracking-normal text-ink">{String(i + 1).padStart(2, "0")}</span>
                <span className="h-px w-10 bg-stone-400" />
                <span>{String(stops.length).padStart(2, "0")}</span>
                {p.category && <span className="ml-auto text-accent">{p.category.name}</span>}
              </p>
              <div className="mt-5 flex gap-4">
                <span className="relative hidden h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-stone-100 sm:block">
                  <Image src={img(p.images[0], 300)} alt="" fill sizes="80px" className="object-cover" />
                </span>
                <div>
                  <h3 className="display text-2xl md:text-3xl">{p.name}</h3>
                  {p.short_description && <p className="mt-2 line-clamp-2 text-sm text-stone-600 font-light">{p.short_description}</p>}
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between gap-4 border-t border-stone-200 pt-5">
                <Link href={`/products/${p.slug}`} tabIndex={on ? 0 : -1} className="btn btn-dark !min-h-11">
                  View piece <ArrowRight size={14} />
                </Link>
                <span className="font-display text-2xl">{p.is_coming_soon ? "Coming soon" : inr(price)}</span>
              </div>
            </div>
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
