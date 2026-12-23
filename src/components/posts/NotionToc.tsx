"use client";

import type { TableOfContentsEntry } from "notion-utils";
import TocLinks from "@/components/posts/TocLinks";
import useScrollSpy from "@/hooks/useScrollSpy";
import { getScrollBehavior } from "@/lib/scroll";

interface NotionTocProps {
  tableOfContents: TableOfContentsEntry[];
}

export default function NotionToc({ tableOfContents }: NotionTocProps) {
  const activeId = useScrollSpy();

  if (tableOfContents.length === 0) return null;

  return (
    <nav
      aria-label="목차"
      className="sticky top-0 hidden max-h-dvh overflow-y-auto pt-10 pb-6 pl-6 text-[14.5px] leading-normal [scrollbar-width:none] wide:block"
    >
      <p className="mb-2.5 text-[15px] font-bold">목차</p>
      <TocLinks entries={tableOfContents} activeId={activeId} />
      <button
        type="button"
        onClick={() =>
          window.scrollTo({ top: 0, behavior: getScrollBehavior() })
        }
        className="mt-3.5 cursor-pointer py-[5px] font-semibold text-muted-foreground hover:text-foreground"
      >
        맨 위로
      </button>
    </nav>
  );
}
