import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCorners, getProducts } from "@/lib/data";
import { HeroScroll } from "@/components/home/HeroScroll";
import { FullBleed } from "@/components/home/FullBleed";
import { VibeJourney } from "@/components/home/VibeJourney";
import { img, inr } from "@/lib/utils";
import type { VibeCorner } from "@/lib/types";

const SPACES = "https://images.unsplash.com/photo-1564078516393-cf04bd966897";
const COLLECTION_SIZE = 5;

/**
 * Wide photos for the homepage's full-screen sections. Stock placeholders (Pexels, free licence)
 * for pieces that don't have a wide photo of their own yet; `position` nudges the crop.
 * Remove an entry once the product has its own landscape photo.
 */
const pexels = (id: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=2560`;
const SHOWCASE: Record<string, { image?: string; position?: string }> = {
  "cane-armchair": { position: "center 78%" },
  "cane-side-table": { image: pexels(36777527) },
  "lagoon-pendant": { image: pexels(3554241) },
  "copper-dome-pendant-trio": { image: pexels(38371785) },
};

/**
 * The corner used for the homepage camera move, with its wide image and where each piece sits in it
 * (x / y in % of the image, zoom = how close the camera goes). Kept here until the corner's own
 * image and dots are updated in Admin → Shop by Vibe.
 */
const JOURNEY = {
  slug: "coastal",
  image: "/vibes/coastal-wide.webp",
  ratio: 1672 / 941,
  stops: {
    "cane-chaise-lounge": { x: 54, y: 66, zoom: 1.2 },
    "atelier-task-lamp": { x: 24, y: 44, zoom: 1.15 },
    "console-frame-set": { x: 51, y: 26, zoom: 1.45 },
    "marigold-linen-cushion": { x: 45, y: 62, zoom: 1.8 },
  } as Record<string, { x: number; y: number; zoom: number }>,
};

function journeyCorner(corners: VibeCorner[]): VibeCorner | undefined {
  const c = corners.find((x) => x.slug === JOURNEY.slug);
  if (!c) return corners[0];
  const items = (c.items ?? [])
    .filter((it) => it.product && JOURNEY.stops[it.product.slug])
    .map((it) => ({ ...it, ...JOURNEY.stops[it.product!.slug] }));
  return { ...c, image: JOURNEY.image, items };
}

/**
 * Homepage as a collection launch: the hero film, then full-bleed sections —
 * one per piece (01 / 05 …), then the styled corner and Atmosfere Spaces. No product grids.
 */
export default async function Home() {
  const [products, corners] = await Promise.all([getProducts({ limit: 40 }), getCorners()]);

  // The real launch pieces; until all five exist, sample lighting pieces fill the remaining places.
  const real = products.filter((p) => !p.is_demo);
  const fill = products.filter((p) => p.is_demo && p.category?.slug === "lighting");
  const collection = [...real, ...fill].slice(0, COLLECTION_SIZE);
  const total = String(collection.length).padStart(2, "0");
  const vibe = journeyCorner(corners);

  return (
    <>
      {/* Hero: scroll-scrubbed walk through a home */}
      <HeroScroll />

      {/* Shop by Vibe: scroll-driven camera move through one styled corner */}
      {vibe && <VibeJourney corner={vibe} ratio={JOURNEY.ratio} zooms={Object.fromEntries(Object.entries(JOURNEY.stops).map(([k, v]) => [k, v.zoom]))} />}

      {/* Full-bleed: every piece fills the screen; each new one slides up over the last */}
      <div>
        {collection.map((p, i) => (
          <FullBleed
            key={p.id}
            id={`piece-${i + 1}`}
            image={img(SHOWCASE[p.slug]?.image ?? p.images[0], 2400)}
            position={SHOWCASE[p.slug]?.position}
            alt={p.name}
            side={i % 2 ? "left" : "right"}
            first={i === 0}
          >
              <p className="flex items-center gap-4 text-[0.68rem] tracking-[0.28em] uppercase text-stone-600">
                <span className="font-display text-2xl tracking-normal text-ink">{String(i + 1).padStart(2, "0")}</span>
                <span className="h-px w-10 bg-stone-400" />
                <span>{total}</span>
                {p.category && <span className="ml-auto text-accent">{p.category.name}</span>}
              </p>
              <h3 className="display mt-5 text-[clamp(2rem,3.6vw,3.5rem)]">{p.name}</h3>
              {p.short_description && <p className="mt-3 text-sm text-stone-600 font-light leading-relaxed md:text-base">{p.short_description}</p>}
              {p.dimensions && <p className="mt-3 hidden text-xs tracking-[0.08em] text-stone-600 sm:block">{p.dimensions}</p>}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                <Link href={`/products/${p.slug}`} className="btn btn-dark">
                  Discover the piece <ArrowRight size={14} />
                </Link>
                <span className="font-display text-2xl">{p.is_coming_soon ? "Coming soon" : inr(p.price)}</span>
              </div>
          </FullBleed>
        ))}

        {/* Atmosfere Spaces, full-bleed */}
        <FullBleed image={img(SPACES, 2400)} alt="An interior designed by Atmosfere Spaces" side="left">
            <p className="eyebrow">Atmosfere Spaces</p>
            <h3 className="display mt-4 text-[clamp(2rem,3.6vw,3.5rem)]">Want the whole room done for you?</h3>
            <p className="mt-3 text-sm text-stone-600 font-light leading-relaxed md:text-base">
              Our studio designs and builds turnkey interiors for homes and workplaces — the same team behind this collection.
            </p>
            <a href="https://www.atmosfere.in/spaces" className="btn btn-dark mt-6">
              Discover Atmosfere Spaces <ArrowRight size={14} />
            </a>
        </FullBleed>
      </div>
    </>
  );
}

