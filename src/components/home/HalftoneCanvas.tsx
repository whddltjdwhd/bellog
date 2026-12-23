"use client";

import {
  useEffect,
  useImperativeHandle,
  useRef,
  type Ref,
  type RefObject,
} from "react";
import { useReducedMotion } from "framer-motion";
import { useTheme } from "next-themes";
import {
  createHalftone,
  parseHslTriplet,
  type Halftone,
  type HalftoneColors,
  type Rect,
  type StageSize,
} from "@/lib/halftone";

export interface HalftoneHandle {
  meet(): void;
}

interface HalftoneCanvasProps {
  ref: Ref<HalftoneHandle>;
  stageRef: RefObject<HTMLElement | null>;
}

const RESIZE_SETTLE_MS = 120;
const TOUCH_HOLD_MS = 2600;
// 줄 상자에는 글자 위아래의 빈 곳이 들어 있어 그만큼 좁힌다.
const LINE_BOX_TRIM = 0.84;

function readColors(): HalftoneColors {
  const styles = getComputedStyle(document.documentElement);
  const read = (name: string) => parseHslTriplet(styles.getPropertyValue(name));

  return {
    foreground: read("--foreground"),
    background: read("--background"),
    a: read("--halftone-a"),
    b: read("--halftone-b"),
    c: read("--halftone-c"),
  };
}

function readStageSize(stage: HTMLElement): StageSize {
  const { width, height, top } = stage.getBoundingClientRect();
  const { paddingLeft, paddingRight } = getComputedStyle(stage);
  const contentLeft = parseFloat(paddingLeft);
  const headline = stage.querySelector("h1");

  return {
    width,
    height,
    contentLeft,
    contentWidth: width - contentLeft - parseFloat(paddingRight),
    headlineTop: headline ? headline.getBoundingClientRect().top - top : 0,
  };
}

function readQuietZones(stage: HTMLElement): Rect[] {
  const origin = stage.getBoundingClientRect();
  const elements = stage.querySelectorAll<HTMLElement>("[data-halftone-quiet]");

  return Array.from(elements, (element) => {
    const box = element.getBoundingClientRect();
    const isLine = element.dataset.halftoneQuiet === "line";
    const height = box.height * (isLine ? LINE_BOX_TRIM : 1);

    return {
      left: box.left - origin.left,
      top: box.top - origin.top + (box.height - height) / 2,
      width: box.width,
      height,
    };
  });
}

export default function HalftoneCanvas({ ref, stageRef }: HalftoneCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const halftoneRef = useRef<Halftone | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { resolvedTheme } = useTheme();

  useImperativeHandle(ref, () => ({
    meet: () => halftoneRef.current?.meet(),
  }));

  useEffect(() => {
    const stage = stageRef.current;
    const container = containerRef.current;
    if (!stage || !container) return;

    // 끊은 WebGL은 같은 canvas에서 다시 만들 수 없어 매번 새로 넣는다.
    const canvas = document.createElement("canvas");
    canvas.className = "block size-full";
    container.append(canvas);

    const halftone = createHalftone(canvas, {
      size: readStageSize(stage),
      colors: readColors(),
      readQuietZones: () => readQuietZones(stage),
    });

    if (!halftone) {
      canvas.remove();
      return;
    }

    halftoneRef.current = halftone;
    let isOnScreen = false;
    let resizeTimer = 0;
    let isFirstResize = true;

    const syncPlayback = () => {
      if (prefersReducedMotion) {
        halftone.renderStill();
      } else if (isOnScreen && !document.hidden) {
        halftone.start();
      } else {
        halftone.stop();
      }
    };

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      isOnScreen = entry.isIntersecting;
      syncPlayback();
    });

    const resizeObserver = new ResizeObserver(() => {
      if (isFirstResize) {
        isFirstResize = false;
        return;
      }
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        halftone.resize(readStageSize(stage));
        if (prefersReducedMotion) halftone.renderStill();
      }, RESIZE_SETTLE_MS);
    });

    const followPointer = (event: PointerEvent) => {
      const { left, top } = stage.getBoundingClientRect();
      halftone.pointTo(
        event.clientX - left,
        event.clientY - top,
        event.pointerType === "touch" ? TOUCH_HOLD_MS : undefined
      );
    };

    const releasePointer = (event: PointerEvent) => {
      if (event.pointerType !== "touch") halftone.releasePointer();
    };

    intersectionObserver.observe(stage);
    resizeObserver.observe(stage);
    document.addEventListener("visibilitychange", syncPlayback);
    stage.addEventListener("pointermove", followPointer, { passive: true });
    stage.addEventListener("pointerdown", followPointer, { passive: true });
    stage.addEventListener("pointerleave", releasePointer);

    return () => {
      window.clearTimeout(resizeTimer);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      stage.removeEventListener("pointermove", followPointer);
      stage.removeEventListener("pointerdown", followPointer);
      stage.removeEventListener("pointerleave", releasePointer);
      halftone.destroy();
      halftoneRef.current = null;
      canvas.remove();
    };
  }, [prefersReducedMotion, stageRef]);

  useEffect(() => {
    // next-themes가 html의 class를 바꾼 다음에 읽어야 새 색이 나온다.
    const frame = requestAnimationFrame(() => {
      halftoneRef.current?.setColors(readColors());
    });
    return () => cancelAnimationFrame(frame);
  }, [resolvedTheme]);

  return <div ref={containerRef} aria-hidden className="absolute inset-0" />;
}
