import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

// 시리즈 기대값은 posts/의 frontmatter에서 계산한다(e2e.md: 지금 콘텐츠에 고정하지 않는다).
// 사이트 코드(getSeriesList)를 부르지 않고 따로 계산해, 정렬·draft 제외 규칙이 깨지면 잡히게 한다.
const published = fs
  .readdirSync(path.resolve("posts"))
  .filter((name) => name.endsWith(".md"))
  .map((name) => ({
    id: name.replace(/\.md$/, ""),
    data: matter(fs.readFileSync(path.resolve("posts", name), "utf8")).data,
  }))
  .filter(({ data }) => !data.draft && data.series);

/** 공개 글이 있는 시리즈. 마지막 글이 최신인 시리즈가 위(같으면 slug 순), ids는 seriesOrder 순 */
export const publishedSeries = [...new Set(published.map(({ data }) => String(data.series)))]
  .map((slug) => {
    const posts = published
      .filter(({ data }) => data.series === slug)
      .sort((a, b) => Number(a.data.seriesOrder) - Number(b.data.seriesOrder));
    const lastDate = posts.map(({ data }) => String(data.date)).sort().at(-1)!;
    return { slug, ids: posts.map(({ id }) => id), lastDate };
  })
  .sort((a, b) => b.lastDate.localeCompare(a.lastDate) || a.slug.localeCompare(b.slug));
