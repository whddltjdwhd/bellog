import { Suspense } from "react";
import Footer from "@/components/common/Footer";
import PostArchive from "@/components/posts/PostArchive";
import PostArchiveView from "@/components/posts/PostArchiveView";
import { getAllPosts } from "@/lib/posts";

export default async function Page() {
  const posts = await getAllPosts();

  return (
    <div className="flex min-h-svh w-full flex-col justify-between">
      <Suspense
        fallback={
          <PostArchiveView posts={posts} headingAs="h1" selectedTag={null} />
        }
      >
        <PostArchive posts={posts} headingAs="h1" />
      </Suspense>
      <Footer />
    </div>
  );
}
