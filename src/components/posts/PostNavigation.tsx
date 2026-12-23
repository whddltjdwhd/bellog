import PostNavCard from "@/components/posts/PostNavCard";
import type { Post } from "@/types";

interface PostNavigationProps {
  prev: Post | null;
  next: Post | null;
}

export default function PostNavigation({ prev, next }: PostNavigationProps) {
  if (!prev && !next) return null;

  return (
    <nav
      aria-label="다른 글"
      className="page-inset page-grid w-full gap-y-4 pt-[clamp(72px,7vw,112px)]"
    >
      {prev && <PostNavCard post={prev} direction="prev" />}
      {next && <PostNavCard post={next} direction="next" />}
    </nav>
  );
}
