import type { Metadata } from "next";
import Link from "next/link";
import GiscusComments from "@/components/GiscusComment";
import { PostContent } from "@/components/PostContent";
import { PostToc } from "@/components/PostToc";
import { hasToc } from "@/lib/toc";
import { JsonLd } from "@/components/JsonLd";
import { AdSlot } from "@/components/post/AdSlot";
import { loadSite } from "@/lib/content/profile";
import { AuthorBox } from "@/components/post/AuthorBox";
import { PostHeader } from "@/components/post/PostHeader";
import { PostPager } from "@/components/post/PostPager";
import { PostProgress } from "@/components/post/PostProgress";
import { PostPath } from "@/components/post/PostPath";
import { RelatedPosts } from "@/components/post/RelatedPosts";
import { PostToolbar } from "@/components/post/PostToolbar";
import { SectionHead } from "@/components/ui/SectionHead";
import {
  getAdjacentPosts,
  getPostData,
  getRelatedPosts,
  getSeriesInfo,
  getSortedPostsData,
  type PostMetadata,
} from "@/lib/posts";
import {
  AUTHOR,
  SITE_URL,
  pageAlternates,
  pageOpenGraph,
} from "@/lib/site";
import "@/components/post/mermaid.css";

export const dynamicParams = false;

export const generateStaticParams = () =>
  getSortedPostsData().map((post) => ({ id: post.id }));

const ogImageUrl = (post: PostMetadata): string =>
  `${SITE_URL}/posts/${post.id}/og.png`;

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> => {
  const { id } = await params;
  const post = await getPostData(id);
  const description = post.description || post.title;
  const path = `/posts/${post.id}`;

  return {
    title: post.title,
    description,
    keywords: post.tags.join(", "),
    alternates: pageAlternates(path),
    openGraph: pageOpenGraph({
      title: post.title,
      description,
      type: "article",
      url: path,
      publishedTime: `${post.date}T00:00:00+09:00`,
      modifiedTime: `${post.date}T00:00:00+09:00`,
      authors: [AUTHOR.name],
      tags: post.tags,
      images: [{ url: ogImageUrl(post), width: 1200, height: 630 }],
    }),
  };
};

const PostPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const post = await getPostData(id);
  const { older, newer } = getAdjacentPosts(id);
  const series = getSeriesInfo(id);
  const related = getRelatedPosts(id);

  return (
    <article className="relative mx-auto max-w-(--w-read)">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.description,
          datePublished: `${post.date}T00:00:00+09:00`,
          dateModified: `${post.date}T00:00:00+09:00`,
          articleSection: post.categories,
          image: ogImageUrl(post),
          url: `${SITE_URL}/posts/${post.id}`,
          mainEntityOfPage: `${SITE_URL}/posts/${post.id}`,
          inLanguage: "ko",
          keywords: post.tags.join(", "),
          author: {
            "@type": "Person",
            name: AUTHOR.name,
            url: `${SITE_URL}/about`,
          },
        }}
      />
      <PostProgress />
      <PostPath slug={post.id} />
      <PostHeader post={post} />

      {hasToc(post.headings) && (
        <div
          data-toc-aside
          className="absolute left-full top-0 ml-[40px] hidden h-full w-[200px] break-words xl:block"
        >
          <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pt-10">
            <PostToc headings={post.headings} variant="sticky" />
          </div>
        </div>
      )}

      <div className="mt-10">
        <PostToolbar headings={post.headings} series={series} />
        <PostContent html={post.contentHtml} />
      </div>

      <footer className="mt-16 space-y-12">
        {/* 본문 끝 → 광고 → 태그(PRD-006 3.1). 렌더 조건은 AdSlot 안(설정·draft·`ads: false`·빌드 모드) */}
        <AdSlot ads={loadSite().ads} draft={post.draft} postAds={post.ads} />

        {post.tags.length > 0 && (
          <ul className="flex flex-wrap gap-x-3 font-mono text-cap text-mute">
            {post.tags.map((tag) => (
              <li key={tag}>
                {/* 태그 페이지로 가는 링크(PRD-005 5.4, 디자인 39번 D-17): 터치 영역 44px */}
                <Link
                  href={`/tags/${tag}`}
                  className="inline-flex min-h-[44px] items-center transition-colors hover:text-accent"
                >
                  #{tag}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <AuthorBox />

        <PostPager prev={older} next={newer} />

        <RelatedPosts posts={related} />

        <section aria-labelledby="comments-title">
          <SectionHead id="comments-title">comments</SectionHead>
          <GiscusComments
            repo="comstering/comstering.github.io"
            repoId="MDEwOlJlcG9zaXRvcnkzNjI0MjQ3NDk="
            category="Announcements"
            categoryId="MDE4OkRpc2N1c3Npb25DYXRlZ29yeTMyOTQ4OTYw"
            mapping="pathname"
            strict="0"
            reactionsEnabled="1"
            emitMetadata="0"
            inputPosition="top"
            lang="ko"
            loading="lazy"
          />
        </section>
      </footer>
    </article>
  );
};

export default PostPage;
