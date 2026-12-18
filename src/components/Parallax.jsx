"use client";

import { m, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

// Moves its content down slowly while the section scrolls away, so the drawing
// seems to sit behind the text. Only `transform` changes, so layout never shifts.
export default function Parallax({ distance = 70, className, children }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, distance]);

  return (
    <m.div ref={ref} style={{ y }} className={className}>
      {children}
    </m.div>
  );
}
