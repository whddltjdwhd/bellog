import Link from "next/link";
import { formatMonthDay, isRedundantDescription } from "@/lib/posts-view";
import type { Post } from "@/types";

interface PostRowProps {
  post: Post;
}

export default function PostRow({ post }: PostRowProps) {
  return (
    <Link
      href={`/posts/${post.slug}`}
      className="group col-span-full grid grid-cols-[minmax(0,1fr)_auto] gap-x-5 gap-y-0.5 pt-3.5 pb-[18px] wide:grid-cols-subgrid wide:gap-x-6 wide:pt-5 wide:pb-[22px]"
    >
      <h4 className="text-[clamp(20px,1.75vw,24px)] leading-[1.45] font-bold tracking-[-0.035em] decoration-2 underline-offset-[0.18em] group-hover:text-primary group-hover:underline wide:col-span-8 wide:leading-[34px]">
        {post.title}
      </h4>
      {!isRedundantDescription(post.title, post.description) && (
        <p className="col-start-1 max-w-[38em] text-base leading-[1.6] text-muted-foreground wide:col-span-6 wide:max-w-none">
          {post.description}
        </p>
      )}
      <time
        dateTime={post.date}
        className="col-start-2 row-start-1 text-[15px] leading-[29px] text-muted-foreground tabular-nums wide:col-start-9 wide:col-end-[-1] wide:justify-self-end wide:leading-[34px]"
      >
        {formatMonthDay(post.date)}
      </time>
    </Link>
  );
}
