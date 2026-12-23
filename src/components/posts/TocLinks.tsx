"use client";

import type { MouseEvent } from "react";
import type { TableOfContentsEntry } from "notion-utils";
import { getScrollBehavior } from "@/lib/scroll";

interface TocLinksProps {
  entries: TableOfContentsEntry[];
  activeId?: string | null;
}

const INDENT_PX = 14;

function scrollToHeading(event: MouseEvent<HTMLAnchorElement>, id: string) {
  const opensElsewhere =
    event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
  const heading = document.querySelector(`[data-id="${id}"]`);
  if (opensElsewhere || !heading) return;

  event.preventDefault();
  heading.scrollIntoView({ block: "start", behavior: getScrollBehavior() });
  window.history.replaceState(null, "", `#${id}`);
}

export default function TocLinks({ entries, activeId }: TocLinksProps) {
  return (
    <ul>
      {entries.map((entry) => {
        // react-notion-x가 제목에 붙이는 id에는 하이픈이 없다.
        const id = entry.id.replaceAll("-", "");

        return (
          <li key={id} style={{ paddingLeft: entry.indentLevel * INDENT_PX }}>
            <a
              href={`#${id}`}
              onClick={(event) => scrollToHeading(event, id)}
              aria-current={activeId === id ? "location" : undefined}
              className="block py-[7px] text-muted-foreground hover:text-foreground aria-[current]:font-[650] aria-[current]:text-primary wide:py-[5px]"
            >
              {entry.text}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
