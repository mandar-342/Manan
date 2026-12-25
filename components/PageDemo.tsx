"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

const LINES = [
  "आमच्या गावात एक छोटंसं वाचनालय आहे.",
  "संध्याकाळी शाळा सुटली की मुलं तिथे धावत येतात.",
  "ग्रंथपाल काका प्रत्येकाला एक नवीन गोष्ट सुचवतात.",
  "रोज दहा पानं वाचणारा माणूस कधीच एकटा पडत नाही.",
];

// A small looping picture of Manan reading a page aloud and explaining one word.
export function PageDemo() {
  const [line, setLine] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setLine((l) => (l + 1) % LINES.length), 2400);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-md pb-24 md:pb-0">
      <motion.div
        initial={{ rotate: -4, y: 30, opacity: 0 }}
        animate={{ rotate: -2, y: 0, opacity: 1 }}
        transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
        className="relative rounded-[28px] bg-[#fbf5ea] p-7 shadow-[0_40px_80px_-30px_rgba(35,23,15,0.45)] ring-1 ring-ink/5"
      >
        <p className="font-deva text-2xl text-ink">गावातलं वाचनालय</p>
        <div className="mt-5 flex flex-col gap-2">
          {LINES.map((l, i) => (
            <div key={i} className="relative rounded-lg px-2 py-1.5">
              {i === line && (
                <motion.div layoutId="demo-line" className="absolute inset-0 rounded-lg bg-saffron/30" transition={{ type: "spring", stiffness: 300, damping: 30 }} />
              )}
              <p className="relative font-deva text-lg leading-relaxed text-ink/90">{l}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex items-center gap-3 text-sm text-muted">
          <span className="flex h-8 items-end gap-0.5">
            {[0, 1, 2, 3, 4].map((b) => (
              <motion.span
                key={b}
                className="w-1 rounded-full bg-maroon"
                animate={{ height: [6, 22, 10, 18, 6] }}
                transition={{ duration: 1, repeat: Infinity, delay: b * 0.12 }}
              />
            ))}
          </span>
          Reading aloud · line {line + 1} of {LINES.length}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, duration: 0.6 }}
        className="absolute bottom-0 right-0 w-56 md:-bottom-10 rounded-2xl bg-ink p-4 text-paper shadow-2xl md:-right-10"
      >
        <p className="font-deva text-xl">ग्रंथपाल</p>
        <p className="text-xs italic text-paper/60">granthapāl</p>
        <p className="mt-1 font-deva">पुस्तकालय की देखभाल करने वाला</p>
        <p className="mt-1 text-xs text-paper/60">Meaning in Hindi</p>
      </motion.div>
    </div>
  );
}
