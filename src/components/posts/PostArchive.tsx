"use client";

import { usePathname, useSearchParams } from "next/navigation";
import PostArchiveView from "@/components/posts/PostArchiveView";
import type { Post } from "@/types";

interface PostArchiveProps {
  posts: Post[];
  headingAs: "h1" | "h2";
}

export default function PostArchive({ posts, headingAs }: PostArchiveProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectTag = (tag: string | null) => {
    const nextParams = new URLSearchParams(searchParams);

    if (tag) {
      nextParams.set("tag", tag);
    } else {
      nextParams.delete("tag");
    }

    const query = nextParams.toString();
    window.history.replaceState(
      null,
      "",
      query ? `${pathname}?${query}` : pathname
    );
  };

  return (
    <PostArchiveView
      posts={posts}
      headingAs={headingAs}
      selectedTag={searchParams.get("tag") || null}
      onSelectTag={selectTag}
    />
  );
}
