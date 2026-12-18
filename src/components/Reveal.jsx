"use client";

import { m } from "motion/react";

const EASE_OUT = [0.22, 1, 0.36, 1];

// Fades and lifts its content in once, when it scrolls into view. The content
// is still in the server HTML; only its starting style is hidden, and the
// <noscript> rule in the layout shows it again when scripts are off.
// Do not use it on the first screen: the hero must paint without waiting.
export default function Reveal({ as = "div", id, delay = 0, distance = 28, className, children }) {
  const Tag = m[as];

  return (
    <Tag
      id={id}
      data-reveal=""
      className={className}
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.8, ease: EASE_OUT, delay }}
    >
      {children}
    </Tag>
  );
}
