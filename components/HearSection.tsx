"use client";

import dynamic from "next/dynamic";
import { useNear } from "@/lib/client/useNear";

const RibbonScene = dynamic(() => import("./RibbonScene"), { ssr: false });

export function HearSection() {
  const [ref, near, seen] = useNear<HTMLElement>("700px");

  return (
    <section ref={ref} className="relative h-[100svh] min-h-[620px] overflow-hidden bg-[#0f0c0a] text-paper">
      <svg viewBox="0 0 1000 600" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <text
          x="500"
          y="430"
          textAnchor="middle"
          fontFamily="var(--font-devanagari)"
          fontSize="420"
          fill="none"
          stroke="#f4ecdd"
          strokeOpacity="0.16"
          strokeWidth="1.4"
        >
          श्रवण
        </text>
      </svg>
      <div className="absolute inset-0">{seen && <RibbonScene running={near} />}</div>

      <p className="label absolute left-6 top-24 text-paper/50 md:left-12">02 — Bulbul · Sarvam Translate</p>
      <h2 className="absolute left-6 top-32 font-sans text-[clamp(2.4rem,6vw,5rem)] font-light uppercase tracking-[0.3em] md:left-12">Hear</h2>
      <div className="absolute bottom-10 right-6 text-right md:right-12">
        <p className="font-sans text-[clamp(2.4rem,6vw,5rem)] font-light uppercase leading-none tracking-[0.3em]">
          Every
          <br />
          line
        </p>
        <p className="ml-auto mt-6 max-w-sm text-[15px] leading-relaxed text-paper/60">
          A natural voice reads the page in the book&apos;s language, in yours, or both, one sentence after the other. Slow it down whenever you like.
        </p>
      </div>
    </section>
  );
}
