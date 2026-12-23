import Link from "next/link";
import { formatFullDate, isRedundantDescription } from "@/lib/posts-view";
import type { Post } from "@/types";

interface PostHeaderProps {
  post: Post;
}

export default function PostHeader({ post }: PostHeaderProps) {
  return (
    <header className="page-inset page-grid w-full pt-28 pb-[clamp(28px,3.4vw,48px)] wide:pt-[clamp(132px,13vw,196px)]">
      <div className="col-span-full flex flex-wrap gap-x-3.5 pb-2.5 text-base leading-[1.6] text-muted-foreground tabular-nums wider:col-span-2 wider:block wider:pt-[0.62em] wider:pb-0">
        <time
          dateTime={post.date}
          className="font-semibold text-foreground wider:block"
        >
          {formatFullDate(post.date)}
        </time>
        <ul className="flex flex-wrap gap-x-3">
          {post.tags.map((tag) => (
            <li key={tag}>
              <Link
                href={`/?tag=${encodeURIComponent(tag)}#posts`}
                className="underline-offset-[0.3em] hover:text-primary hover:underline"
              >
                {tag}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="col-span-full wider:col-start-3">
        <h1 className="w-fit max-w-[min(17em,100%)] indent-[-0.02em] text-[clamp(32px,4.1vw,58px)] leading-[1.22] font-extrabold tracking-[-0.05em] text-balance wrap-anywhere">
          {post.title}
        </h1>
        {!isRedundantDescription(post.title, post.description) && (
          <p className="mt-5 max-w-[33em] text-[clamp(17px,1.4vw,19px)] leading-[1.65] text-muted-foreground">
            {post.description}
          </p>
        )}
      </div>
    </header>
  );
}
