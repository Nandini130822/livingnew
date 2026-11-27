import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCorners, getProducts } from "@/lib/data";
import { VibeGrid } from "@/components/home/VibeGrid";
import { HeroScroll } from "@/components/home/HeroScroll";
import { cx, img, inr } from "@/lib/utils";

const SPACES = "https://images.unsplash.com/photo-1564078516393-cf04bd966897";
const COLLECTION_SIZE = 5;
const TONES = ["bg-ivory", "bg-[#efeae2]", "bg-stone-100/60"];

/**
 * Homepage as a collection launch: the hero film, then each piece of the first collection in its own
 * full section (01 / 05 …), then Shop by Vibe. No product grids.
 */
export default async function Home() {
  const [products, corners] = await Promise.all([getProducts({ limit: 40 }), getCorners()]);

  // The real launch pieces; until all five exist, sample lighting pieces fill the remaining places.
  const real = products.filter((p) => !p.is_demo);
  const fill = products.filter((p) => p.is_demo && p.category?.slug === "lighting");
  const collection = [...real, ...fill].slice(0, COLLECTION_SIZE);
  const total = String(collection.length).padStart(2, "0");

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

      {/* One full section per piece */}
      {collection.map((p, i) => {
        const flip = i % 2 === 1;
        return (
          <section key={p.id} id={`piece-${i + 1}`} className={cx("scroll-mt-[var(--header-height)]", TONES[i % TONES.length])}>
            <div className="container-lux grid items-center gap-10 py-16 md:py-24 lg:min-h-[92svh] lg:grid-cols-12 lg:gap-16">
              <Link
                href={`/products/${p.slug}`}
                className={cx("group relative block aspect-[4/3] overflow-hidden rounded-[18px] bg-stone-100 lg:col-span-7 lg:aspect-auto lg:h-[min(72svh,760px)]", flip && "lg:order-2")}
              >
                <Image
                  src={img(p.images[0], 2000)}
                  alt={p.name}
                  fill
                  sizes="(min-width:1024px) 58vw, 100vw"
                  className="object-cover transition-transform duration-[1600ms] ease-lux group-hover:scale-[1.04]"
                />
              </Link>

              <div className={cx("lg:col-span-5", flip ? "lg:order-1 lg:pr-6" : "lg:pl-6")}>
                <p className="flex items-center gap-4 text-[0.68rem] tracking-[0.28em] uppercase text-stone-600">
                  <span className="font-display text-2xl tracking-normal text-ink">{String(i + 1).padStart(2, "0")}</span>
                  <span className="h-px w-10 bg-stone-400" />
                  <span>{total}</span>
                </p>
                {p.category && <p className="eyebrow mt-8">{p.category.name}</p>}
                <h3 className="display mt-4 text-[clamp(2.5rem,4.6vw,4.25rem)]">{p.name}</h3>
                {p.short_description && <p className="mt-6 max-w-md text-stone-600 font-light leading-relaxed">{p.short_description}</p>}

                <dl className="mt-8 max-w-md divide-y divide-stone-400/30 border-y border-stone-400/30 text-sm">
                  {(
                    [
                      ["Materials", p.materials],
                      ["Size", p.dimensions],
                    ] as const
                  )
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <div key={k} className="flex gap-6 py-3">
                        <dt className="w-24 shrink-0 text-[0.65rem] tracking-[0.2em] uppercase text-stone-600">{k}</dt>
                        <dd className="font-light">{v}</dd>
                      </div>
                    ))}
                </dl>

                <div className="mt-10 flex flex-wrap items-center gap-6">
                  <Link href={`/products/${p.slug}`} className="btn btn-dark">
                    Discover the piece <ArrowRight size={14} />
                  </Link>
                  <span className="font-display text-2xl">{p.is_coming_soon ? "Coming soon" : inr(p.price)}</span>
                </div>
              </div>
            </div>
          </section>
        );
      })}

      {/* Shop by Vibe */}
      {corners.length > 0 && (
        <section className="container-lux py-24 md:py-32">
          <div className="grid items-end gap-6 md:grid-cols-12">
            <div className="md:col-span-7">
              <p className="eyebrow">Shop by Vibe</p>
              <h2 className="display mt-4 text-[clamp(2.25rem,4.5vw,4rem)]">One piece, styled four ways.</h2>
            </div>
            <div className="md:col-span-5 md:pb-2">
              <p className="text-stone-600 font-light">Corners designed by our studio. Hover a mood to see it, then shop the complete look or just the pieces you love.</p>
              <Link href="/vibes" className="link-underline mt-5">
                All vibes <ArrowRight size={14} />
              </Link>
            </div>
          </div>
          <div className="mt-14">
            <VibeGrid corners={corners} />
          </div>
        </section>
      )}

      {/* Spaces CTA */}
      <section className="container-lux pb-24 md:pb-32">
        <div className="grid overflow-hidden rounded-[18px] bg-stone-100 md:grid-cols-2">
          <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[420px]">
            <Image src={img(SPACES, 1600)} alt="An interior designed by Atmosfere Spaces" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="flex flex-col justify-center gap-6 p-10 md:p-16">
            <h2 className="display text-[clamp(2.25rem,4vw,3.5rem)]">
              Want the whole room
              <br />
              done for you?
            </h2>
            <p className="max-w-sm text-stone-600 font-light">
              Atmosfere Spaces designs and builds turnkey interiors for homes and workplaces — the same team that curates this shop.
            </p>
            <a href="https://www.atmosfere.in/spaces" className="btn btn-dark self-start">
              Discover Atmosfere Spaces <ArrowRight size={14} />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
