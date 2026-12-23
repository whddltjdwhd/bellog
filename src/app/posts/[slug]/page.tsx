import { notFound } from "next/navigation";
import { Metadata } from "next";

import { getAllPosts, getPostView } from "@/lib/posts";
import PostNavigation from "@/components/posts/PostNavigation";
import GiscusComments from "@/components/posts/GiscusComments";
import PostRenderer from "@/components/posts/PostRenderer";
import NotionToc from "@/components/posts/NotionToc";
import ScrollProgress from "@/components/common/ProgressBar";
import { getPostRecordMap } from "@/lib/notion";
import { getTableOfContents } from "@/lib/table-of-contents";
import { SITE_URL, SITE_AUTHOR } from "@/constants/site";

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const view = await getPostView(slug);

  if (!view) {
    return {
      title: "게시물을 찾을 수 없습니다",
      description: "요청하신 게시물을 찾을 수 없습니다.",
    };
  }

  const { post } = view;
  const isUnlisted = post.status === "unlisted";
  const title = post.title;
  const description = post.description;
  const postUrl = `${SITE_URL}/posts/${slug}`;

  return {
    title: title,
    description: description,
    openGraph: {
      title: title,
      description: description,
      url: postUrl,
      type: "article",
      images: [
        {
          url: `${SITE_URL}/og-image.png`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: title,
      description: description,
      images: [`${SITE_URL}/og-image.png`],
      site: "@castle_bell",
    },
    alternates: {
      canonical: postUrl,
    },
    keywords: post.tags.join(", "),
    ...(isUnlisted && { robots: { index: false, follow: false } }),
  };
}

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;

  // 1. 현재 포스트와 이전/다음 포스트 조회 (unlisted 글은 이웃 없이 단독으로 열린다)
  const view = await getPostView(slug);

  if (!view) {
    return notFound();
  }

  const { post, prevPost, nextPost } = view;
  const isUnlisted = post.status === "unlisted";

  // 2. 포스트 내용(recordMap) fetch
  const recordMap = await getPostRecordMap(post.id);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    author: {
      "@type": "Person",
      name: SITE_AUTHOR,
      url: SITE_URL,
    },
    datePublished: post.date,
    url: `${SITE_URL}/posts/${slug}`,
    keywords: post.tags,
  };

  return (
    <article className="w-full flex flex-col justify-center items-center mt-[100px] mb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          // 제목이나 설명에 </script>가 있어도 태그가 닫히지 않게 이스케이프
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ScrollProgress />
      <section className="relative w-full max-w-[1300px] grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="hidden md:block md:col-span-1"></div>
        <main className="py-8 px-4 md:col-span-8">
          <header className="w-full mb-8">
            <h1 className="text-4xl font-bold font-heading mb-4 text-foreground">
              {post.title}
            </h1>
            <p className="text-muted-foreground">{post.date}</p>
            <div className="flex gap-2 mt-4">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2.5 py-0.5 rounded-full bg-secondary text-secondary-foreground text-sm font-medium border border-border/50"
                >
                  {tag}
                </span>
              ))}
            </div>
          </header>
          <PostRenderer recordMap={recordMap} />
          {!isUnlisted && (
            <>
              <PostNavigation prev={prevPost} next={nextPost} />
              <GiscusComments />
            </>
          )}
        </main>
        <aside className="hidden md:block md:col-span-3 sticky top-32 h-fit py-8 pr-3">
          <NotionToc tableOfContents={getTableOfContents(recordMap)} />
        </aside>
      </section>
    </article>
  );
}
