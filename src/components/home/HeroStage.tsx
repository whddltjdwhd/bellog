"use client";

import { useEffect, useRef, type ReactNode } from "react";
import HalftoneCanvas, {
  type HalftoneHandle,
} from "@/components/home/HalftoneCanvas";
import RotatingHeadline from "@/components/home/RotatingHeadline";

interface HeroStageProps {
  children: ReactNode;
}

const LINK_PLAY_MS = 1900;

export default function HeroStage({ children }: HeroStageProps) {
  const stageRef = useRef<HTMLElement>(null);
  const halftoneRef = useRef<HalftoneHandle>(null);
  const linkTimerRef = useRef(0);

  useEffect(() => () => window.clearTimeout(linkTimerRef.current), []);

  // 터치 기기에서는 마우스를 올릴 수 없어 링크 그림을 번갈아 보여 준다.
  const playNextLink = (wordIndex: number) => {
    if (!window.matchMedia("(hover: none)").matches) return;

    const links =
      stageRef.current?.querySelectorAll<HTMLElement>("[data-home-link]");
    if (!links?.length) return;

    const link = links[wordIndex % links.length];
    link.dataset.playing = "";
    linkTimerRef.current = window.setTimeout(() => {
      delete link.dataset.playing;
    }, LINK_PLAY_MS);
  };

  const respondToWordChange = (wordIndex: number) => {
    halftoneRef.current?.meet();
    playNextLink(wordIndex);
  };

  return (
    <section
      ref={stageRef}
      className="page-inset relative flex h-svh max-h-[1100px] min-h-[740px] w-full flex-col justify-between pt-[72px] pb-10 min-[561px]:min-h-[900px] wide:min-h-[620px] wide:pb-14"
    >
      <HalftoneCanvas ref={halftoneRef} stageRef={stageRef} />
      <RotatingHeadline onWordChange={respondToWordChange} />
      {children}
    </section>
  );
}
