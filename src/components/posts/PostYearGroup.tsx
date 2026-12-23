import PostRow from "@/components/posts/PostRow";
import type { PostYear } from "@/lib/posts-view";

export default function PostYearGroup({ year, posts }: PostYear) {
  return (
    <div className="border-t-2 border-foreground not-first:mt-14 wide:page-grid">
      <h3 className="pt-3.5 text-[17px] leading-[34px] font-bold tracking-[-0.03em] text-muted-foreground tabular-nums wide:sticky wide:top-0 wide:col-span-2 wide:self-start wide:pt-5 wide:text-xl wide:leading-[34px] wide:text-foreground">
        {year}
      </h3>
      <ul className="wide:col-start-3 wide:col-end-[-1] wide:grid wide:grid-cols-subgrid">
        {posts.map((post) => (
          <li
            key={post.id}
            className="border-border not-first:border-t wide:col-span-full wide:grid wide:grid-cols-subgrid"
          >
            <PostRow post={post} />
          </li>
        ))}
      </ul>
    </div>
  );
}
