import { ChevronDown } from "lucide-react";
import type { TableOfContentsEntry } from "notion-utils";
import TocLinks from "@/components/posts/TocLinks";

interface NotionTocFoldProps {
  tableOfContents: TableOfContentsEntry[];
}

export default function NotionTocFold({ tableOfContents }: NotionTocFoldProps) {
  if (tableOfContents.length === 0) return null;

  return (
    <details className="group mb-9 rounded-[14px] bg-soft px-5 py-3.5 text-[15.5px] leading-normal wide:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between leading-8 font-bold group-open:mb-1.5 [&::-webkit-details-marker]:hidden">
        목차
        <ChevronDown
          aria-hidden
          className="size-5 text-muted-foreground transition-transform duration-200 ease-in-out group-open:rotate-180 motion-reduce:transition-none"
        />
      </summary>
      <nav aria-label="목차">
        <TocLinks entries={tableOfContents} />
      </nav>
    </details>
  );
}
