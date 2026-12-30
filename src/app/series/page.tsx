import "./series.css";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PostPath } from "@/components/post/PostPath";
import { DateRange } from "@/components/series/DateRange";
import { getSeriesList } from "@/lib/posts";
import { pageAlternates, pageOpenGraph } from "@/lib/site";
import { buildCollectionJsonLd } from "@/lib/structured-data";

const DESCRIPTION = "순서대로 읽도록 묶은 시리즈 글 목록입니다.";

export const metadata: Metadata = {
  title: "series",
  description: DESCRIPTION,
  alternates: pageAlternates("/series"),
  openGraph: pageOpenGraph({
    title: "series",
    description: DESCRIPTION,
    url: "/series",
  }),
};

// 시리즈 목록(디자인 38번): 마지막 글이 최신인 시리즈가 위. 사이드바 없이 읽기 폭.
const SeriesIndexPage = () => {
  const list = getSeriesList();
  const total = list.reduce((sum, series) => sum + series.count, 0);

  return (
    <div className="mx-auto max-w-(--w-read)">
      <JsonLd
        data={buildCollectionJsonLd({
          name: "series",
          path: "/series",
          description: DESCRIPTION,
          crumbs: [{ name: "series", path: "/series" }],
        })}
      />
      <PostPath slug="series" section={null} />
      <header className="pt-6 sm:pt-8">
        <h1 className="text-title font-bold leading-heading tracking-title text-fg">
          series
        </h1>
        <p className="mt-3 max-w-[40em] text-lead leading-relaxed text-mute">
          {list.length}개의 시리즈 · 글 {total}편. 순서대로 읽도록 묶은 글입니다.
        </p>
      </header>

      <ul className="series-index">
        {list.map((series) => (
          <li
            key={series.slug}
            className="group relative min-w-0 border-b border-line py-7 has-[a:focus-visible]:rounded-sm has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-accent"
          >
            <p className="flex flex-wrap gap-x-3 font-mono text-cap text-mute">
              <span className="text-fg">{series.slug}</span>
              <span>{series.count}편</span>
              <span>
                <DateRange first={series.firstDate} last={series.lastDate} />
              </span>
            </p>
            <h2 className="mt-2 break-keep text-xl font-semibold leading-snug tracking-tight text-fg transition-colors group-hover:text-accent sm:text-[1.375rem]">
              <Link
                href={`/series/${series.slug}`}
                className="post-link -my-2.5 block py-2.5 before:absolute before:inset-0 before:content-['']"
              >
                {series.title}
              </Link>
            </h2>
            {series.description && (
              <p className="mt-2 line-clamp-2 break-keep text-small leading-relaxed text-mute">
                {series.description}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default SeriesIndexPage;
