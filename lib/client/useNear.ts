"use client";

import { useEffect, useRef, useState } from "react";

// Whether an element is on or near the screen now, and whether it ever was.
export function useNear<T extends HTMLElement>(margin = "200px") {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setNear(e.isIntersecting);
        if (e.isIntersecting) setSeen(true);
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return [ref, near, seen] as const;
}
