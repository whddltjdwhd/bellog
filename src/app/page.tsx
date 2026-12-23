import { Suspense } from "react";
import Footer from "@/components/common/Footer";
import Hero from "@/components/home/Hero";
import PostArchive from "@/components/posts/PostArchive";
import PostArchiveView from "@/components/posts/PostArchiveView";
import { getAllPosts } from "@/lib/posts";

export default async function Home() {
  const posts = await getAllPosts();

  return (
    <div className="flex w-full flex-col items-center">
      <Hero />
      <Suspense
        fallback={
          <PostArchiveView posts={posts} headingAs="h2" selectedTag={null} />
        }
      >
        <PostArchive posts={posts} headingAs="h2" />
      </Suspense>
      <Footer />
    </div>
  );
}
