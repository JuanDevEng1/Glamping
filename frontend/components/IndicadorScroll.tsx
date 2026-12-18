"use client";

import { useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";

export function IndicadorScroll() {
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(true);
  const reducirMovimiento = useReducedMotion();

  useMotionValueEvent(scrollY, "change", (actual) => {
    setVisible(actual <= 80);
  });

  return (
    <motion.a
      href="#nosotros"
      aria-label="Desliza para descubrir más"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.25 }}
      className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-small text-crema transition-colors hover:text-miel"
    >
      <motion.svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="36"
        viewBox="0 0 24 36"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
        animate={reducirMovimiento ? { scale: 1 } : { scale: [1, 1.08, 1] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      >
        <rect x="3.75" y="1.75" width="16.5" height="32.5" rx="8.25" />
        <path d="M12 8v5" strokeLinecap="round" />
      </motion.svg>
      <span>Desliza para descubrir</span>
    </motion.a>
  );
}
