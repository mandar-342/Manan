"use client";

import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Mark } from "./Nav";

const LINES = [
  "आमच्या गावात एक छोटंसं वाचनालय आहे.",
  "तिथे लाकडी कपाटं आणि जुनी पुस्तकं आहेत.",
  "संध्याकाळी शाळा सुटली की मुलं धावत येतात.",
  "ग्रंथपाल काका प्रत्येकाला गोष्ट सुचवतात.",
  "रोज दहा पानं वाचणारा कधीच एकटा पडत नाही.",
];

// Hills part like mist and the reader rises out of them.
export function MistReveal() {
  const box = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ["start end", "end end"] });
  const leftX = useTransform(scrollYProgress, [0.2, 0.85], ["0%", "-38%"]);
  const rightX = useTransform(scrollYProgress, [0.2, 0.85], ["0%", "38%"]);
  const backY = useTransform(scrollYProgress, [0.2, 0.9], ["0%", "30%"]);
  const mockY = useTransform(scrollYProgress, [0.3, 0.9], [220, 0]);
  const mockOpacity = useTransform(scrollYProgress, [0.3, 0.6], [0, 1]);

  return (
    <section ref={box} className="relative h-[200vh] bg-[linear-gradient(#efe9e1,#f5f2ee_40%,#e9e4de)]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="relative z-10 px-6 pt-24 text-center">
          <p className="label text-ink/50">04 — The reading screen</p>
          <h2 className="display mt-5 text-[clamp(2.4rem,5.5vw,4.6rem)]">
            <span className="text-ink/35">Know your book</span>
            <br />
            down to every line.
          </h2>
        </div>

        <motion.svg style={{ y: backY }} viewBox="0 0 1000 400" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[62%] w-full" aria-hidden>
          <defs>
            <linearGradient id="mist-a" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d8d2cb" />
              <stop offset="1" stopColor="#f1ede8" />
            </linearGradient>
          </defs>
          <path d="M0 260 C 160 150 300 180 420 120 S 700 150 820 110 S 960 170 1000 160 V400 H0Z" fill="url(#mist-a)" opacity="0.8" />
          <path d="M0 300 C 200 220 380 260 520 210 S 800 240 1000 220 V400 H0Z" fill="#ebe6e0" opacity="0.9" />
        </motion.svg>
        <motion.svg style={{ x: leftX }} viewBox="0 0 500 400" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-[70%] w-[52%]" aria-hidden>
          <defs>
            <linearGradient id="mist-l" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#6e5a4e" />
              <stop offset="0.6" stopColor="#b6aba3" />
              <stop offset="1" stopColor="#ece7e1" />
            </linearGradient>
          </defs>
          <path d="M0 140 C 60 60 120 40 180 70 S 260 30 300 90 C 360 170 420 240 500 400 H0Z" fill="url(#mist-l)" />
        </motion.svg>
        <motion.svg style={{ x: rightX }} viewBox="0 0 500 400" preserveAspectRatio="none" className="absolute bottom-0 right-0 h-[70%] w-[52%]" aria-hidden>
          <defs>
            <linearGradient id="mist-r" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#5e4a40" />
              <stop offset="0.6" stopColor="#b3a79e" />
              <stop offset="1" stopColor="#ece7e1" />
            </linearGradient>
          </defs>
          <path d="M500 130 C 440 50 380 40 330 80 S 230 60 200 110 C 140 190 80 260 0 400 H500Z" fill="url(#mist-r)" />
        </motion.svg>

        <motion.div style={{ y: mockY, opacity: mockOpacity }} className="absolute inset-x-4 bottom-6 mx-auto max-w-4xl md:bottom-10">
          <ReaderMock />
        </motion.div>

        <Link href="/read?sample=1" className="absolute bottom-6 right-6 z-10 hidden rounded-full bg-ink px-5 py-3 text-sm text-paper hover:bg-maroon md:block">
          Try it on a real page →
        </Link>
      </div>
    </section>
  );
}

function ReaderMock() {
  const [line, setLine] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setLine((l) => (l + 1) % LINES.length), 2200);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="overflow-hidden rounded-xl border border-ink/10 bg-[#fbf8f3]/95 shadow-[0_40px_80px_-30px_rgba(35,23,15,0.45)] backdrop-blur">
      <div className="flex items-center justify-between border-b border-ink/10 px-4 py-2.5">
        <span className="flex items-center gap-2 text-sm">
          <Mark className="h-4 w-4 text-maroon" /> Manan
        </span>
        <span className="label text-ink/45">Read · Marathi → Hindi</span>
      </div>
      <div className="grid md:grid-cols-[1.4fr_1fr]">
        <div className="relative flex flex-col gap-2.5 p-5 font-deva text-[15px] md:text-[17px]">
          {LINES.map((l, i) => (
            <p key={l} className="relative px-2 py-1">
              {i === line && <motion.span layoutId="mock-line" className="absolute inset-0 rounded bg-saffron/25" />}
              <span className="relative">
                {i === 3 ? (
                  <>
                    <span className="rounded bg-ink px-1 text-paper">ग्रंथपाल</span> काका प्रत्येकाला गोष्ट सुचवतात.
                  </>
                ) : (
                  l
                )}
              </span>
            </p>
          ))}
          <div className="absolute bottom-3 left-[34%] hidden w-48 rounded-lg bg-ink p-3 text-paper shadow-xl md:block">
            <p className="font-deva text-lg">ग्रंथपाल</p>
            <p className="text-xs italic text-paper/60">granthpal</p>
            <p className="mt-1 text-xs text-paper/85">पुस्तकालय की देखभाल करने वाले — librarian</p>
          </div>
        </div>
        <div className="hidden flex-col gap-5 border-l border-ink/10 p-5 text-sm md:flex">
          <div>
            <p className="label text-ink/45">01 Listen</p>
            <div className="mt-2 flex items-center gap-3">
              <span className="rounded-full bg-maroon px-3 py-1 text-xs text-paper">■ Stop</span>
              <span className="flex h-5 items-end gap-0.5">
                {Array.from({ length: 14 }, (_, i) => (
                  <motion.span
                    key={i}
                    className="w-0.5 bg-ink/60"
                    animate={{ height: ["30%", "100%", "45%"] }}
                    transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.06, repeatType: "mirror" }}
                  />
                ))}
              </span>
              <span className="label text-ink/40">Line {line + 1} of 5</span>
            </div>
          </div>
          <div>
            <p className="label text-ink/45">02 Ask</p>
            <p className="mt-2 italic text-ink/60">&ldquo;मुलं वाचनालयात कधी येतात?&rdquo;</p>
            <p className="mt-1 font-deva">शाम को, स्कूल छूटने के बाद।</p>
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={line > 2 ? "kept" : "keep"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="label text-ink/45">03 Keep</p>
              <p className="mt-2">{line > 2 ? "3 ideas kept · back tomorrow" : "Keep this page"}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
