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

            {/* Name and price appear on hover, straight on the photo (always shown on touch screens) */}
            <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/55 to-transparent transition-opacity duration-500 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100" />
            <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 text-ivory transition-[opacity,transform] duration-500 ease-lux md:inset-x-5 md:bottom-5 [@media(hover:hover)]:translate-y-2 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100">
              <span className="min-w-0">
                <span className={cx("block truncate font-display leading-tight", lead ? "text-xl md:text-3xl" : "text-base md:text-xl")}>{p.name}</span>
                <span className="mt-0.5 block text-xs text-ivory/85 md:text-sm">{p.is_coming_soon ? "Coming soon" : inr(p.price)}</span>
              </span>
              <ArrowUpRight size={18} className="mb-1 shrink-0" />
            </span>
          </Link>
        );
      })}
    </div>
  );
}
