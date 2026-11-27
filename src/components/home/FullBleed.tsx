"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cx } from "@/lib/utils";

/**
 * One full-screen section: a photo that fills the screen with a light glass card of text over it.
 * Sections stack: each one stays put while the next glides up over it. As a section arrives its
 * photo settles from a slight zoom and the card rises in.
 */
export function FullBleed({
  id,
  image,
  alt,
  side = "left",
  position = "center",
  first = false,
  children,
}: {
  id?: string;
  image: string;
  alt: string;
  side?: "left" | "right";
  /** CSS object-position for the photo, e.g. "center 80%". */
  position?: string;
  /** The first section of a stack has square top corners. */
  first?: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id={id}
      className={cx(
        "sticky top-0 h-[100svh] overflow-hidden bg-stone-100",
        !first && "rounded-t-[28px] shadow-[0_-30px_60px_-20px_rgba(43,40,37,0.35)]",
      )}
    >
      <Image
        src={image}
        alt={alt}
        fill
        sizes="100vw"
        className={cx("object-cover transition-transform duration-[2200ms] ease-lux motion-reduce:transition-none", seen ? "scale-100" : "scale-[1.12]")}
        style={{ objectPosition: position }}
      />
      <div className="container-lux relative flex h-full items-end pb-6 pt-[calc(var(--header-height)+1rem)] md:pb-12">
        <div
          className={cx(
            "w-full max-w-[34rem] rounded-[18px] bg-ivory/90 p-6 shadow-[0_30px_60px_-30px_rgba(43,40,37,0.45)] backdrop-blur-md md:p-9",
            "transition-[opacity,transform] delay-200 duration-[1100ms] ease-lux motion-reduce:transition-none",
            seen ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0",
            side === "right" && "md:ml-auto",
          )}
        >
          {children}
        </div>
      </div>
    </section>
  );
}
