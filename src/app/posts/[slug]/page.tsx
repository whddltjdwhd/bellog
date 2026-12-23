import { notFound } from "next/navigation";
import { Metadata } from "next";

import { getAllPosts, getPostView } from "@/lib/posts";
import Footer from "@/components/common/Footer";
import PostGlow from "@/components/posts/PostGlow";
import PostHeader from "@/components/posts/PostHeader";
import PostNavigation from "@/components/posts/PostNavigation";
import GiscusComments from "@/components/posts/GiscusComments";
import PostRenderer from "@/components/posts/PostRenderer";
import NotionToc from "@/components/posts/NotionToc";
import NotionTocFold from "@/components/posts/NotionTocFold";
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
  const tableOfContents = getTableOfContents(recordMap);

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
    <article className="relative w-full">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          // 제목이나 설명에 </script>가 있어도 태그가 닫히지 않게 이스케이프
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <PostGlow />
      <ScrollProgress />
      <main>
        <PostHeader post={post} />
        <div className="page-inset page-grid w-full">
          <aside className="wide:col-start-10 wide:col-end-[-1] wide:row-start-1">
            <NotionToc tableOfContents={tableOfContents} />
          </aside>
          <div className="col-span-full pt-7 wide:col-start-1 wide:col-end-10 wide:row-start-1 wide:pt-10 wider:col-start-3">
            <NotionTocFold tableOfContents={tableOfContents} />
            <PostRenderer recordMap={recordMap} />
          </div>
        </div>
      </main>
      {!isUnlisted && (
        <>
          <PostNavigation prev={prevPost} next={nextPost} />
          <section
            aria-labelledby="comments-title"
            className="page-inset page-grid w-full pt-[clamp(56px,6vw,88px)]"
          >
            <div className="col-span-full wide:col-start-1 wide:col-end-10 wider:col-start-3">
              <h2
                id="comments-title"
                className="mb-3.5 text-2xl font-extrabold tracking-[-0.04em]"
              >
                댓글
              </h2>
              <GiscusComments />
            </div>
          </section>
        </>
      )}
      <Footer />
    </article>
  );
}
