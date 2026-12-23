import { useEffect, useState } from "react";
import { findActiveHeading, type HeadingPosition } from "@/lib/active-heading";

// 목차를 눌러 화면 위 32px에 멈춘 제목이 두 줄이어도 기준선을 지난 것으로 본다.
const READING_LINE = 140;

function measureHeadings(content: Element): HeadingPosition[] {
  return Array.from(
    content.querySelectorAll<HTMLElement>(".notion-h[data-id]")
  )
    .filter((heading) => heading.getClientRects().length > 0)
    .map((heading) => ({
      id: heading.dataset.id ?? "",
      top: heading.getBoundingClientRect().top + window.scrollY,
    }));
}

export default function useScrollSpy(): string | null {
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const content = document.querySelector(".notion-page-content-inner");
    if (!content) return;

    let headings: HeadingPosition[] = [];
    let rafId = 0;

    const updateActiveId = () => {
      rafId = 0;
      const { scrollY, innerHeight } = window;
      const isAtBottom =
        scrollY > 0 &&
        scrollY + innerHeight >= document.documentElement.scrollHeight - 1;

      setActiveId(
        findActiveHeading(
          headings,
          isAtBottom ? Infinity : scrollY + READING_LINE
        )
      );
    };

    const handleScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(updateActiveId);
    };

    const resizeObserver = new ResizeObserver(() => {
      headings = measureHeadings(content);
      updateActiveId();
    });

    resizeObserver.observe(content);
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("scroll", handleScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return activeId;
}
