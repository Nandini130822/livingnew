import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCorners, getProducts } from "@/lib/data";
import { HeroScroll } from "@/components/home/HeroScroll";
import { FullBleed } from "@/components/home/FullBleed";
import { VibeJourney } from "@/components/home/VibeJourney";
import { img, inr } from "@/lib/utils";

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
  const vibe = corners[0];

  return (
    <>
      {/* Hero: scroll-scrubbed walk through a home */}
      <HeroScroll />

      {/* Shop by Vibe: scroll-driven camera move through one styled corner */}
      {vibe && <VibeJourney corner={vibe} />}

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

