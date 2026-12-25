"use client";

import dynamic from "next/dynamic";

// Start loading the 3D scene as soon as this module runs, not when React gets to it.
const load = () => import("./BookScene");
if (typeof window !== "undefined") void load();
const BookScene = dynamic(load, { ssr: false });

export function Hero3D() {
  return (
    <div className="relative h-[340px] w-full md:h-[560px]">
      <BookScene />
    </div>
  );
}
