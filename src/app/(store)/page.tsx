import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCorners, getProducts } from "@/lib/data";
import { HeroScroll } from "@/components/home/HeroScroll";
import { FullBleed } from "@/components/home/FullBleed";
import { CollectionBento } from "@/components/home/CollectionBento";
import { VibeJourney, type Framing } from "@/components/home/VibeJourney";
import { img } from "@/lib/utils";
import type { Product, VibeCorner } from "@/lib/types";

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
 * (x / y = its centre in % of the image, zoom = how close the camera goes, outline = its traced
 * silhouette as an SVG path in image pixels, drawn around the piece as a highlight). Kept here until the corner's own
 * image and dots are updated in Admin → Shop by Vibe.
 */
const JOURNEY = {
  slug: "coastal",
  image: "/vibes/coastal-wide.webp",
  size: [1672, 941] as [number, number],
  ratio: 1672 / 941,
  stops: {
    "cane-chaise-lounge": { x: 54, y: 66, zoom: 1.2, outline: "M470.6,470.6 Q461,453.8 468.1,448.5 Q475.3,443.1 536.2,442.5 Q597.1,441.9 652.0,443.7 Q707,445.5 724.9,456.9 Q742.8,468.2 770.3,496.9 Q797.8,525.5 830.0,556.5 Q862.3,587.6 892.1,603.1 Q922,618.6 956.6,619.8 Q991.3,621 1068.9,617.5 Q1146.5,613.9 1194.3,617.5 Q1242.1,621 1277.9,633.0 Q1313.7,644.9 1339.4,664.0 Q1365.1,683.1 1367.4,695.0 Q1369.8,707 1363.3,714.1 Q1356.7,721.3 1299.4,726.1 Q1242.1,730.9 1165.7,734.5 Q1089.2,738.1 1085.6,757.2 Q1082,776.3 1060.5,787.0 Q1039,797.8 1022.3,795.4 Q1005.6,793 999.6,822.9 Q993.6,852.7 950.7,849.2 Q907.7,845.6 865.9,840.8 Q824.1,836 813.4,830.0 Q802.6,824.1 807.4,800.2 Q812.1,776.3 800.2,755.4 Q788.2,734.5 764.4,724.4 Q740.5,714.2 716.6,719.0 Q692.7,723.7 680.8,741.7 Q668.8,759.6 670.0,781.1 Q671.2,802.6 665.2,809.8 Q659.2,816.9 616.3,812.1 Q573.3,807.3 535.0,802.5 Q496.8,797.8 495.6,788.3 Q494.4,778.7 513.5,753.6 Q532.7,728.5 542.3,698.6 Q551.8,668.8 548.2,633.0 Q544.6,597.1 530.3,567.3 Q515.9,537.4 498.0,512.4 Q480.1,487.3 470.6,470.6 Z" },
    "atelier-task-lamp": { x: 24, y: 47, zoom: 1.15, outline: "M293.8,166 L490.9,166 L492,297.4 L401.3,299.8 L401.3,309.3 L413.2,320.1 L480.1,723.7 L475.3,740.5 L420.4,735.7 L394.1,745.2 L329.6,730.9 L317.7,716.6 L377.4,320.1 L384.6,309.3 L384.6,299.8 L292.6,297.4 Z" },
    "console-frame-set": { x: 51, y: 24, zoom: 1.45, outline: "M569.7,40.6 L1133.4,40.6 L1133.4,410.8 L569.7,410.8 Z" },
    "marigold-linen-cushion": { x: 45, y: 63, zoom: 1.8, outline: "M654.5,558.9 Q640.1,539.8 678.4,533.3 Q716.6,526.7 757.2,524.3 Q797.8,521.9 811.0,536.8 Q824.1,551.8 837.2,569.7 Q850.3,587.6 858.7,603.1 Q867.1,618.6 833.7,625.8 Q800.2,633 765.5,637.8 Q730.9,642.5 717.8,631.8 Q704.6,621 686.7,599.5 Q668.8,578 654.5,558.9 Z" },
  } as Record<string, { x: number; y: number } & Framing>,
};

function journeyCorner(corners: VibeCorner[], products: Product[]): VibeCorner | undefined {
  const c = corners.find((x) => x.slug === JOURNEY.slug);
  if (!c) {
    if (corners[0]) return corners[0];
    // No corners from the database (not connected yet): build the corner from the catalogue so the section still shows.
    const items = Object.entries(JOURNEY.stops).flatMap(([slug, stop], i) => {
      const product = products.find((p) => p.slug === slug);
      return product ? [{ id: `j${i}`, corner_id: "journey", product_id: product.id, x: stop.x, y: stop.y, default_options: {}, sort_order: i, product }] : [];
    });
    if (!items.length) return undefined;
    return { id: "journey", name: "Coastal", slug: JOURNEY.slug, tagline: "Breezy blues and sand-washed texture.", story: null, image: JOURNEY.image, sort_order: 0, is_active: true, created_at: "", items };
  }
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
  const vibe = journeyCorner(corners, products);

  return (
    <>
      {/* Hero: scroll-scrubbed walk through a home */}
      <HeroScroll />

      {/* Shop by Vibe: scroll-driven camera move through one styled corner */}
      {vibe && <VibeJourney corner={vibe} ratio={JOURNEY.ratio} size={JOURNEY.size} framing={JOURNEY.stops} />}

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

