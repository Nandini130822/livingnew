import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCorners, getProducts } from "@/lib/data";
import { HeroScroll } from "@/components/home/HeroScroll";
import { cx, img, inr } from "@/lib/utils";

const SPACES = "https://images.unsplash.com/photo-1564078516393-cf04bd966897";
const COLLECTION_SIZE = 5;

/**
 * Homepage as a collection launch: the hero film, a short introduction, then full-bleed sections —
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

      {/* Introduction + index of the collection */}
      <section className="container-lux grid gap-12 py-24 md:py-32 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <p className="eyebrow">The first collection</p>
          <h2 className="display mt-5 text-[clamp(2.75rem,6vw,5.5rem)]">
            {collection.length === 5 ? "Five" : collection.length} pieces.
            <br />
            Made to order.
          </h2>
        </div>
        <div className="lg:col-span-5 lg:pt-4">
          <p className="text-stone-600 font-light leading-relaxed">
            A small, considered collection from the designers behind Atmosfere Spaces. Each piece is made for you, in the wood, polish and fabric you
            choose.
          </p>
          <ol className="mt-8 border-t border-stone-200">
            {collection.map((p, i) => (
              <li key={p.id} className="border-b border-stone-200">
                <a href={`#piece-${i + 1}`} className="group flex items-baseline gap-5 py-3.5">
                  <span className="w-7 text-[0.65rem] tracking-[0.24em] text-stone-400">{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex-1 font-display text-xl transition-transform duration-500 group-hover:translate-x-1">{p.name}</span>
                  <ArrowRight size={14} className="rotate-90 text-stone-400 transition-colors group-hover:text-ink" />
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Full-bleed: every piece fills the screen; each new one slides up over the last */}
      <div>
        {collection.map((p, i) => (
          <section key={p.id} id={`piece-${i + 1}`} className="sticky top-0 h-[100svh] overflow-hidden bg-stone-100">
            <Image src={img(p.images[0], 2400)} alt={p.name} fill sizes="100vw" className="object-cover" />
            <Panel side={i % 2 ? "right" : "left"}>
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
            </Panel>
          </section>
        ))}

        {/* Shop by Vibe, full-bleed */}
        {vibe && (
          <section className="sticky top-0 h-[100svh] overflow-hidden bg-stone-100">
            <Image src={img(vibe.image, 2400)} alt={`${vibe.name} corner`} fill sizes="100vw" className="object-cover" />
            <Panel side="left">
              <p className="eyebrow">Shop by Vibe</p>
              <h3 className="display mt-4 text-[clamp(2rem,3.6vw,3.5rem)]">{vibe.name}</h3>
              {vibe.tagline && <p className="mt-3 text-sm text-stone-600 font-light leading-relaxed md:text-base">{vibe.tagline}</p>}
              <p className="mt-3 text-xs tracking-[0.08em] text-stone-600">
                A corner designed by our studio · {vibe.items?.length ?? 0} piece{(vibe.items?.length ?? 0) === 1 ? "" : "s"} to shop
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-5">
                <Link href={`/vibes/${vibe.slug}`} className="btn btn-dark">
                  Shop the corner <ArrowRight size={14} />
                </Link>
                {corners.length > 1 && (
                  <Link href="/vibes" className="link-underline">
                    All vibes <ArrowRight size={14} />
                  </Link>
                )}
              </div>
            </Panel>
          </section>
        )}

        {/* Atmosfere Spaces, full-bleed */}
        <section className="sticky top-0 h-[100svh] overflow-hidden bg-stone-100">
          <Image src={img(SPACES, 2400)} alt="An interior designed by Atmosfere Spaces" fill sizes="100vw" className="object-cover" />
          <Panel side="right">
            <p className="eyebrow">Atmosfere Spaces</p>
            <h3 className="display mt-4 text-[clamp(2rem,3.6vw,3.5rem)]">Want the whole room done for you?</h3>
            <p className="mt-3 text-sm text-stone-600 font-light leading-relaxed md:text-base">
              Our studio designs and builds turnkey interiors for homes and workplaces — the same team behind this collection.
            </p>
            <a href="https://www.atmosfere.in/spaces" className="btn btn-dark mt-6">
              Discover Atmosfere Spaces <ArrowRight size={14} />
            </a>
          </Panel>
        </section>
      </div>
    </>
  );
}

/** The light glass card that carries the text over a full-bleed photo. */
function Panel({ side, children }: { side: "left" | "right"; children: React.ReactNode }) {
  return (
    <div className="container-lux relative flex h-full items-end pb-6 pt-[calc(var(--header-height)+1rem)] md:pb-12">
      <div
        className={cx(
          "w-full max-w-[34rem] rounded-[18px] bg-ivory/90 p-6 shadow-[0_30px_60px_-30px_rgba(43,40,37,0.45)] backdrop-blur-md md:p-9",
          side === "right" && "md:ml-auto",
        )}
      >
        {children}
      </div>
    </div>
  );
}
