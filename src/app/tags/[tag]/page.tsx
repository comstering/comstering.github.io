import "../tags.css";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { PostListItem } from "@/components/PostListItem";
import { PostPath } from "@/components/post/PostPath";
import { SectionHead } from "@/components/ui/SectionHead";
import { getTagList, getTagPage, type PostMetadata } from "@/lib/posts";
import { SITE_URL, pageAlternates, pageOpenGraph } from "@/lib/site";
import { buildCollectionJsonLd } from "@/lib/structured-data";

export const dynamicParams = false;

export const generateStaticParams = () =>
  getTagList().map((tag) => ({ tag: tag.name }));

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ tag: string }>;
}): Promise<Metadata> => {
  const { tag } = await params;
  const page = getTagPage(tag);
  if (!page) return {};
  const latest = page.posts
    .slice(0, 2)
    .map((post) => post.title)
    .join(", ");
  const description = `${tag} 태그 글 ${page.count}편: ${latest}`;
  const path = `/tags/${tag}`;

  return {
    title: `#${tag}`,
    description,
    alternates: pageAlternates(path),
    openGraph: pageOpenGraph({
      title: `#${tag}`,
      description,
      url: path,
      images: [{ url: `${SITE_URL}${path}/og.png`, width: 1200, height: 630 }],
    }),
  };
};

// 연도 머리는 글이 6편 이상이고 연도가 둘 이상일 때만 둔다(디자인 39번)
const YEAR_HEAD_MIN = 6;

const groupByYear = (posts: PostMetadata[]): [string, PostMetadata[]][] => {
  const byYear = new Map<string, PostMetadata[]>();
  posts.forEach((post) => {
    const year = post.date.slice(0, 4);
    byYear.set(year, [...(byYear.get(year) ?? []), post]);
  });
  return Array.from(byYear.entries());
};

const TagPage = async ({ params }: { params: Promise<{ tag: string }> }) => {
  const { tag } = await params;
  const page = getTagPage(tag);
  if (!page) notFound();

  const years = groupByYear(page.posts);
  const withYears = page.count >= YEAR_HEAD_MIN && years.length > 1;

  return (
    <div className="mx-auto max-w-(--w-read)">
      <JsonLd
        data={buildCollectionJsonLd({
          name: `#${tag}`,
          path: `/tags/${tag}`,
          description: `${tag} 태그 글 ${page.count}편`,
          crumbs: [
            { name: "tags", path: "/tags" },
            { name: `#${tag}`, path: `/tags/${tag}` },
          ],
          posts: page.posts,
        })}
      />
      <PostPath slug={tag} section={{ label: "tags", href: "/tags" }} />
      <header className="pt-6 sm:pt-8">
        <h1 className="text-title font-bold leading-heading tracking-title text-fg">
          <span className="font-medium text-mute">#</span>
          {tag}
        </h1>
        <p className="mt-3 text-lead leading-relaxed text-mute">
          {page.count}개의 글
        </p>
      </header>

      <h2 className="sr-only">{tag} 태그 글 목록</h2>
      <div className="tag-posts">
        {withYears ? (
          years.map(([year, items]) => (
            <section key={year} aria-labelledby={`year-${year}`} className="mt-10 first:mt-0">
              <h3
                id={`year-${year}`}
                className="border-b border-line pb-3 font-mono text-cap tracking-wide text-mute"
              >
                {year}
              </h3>
              {items.map((post) => (
                <PostListItem key={post.id} post={post} allTags />
              ))}
            </section>
          ))
        ) : (
          <div className="border-t border-line">
            {page.posts.map((post) => (
              <PostListItem key={post.id} post={post} allTags />
            ))}
          </div>
        )}
      </div>

      {page.related.length > 0 && (
        <section className="related-tags" aria-labelledby="related-tags-title">
          <SectionHead id="related-tags-title">related tags</SectionHead>
          <ul className="side-tags">
            {page.related.map((item) => (
              <li key={item.name}>
                <Link href={`/tags/${item.name}`}>
                  #{item.name}
                  <small>{item.count}</small>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="tag-back">
        <Link href="/tags" className="link-arrow--mute">
          <ArrowLeft aria-hidden size={14} />
          all tags
        </Link>
      </p>
    </div>
  );
};

export default TagPage;
