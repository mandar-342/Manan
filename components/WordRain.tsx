"use client";

import { useEffect, useRef } from "react";
import { useNear } from "@/lib/client/useNear";

const LETTERS = "अआइईउऊएऐओऔकखगघचछजझटठडढतथदधनपफबभमयरलवशसहळक्षज्ञ".match(/./gu) ?? [];
const WORDS = ["आठवण", "वाचनालय", "ग्रंथपाल", "गोष्ट", "पुस्तक", "मनन"];
const LOOKUPS = [
  ["आठवण", "aathavan", "memory"],
  ["वाचनालय", "vachanalay", "library"],
  ["ग्रंथपाल", "granthpal", "librarian"],
  ["गोष्ट", "goshta", "story"],
  ["पुस्तक", "pustak", "book"],
];
const STEP = 26; // column width in px

type Drop = { y: number; speed: number; text: string };

// Slow letter rain with a magnifying lens that follows the pointer.
export function WordRain() {
  const [box, near] = useNear<HTMLElement>("0px");
  const canvas = useRef<HTMLCanvasElement>(null);
  const lens = useRef({ x: 0.22, y: 0.3, tx: 0.22, ty: 0.3 });

  useEffect(() => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx || !near) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let drops: Drop[] = [];

    const pick = () => (Math.random() < 0.12 ? WORDS[(Math.random() * WORDS.length) | 0] : LETTERS[(Math.random() * LETTERS.length) | 0]);
    const resize = () => {
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      drops = Array.from({ length: Math.ceil(w / STEP) }, () => ({ y: Math.random() * h, speed: 12 + Math.random() * 28, text: pick() }));
    };
    resize();
    window.addEventListener("resize", resize);

    const move = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      lens.current.tx = (e.clientX - r.left) / r.width;
      lens.current.ty = (e.clientY - r.top) / r.height;
    };
    window.addEventListener("pointermove", move, { passive: true });

    const font = getComputedStyle(document.documentElement).getPropertyValue("--font-devanagari") || "serif";
    const rain = (bright: boolean) => {
      ctx.font = `${bright ? 20 : 15}px ${font}`;
      drops.forEach((d, i) => {
        for (let k = 0; k < 6; k++) {
          const y = d.y - k * 30;
          if (y < -20 || y > h + 20) continue;
          const fade = 1 - k / 6;
          ctx.fillStyle = bright ? `rgba(240,170,110,${fade})` : `rgba(244,236,221,${0.22 * fade})`;
          ctx.fillText(k === 0 ? d.text : LETTERS[(i * 7 + k * 13) % LETTERS.length], i * STEP + 4, y);
        }
      });
    };

    let last = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!still) {
        for (const d of drops) {
          d.y += d.speed * dt;
          if (d.y - 180 > h) {
            d.y = -Math.random() * 200;
            d.text = pick();
          }
        }
      }
      const L = lens.current;
      L.x += (L.tx - L.x) * 0.08;
      L.y += (L.ty - L.y) * 0.08;
      const lx = L.x * w;
      const ly = Math.min(L.y * h, h * 0.62);
      const r = Math.min(110, w * 0.18);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      rain(false);

      ctx.save();
      ctx.beginPath();
      ctx.arc(lx, ly, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = "rgba(15,12,10,0.85)";
      ctx.fillRect(lx - r, ly - r, r * 2, r * 2);
      ctx.translate(lx, ly);
      ctx.scale(1.7, 1.7);
      ctx.translate(-lx, -ly);
      rain(true);
      ctx.restore();

      const [word, roman, meaning] = LOOKUPS[Math.floor(now / 2600) % LOOKUPS.length];
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(15,12,10,0.7)";
      ctx.fillRect(lx - r * 0.8, ly - 30, r * 1.6, 72);
      ctx.fillStyle = "#f4ecdd";
      ctx.font = `34px ${font}`;
      ctx.fillText(word, lx, ly + 6);
      ctx.font = "12px ui-monospace, monospace";
      ctx.fillStyle = "rgba(240,170,110,0.95)";
      ctx.fillText(`${roman} · ${meaning}`.toUpperCase(), lx, ly + 30);
      ctx.textAlign = "start";

      ctx.strokeStyle = "rgba(244,236,221,0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(lx, ly, r, 0, Math.PI * 2);
      ctx.stroke();
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
    };
  }, [near]);

  return (
    <section ref={box} className="relative min-h-[100svh] overflow-hidden bg-[#0f0c0a] text-paper">
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-[radial-gradient(60%_80%_at_20%_100%,rgba(196,58,36,0.75)_0%,rgba(122,31,43,0.35)_45%,transparent_75%)]" />
      <svg viewBox="0 0 1000 120" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-24 w-full" aria-hidden>
        <path d="M0 70 C 180 20 320 110 520 64 S 860 30 1000 70 V120 H0 Z" fill="#efe9e1" />
      </svg>
      <div className="relative flex min-h-[100svh] flex-col justify-end px-6 pb-36 md:px-12">
        <p className="label text-paper/55">03 — Word lens · Transliteration · Sarvam 105B</p>
        <h2 className="display mt-5 text-[clamp(2.8rem,6.5vw,5.4rem)]">
          Every word,
          <br />
          <span className="text-paper/45">within reach.</span>
        </h2>
        <p className="mt-6 max-w-md text-[15px] leading-relaxed text-paper/70">
          Move the lens. On your own page, tap a word you don&apos;t know to see it in Latin letters, hear it, and get what it means in that sentence. Every word you look up goes into your word bank.
        </p>
      </div>
    </section>
  );
}
