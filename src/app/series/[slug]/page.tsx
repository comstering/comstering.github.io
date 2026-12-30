import "../series.css";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/JsonLd";
import { PostPath } from "@/components/post/PostPath";
import { DateRange } from "@/components/series/DateRange";
import { EpisodeItem } from "@/components/series/EpisodeItem";
import { SectionHead } from "@/components/ui/SectionHead";
import { getSeriesList, getSeriesPage } from "@/lib/posts";
import { SITE_URL, pageAlternates, pageOpenGraph } from "@/lib/site";
import { buildCollectionJsonLd } from "@/lib/structured-data";

export const dynamicParams = false;

export const generateStaticParams = () =>
  getSeriesList().map((series) => ({ slug: series.slug }));

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> => {
  const { slug } = await params;
  const series = getSeriesPage(slug);
  if (!series) return {};
  const description =
    series.description ?? `${series.title} 시리즈, 총 ${series.count}편`;
  const path = `/series/${slug}`;

  return {
    title: series.title,
    description,
    alternates: pageAlternates(path),
    openGraph: pageOpenGraph({
      title: series.title,
      description,
      url: path,
      images: [{ url: `${SITE_URL}${path}/og.png`, width: 1200, height: 630 }],
    }),
  };
};

// 시리즈 페이지(PRD-005 5.3, 디자인 38번): 편 목록은 시리즈 순서(1편 → N편)다.
const SeriesPage = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;
  const series = getSeriesPage(slug);
  if (!series) notFound();

  const others = getSeriesList().filter((item) => item.slug !== slug);

  return (
    <div className="mx-auto max-w-(--w-read)">
      <JsonLd
        data={buildCollectionJsonLd({
          name: series.title,
          path: `/series/${slug}`,
          description:
            series.description ?? `${series.title} 시리즈, 총 ${series.count}편`,
          crumbs: [
            { name: "series", path: "/series" },
            { name: series.title, path: `/series/${slug}` },
          ],
          posts: series.posts,
        })}
      />
      <PostPath slug={series.slug} section={{ label: "series", href: "/series" }} />
      <header className="pt-6 sm:pt-8">
        <h1 className="text-title font-bold leading-heading tracking-title text-fg">
          {series.title}
        </h1>
        {series.description && (
          <p className="mt-3 max-w-[40em] text-lead leading-relaxed text-mute">
            {series.description}
          </p>
        )}
        <p className="series-meta">
          <span>{series.count}편</span>
          <span>
            <DateRange first={series.firstDate} last={series.lastDate} />
          </span>
          <Link href={`/posts/${series.firstPostId}`} className="link-arrow">
            1편부터 읽기
            <ArrowRight aria-hidden size={14} />
          </Link>
        </p>
      </header>

      <h2 className="sr-only">{series.title} 글 목록</h2>
      <ol className="ep-list">
        {series.posts.map((post, index) => (
          <EpisodeItem key={post.id} post={post} no={index + 1} />
        ))}
      </ol>

      {others.length > 0 && (
        <section className="other-series" aria-labelledby="other-series-title">
          <SectionHead id="other-series-title">other series</SectionHead>
          <ul className="feat-list">
            {others.map((item) => (
              <li key={item.slug} className="feat-row">
                <span className="feat-row__year">{item.count}편</span>
                <span className="feat-row__title">
                  <Link href={`/series/${item.slug}`}>{item.slug}</Link>
                </span>
                <span className="feat-row__metric">{item.title}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default SeriesPage;
