import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cx, img, inr } from "@/lib/utils";
import type { Product } from "@/lib/types";

/**
 * The whole collection in one view: the lead piece large on the left, the other four in a 2×2 beside it.
 * On desktop the grid is sized to the screen so all five are visible at once; on phones the lead piece
 * spans the full width with the rest two-up below.
 */
export function CollectionBento({ pieces, photos = {} }: { pieces: Product[]; photos?: Record<string, { image?: string; position?: string }> }) {
  return (
    <div className="grid grid-cols-2 gap-3 md:gap-4 lg:h-[min(calc(100svh-var(--header-height)-11rem),780px)] lg:min-h-[460px] lg:grid-cols-4 lg:grid-rows-2">
      {pieces.map((p, i) => {
        const lead = i === 0;
        return (
          <Link
            key={p.id}
            href={`/products/${p.slug}`}
            className={cx(
              "group relative block overflow-hidden rounded-[18px] bg-stone-100",
              lead ? "col-span-2 aspect-[4/3] lg:row-span-2 lg:aspect-auto" : "aspect-[4/5] lg:aspect-auto",
            )}
          >
            <Image
              src={img(photos[p.slug]?.image ?? p.images[0], lead ? 2000 : 1200)}
              alt={p.name}
              fill
              sizes={lead ? "(min-width:1024px) 50vw, 100vw" : "(min-width:1024px) 25vw, 50vw"}
              className="object-cover transition-transform duration-[1400ms] ease-lux group-hover:scale-[1.05]"
              style={{ objectPosition: photos[p.slug]?.position }}
            />

            <span className="absolute left-3 top-3 rounded-full bg-ivory/85 px-2.5 py-1 text-[0.6rem] tracking-[0.22em] backdrop-blur md:left-4 md:top-4">
              {String(i + 1).padStart(2, "0")}
            </span>

            <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-[14px] bg-ivory/90 py-2.5 pl-4 pr-2.5 backdrop-blur-md md:inset-x-4 md:bottom-4">
              <span className="min-w-0">
                <span className={cx("block truncate font-display leading-tight", lead ? "text-lg md:text-2xl" : "text-sm md:text-lg")}>{p.name}</span>
                <span className="block text-xs text-stone-600">{p.is_coming_soon ? "Coming soon" : inr(p.price)}</span>
              </span>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-stone-200 transition-colors duration-500 group-hover:border-ink group-hover:bg-ink group-hover:text-ivory">
                <ArrowUpRight size={15} />
              </span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
