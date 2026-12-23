import type { TagCount } from "@/lib/posts-view";

interface TagFilterProps {
  tags: TagCount[];
  totalCount: number;
  selectedTag: string | null;
  onSelectTag?: (tag: string | null) => void;
}

const BUTTON_CLASS =
  "cursor-pointer text-base leading-11 font-semibold text-muted-foreground decoration-2 underline-offset-[0.4em] hover:text-foreground aria-pressed:text-primary aria-pressed:underline";
const COUNT_CLASS = "font-medium tabular-nums";

export default function TagFilter({
  tags,
  totalCount,
  selectedTag,
  onSelectTag,
}: TagFilterProps) {
  return (
    <div
      role="group"
      aria-label="태그로 글 고르기"
      className="flex flex-wrap gap-x-6"
    >
      <button
        type="button"
        aria-pressed={!selectedTag}
        onClick={() => onSelectTag?.(null)}
        className={BUTTON_CLASS}
      >
        전체 <span className={COUNT_CLASS}>{totalCount}</span>
      </button>
      {tags.map(({ tagName, count }) => (
        <button
          key={tagName}
          type="button"
          aria-pressed={selectedTag === tagName}
          onClick={() => onSelectTag?.(tagName)}
          className={BUTTON_CLASS}
        >
          {tagName} <span className={COUNT_CLASS}>{count}</span>
        </button>
      ))}
    </div>
  );
}
