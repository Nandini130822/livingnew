import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCorners, getProducts } from "@/lib/data";
import { HeroScroll } from "@/components/home/HeroScroll";
import { FullBleed } from "@/components/home/FullBleed";
import { CollectionBento } from "@/components/home/CollectionBento";
import { VibeJourney, type Framing } from "@/components/home/VibeJourney";
import { img } from "@/lib/utils";
import type { VibeCorner } from "@/lib/types";

const SPACES = "https://images.unsplash.com/photo-1564078516393-cf04bd966897";
const COLLECTION_SIZE = 5;

/**
 * Photos for the homepage collection grid. Stock placeholders (Pexels, free licence)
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
 * (x / y = its centre in % of the image, w / h = its size in %, zoom = how close the camera goes). Kept here until the corner's own
 * image and dots are updated in Admin → Shop by Vibe.
 */
const JOURNEY = {
  slug: "coastal",
  image: "/vibes/coastal-wide.webp",
  ratio: 1672 / 941,
  stops: {
    "cane-chaise-lounge": { x: 54, y: 66, zoom: 1.2, w: 56, h: 50 },
    "atelier-task-lamp": { x: 24, y: 47, zoom: 1.15, w: 15, h: 64 },
    "console-frame-set": { x: 51, y: 24, zoom: 1.45, w: 35, h: 41 },
    "marigold-linen-cushion": { x: 45, y: 63, zoom: 1.8, w: 15, h: 15 },
  } as Record<string, { x: number; y: number } & Framing>,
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
 * Homepage as a collection launch: the hero film, a scroll-driven walk through
 * one styled corner, the whole collection in a single bento view, then Atmosfere Spaces.
 */
export default async function Home() {
  const [products, corners] = await Promise.all([getProducts({ limit: 40 }), getCorners()]);

  // The real launch pieces; until all five exist, sample lighting pieces fill the remaining places.
  const real = products.filter((p) => !p.is_demo);
  const fill = products.filter((p) => p.is_demo && p.category?.slug === "lighting");
  const collection = [...real, ...fill].slice(0, COLLECTION_SIZE);
  const vibe = journeyCorner(corners);

  return (
    <>
      {/* Hero: scroll-scrubbed walk through a home */}
      <HeroScroll />

      {/* Shop by Vibe: scroll-driven camera move through one styled corner */}
      {vibe && <VibeJourney corner={vibe} ratio={JOURNEY.ratio} framing={JOURNEY.stops} />}

      {/* The collection: all five pieces in one view */}
      <section className="container-lux pb-10 pt-16 md:pb-14 md:pt-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10">
          <div>
            <p className="eyebrow">The first collection</p>
            <h2 className="display mt-3 text-[clamp(2rem,4vw,3.5rem)]">{collection.length === 5 ? "Five" : collection.length} pieces. Made to order.</h2>
          </div>
          <Link href="/shop" className="link-underline">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        <CollectionBento pieces={collection} photos={SHOWCASE} />
      </section>

      <div>
        {/* Atmosfere Spaces, full-bleed */}
        <FullBleed first image={img(SPACES, 2400)} alt="An interior designed by Atmosfere Spaces" side="left">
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

