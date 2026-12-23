import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { isRedundantDescription } from "@/lib/posts-view";
import { cn } from "@/lib/utils";
import type { Post } from "@/types";

interface PostNavCardProps {
  post: Post;
  direction: "prev" | "next";
}

const ARROW_CLASS =
  "size-5 text-foreground transition-[translate] duration-250 ease-in-out motion-reduce:transition-none";

// 카드 바깥쪽 위 모서리에서 번지는 빛
const GLOW_CLASS =
  "before:absolute before:-top-[190px] before:size-[420px] before:rounded-full before:bg-[radial-gradient(closest-side,hsl(var(--halftone-a)/0.34),transparent)] before:opacity-0 before:transition-[opacity,translate] before:duration-400 before:ease-in-out hover:before:translate-x-0 hover:before:opacity-100 focus-visible:before:translate-x-0 focus-visible:before:opacity-100 motion-reduce:before:translate-x-0";

export default function PostNavCard({ post, direction }: PostNavCardProps) {
  const isPrev = direction === "prev";

  return (
    <Link
      href={`/posts/${post.slug}`}
      className={cn(
        "group relative col-span-full flex flex-col justify-between gap-[18px] overflow-hidden rounded-[18px] bg-soft px-5 pt-4 pb-[18px] wide:col-span-6 wide:gap-8 wide:rounded-[20px] wide:px-6 wide:pt-[18px] wide:pb-5",
        GLOW_CLASS,
        isPrev
          ? "before:-left-[190px] before:-translate-x-10"
          : "before:-right-[190px] before:translate-x-10 wide:col-start-7"
      )}
    >
      <span
        className={cn(
          "relative flex items-center gap-2.5 text-[15px] leading-[1.6] font-semibold text-muted-foreground",
          !isPrev && "justify-between"
        )}
      >
        {isPrev && (
          <ArrowLeft
            aria-hidden
            className={cn(
              ARROW_CLASS,
              "motion-safe:group-hover:-translate-x-[5px] motion-safe:group-focus-visible:-translate-x-[5px]"
            )}
          />
        )}
        {isPrev ? "이전 글" : "다음 글"}
        {!isPrev && (
          <ArrowRight
            aria-hidden
            className={cn(
              ARROW_CLASS,
              "motion-safe:group-hover:translate-x-[5px] motion-safe:group-focus-visible:translate-x-[5px]"
            )}
          />
        )}
      </span>
      <span className="relative block">
        <span className="mb-1 block text-[18.5px] leading-[1.38] font-[750] tracking-[-0.04em] text-pretty wrap-anywhere transition-colors duration-200 ease-in-out group-hover:text-primary wide:text-[clamp(19px,1.65vw,23px)]">
          {post.title}
        </span>
        {!isRedundantDescription(post.title, post.description) && (
          <span className="block text-[15px] leading-[1.6] text-muted-foreground">
            {post.description}
          </span>
        )}
      </span>
    </Link>
  );
}
