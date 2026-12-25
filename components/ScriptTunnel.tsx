"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

const SCRIPTS = [
  { word: "मराठी", name: "Marathi" },
  { word: "हिन्दी", name: "Hindi" },
  { word: "ಕನ್ನಡ", name: "Kannada" },
  { word: "தமிழ்", name: "Tamil" },
  { word: "বাংলা", name: "Bengali" },
  { word: "ગુજરાતી", name: "Gujarati" },
  { word: "తెలుగు", name: "Telugu" },
  { word: "മലയാളം", name: "Malayalam" },
  { word: "ਪੰਜਾਬੀ", name: "Punjabi" },
  { word: "ଓଡ଼ିଆ", name: "Odia" },
  { word: "English", name: "English" },
];

const GAP = 420; // distance between cards along the corridor
const DEPTH = SCRIPTS.length * GAP;

// A corridor of script cards that you walk through as you scroll.
export function ScriptTunnel() {
  const box = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ["start start", "end end"] });
  const z = useTransform(scrollYProgress, [0, 1], [-200, DEPTH + 200]);
  const endScale = useTransform(scrollYProgress, [0.75, 1], [0.6, 1]);
  const endOpacity = useTransform(scrollYProgress, [0.7, 0.9], [0, 1]);
  const current = useTransform(scrollYProgress, (p) => SCRIPTS[Math.min(SCRIPTS.length - 1, Math.floor(p * SCRIPTS.length))].name);

  return (
    <section ref={box} className="relative h-[420vh] bg-[radial-gradient(90%_70%_at_50%_40%,#f7f1ea_0%,#ece3d8_70%,#e2d6c8_100%)]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="relative z-10 px-6 pt-24 text-center md:pt-28">
          <p className="label text-ink/50">01 — Sarvam Vision</p>
          <h2 className="display mt-5 text-[clamp(2.4rem,5.5vw,4.6rem)]">
            Any page, <span className="text-ink/35">in any script.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-ink/65">
            Printed books in 11 languages, read line by line with the position of every line kept.
          </p>
        </div>

        <div className="absolute inset-0 [perspective:900px]">
          <motion.div className="absolute left-1/2 top-[58%] [transform-style:preserve-3d]" style={{ z }}>
            {SCRIPTS.map((s, i) => {
              const side = i % 2 ? 1 : -1;
              const accent = i % 4 === 1;
              return (
                <div
                  key={s.name}
                  className={`absolute -left-[150px] -top-[170px] flex h-[340px] w-[300px] flex-col justify-between border p-6 shadow-[0_30px_60px_-30px_rgba(35,23,15,0.4)] ${
                    accent ? "border-transparent bg-[#2c3f9e] text-paper" : "border-ink/10 bg-[#fbf8f3] text-ink"
                  }`}
                  style={{ transform: `translate3d(${side * 520}px, 0, ${-i * GAP}px) rotateY(${-side * 68}deg)` }}
                >
                  <div className="label flex justify-between opacity-60">
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <span>{s.name}</span>
                  </div>
                  <p className="font-deva text-[64px] leading-none tracking-tight">{s.word}</p>
                  <p className="label opacity-50">Read · Hear · Ask</p>
                </div>
              );
            })}
          </motion.div>

          <motion.div
            className="absolute left-1/2 top-[58%] flex h-[220px] w-[min(380px,80vw)] flex-col items-center justify-center bg-[#1d1612] text-center text-paper"
            style={{ scale: endScale, opacity: endOpacity, x: "-50%", y: "-50%" }}
          >
            <p className="display text-[clamp(2rem,4vw,2.8rem)]">
              One reader.
              <br />
              <span className="text-paper/45">Every script.</span>
            </p>
          </motion.div>
        </div>

        <motion.p className="label absolute bottom-6 left-6 z-10 text-ink/50 md:left-12">{current}</motion.p>
      </div>
    </section>
  );
}
