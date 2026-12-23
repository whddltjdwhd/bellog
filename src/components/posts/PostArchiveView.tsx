"use client";

import PostYearGroup from "@/components/posts/PostYearGroup";
import TagFilter from "@/components/posts/TagFilter";
import {
  countTags,
  filterPostsByTag,
  groupPostsByYear,
} from "@/lib/posts-view";
import type { Post } from "@/types";

interface PostArchiveViewProps {
  posts: Post[];
  headingAs: "h1" | "h2";
  selectedTag: string | null;
  onSelectTag?: (tag: string | null) => void;
}

export default function PostArchiveView({
  posts,
  headingAs: Heading,
  selectedTag,
  onSelectTag,
}: PostArchiveViewProps) {
  const years = groupPostsByYear(filterPostsByTag(posts, selectedTag));

  return (
    <section
      id="posts"
      className="page-inset w-full -scroll-mt-6 pt-[clamp(72px,7vw,112px)]"
    >
      <div className="mb-[clamp(28px,3.4vw,48px)] flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <Heading className="-indent-[0.024em] text-[clamp(32px,3.6vw,48px)] leading-[1.2] font-extrabold tracking-[-0.05em]">
          글
        </Heading>
        <TagFilter
          tags={countTags(posts)}
          totalCount={posts.length}
          selectedTag={selectedTag}
          onSelectTag={onSelectTag}
        />
      </div>
      {years.length > 0 ? (
        <div>
          {years.map((group) => (
            <PostYearGroup key={group.year} {...group} />
          ))}
        </div>
      ) : (
        <div className="border-t-2 border-foreground pt-5">
          <p className="text-muted-foreground">이 태그의 글이 아직 없어요.</p>
          <button
            type="button"
            onClick={() => onSelectTag?.(null)}
            className="cursor-pointer leading-11 font-semibold text-primary underline decoration-2 underline-offset-[0.4em]"
          >
            전체 보기
          </button>
        </div>
      )}
    </section>
  );
}
