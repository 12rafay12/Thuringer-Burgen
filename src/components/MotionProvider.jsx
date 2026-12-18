"use client";

import { LazyMotion, MotionConfig } from "motion/react";

// The animation features load in a separate chunk after the page is shown, so
// the library stays out of the critical path. `reducedMotion="user"` turns
// movement off for visitors who asked their system for less motion.
const loadFeatures = () => import("./motionFeatures").then((module) => module.default);

export default function MotionProvider({ children }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
