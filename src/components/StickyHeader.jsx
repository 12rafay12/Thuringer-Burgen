"use client";

import { useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";

// The site header. It is see-through at the top of the page and gains a
// frosted background, a line and a soft shadow as soon as the page scrolls.
export default function StickyHeader({ children }) {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 8));

  return (
    <header
      data-scrolled={scrolled}
      className="sticky top-0 z-[1100] border-b border-transparent bg-ground/70 backdrop-blur-md transition duration-300 data-[scrolled=true]:border-line data-[scrolled=true]:bg-surface/95 data-[scrolled=true]:shadow-sm"
    >
      {children}
    </header>
  );
}
