"use client";

import { useRef } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import { HEADLINE } from "@/constants/home";
import { useWordRotation } from "@/hooks/useWordRotation";
import { useWordWidths } from "@/hooks/useWordWidths";

interface RotatingHeadlineProps {
  onWordChange?: (index: number) => void;
}

const ROW_CLASS = "block w-max max-w-full whitespace-nowrap";

const wordVariants: Variants = {
  below: { y: "100%", opacity: 0 },
  shown: { y: 0, opacity: 1 },
  above: { y: "-100%", opacity: 0 },
};

export default function RotatingHeadline({
  onWordChange,
}: RotatingHeadlineProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const widths = useWordWidths(headingRef, HEADLINE.words);
  const wordIndex = useWordRotation(HEADLINE.words.length, {
    enabled: widths !== null && !prefersReducedMotion,
    onChange: onWordChange,
  });
  const word = HEADLINE.words[wordIndex];

  return (
    <h1
      ref={headingRef}
      className="relative mt-auto -indent-[0.023em] text-[min(9.3vw,72px)] leading-[1.2] font-extrabold tracking-[-0.055em] wide:my-auto wide:text-[min(7.5vw,13.2svh,124px)]"
    >
      <span className="sr-only">{HEADLINE.spoken}</span>
      <span aria-hidden data-halftone-quiet="line" className={ROW_CLASS}>
        {HEADLINE.before}
      </span>
      <span aria-hidden data-halftone-quiet="line" className={ROW_CLASS}>
        <span
          style={widths ? { width: `${widths[wordIndex]}em` } : undefined}
          className="relative -mx-[0.07em] box-content inline-block h-[1.2em] overflow-hidden px-[0.07em] align-top indent-0 transition-[width] duration-[550ms] ease-[ease-in-out]"
        >
          {!widths && <span className="invisible">{word}</span>}
          <AnimatePresence initial={false}>
            <motion.span
              key={word}
              variants={wordVariants}
              initial="below"
              animate="shown"
              exit="above"
              transition={{ duration: 0.55, ease: "easeInOut" }}
              className="absolute top-0 left-[0.07em]"
            >
              {word}
            </motion.span>
          </AnimatePresence>
        </span>{" "}
        {HEADLINE.noun}
      </span>
      <span aria-hidden data-halftone-quiet="line" className={ROW_CLASS}>
        {HEADLINE.after}
      </span>
    </h1>
  );
}
