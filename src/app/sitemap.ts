import { getSeriesList, getSortedPostsData, getTagList } from "@/lib/posts";
import { ABOUT_LAST_MODIFIED, PRIVACY_EFFECTIVE_DATE, SITE_URL } from "@/lib/site";
import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getSortedPostsData().filter((post) => !post.draft);
  const modified = (post: (typeof posts)[number]) => post.date;
  const seriesList = getSeriesList();
  const tagList = getTagList();

  // 빌드 시각을 쓰지 않는다: 같은 콘텐츠면 같은 sitemap이 나온다.
  const latest = posts.reduce(
    (max, post) => (modified(post) > max ? modified(post) : max),
    ABOUT_LAST_MODIFIED,
  );

  return [
    {
      url: SITE_URL,
      lastModified: latest,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${SITE_URL}/about`,
      lastModified: ABOUT_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: PRIVACY_EFFECTIVE_DATE,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    // 모든 페이지를 색인한다(PRD-005 D2): 시리즈 목록과 시리즈 페이지. 수정일은 시리즈의 마지막 글 날짜
    ...(seriesList.length > 0
      ? [
          {
            url: `${SITE_URL}/series`,
            lastModified: seriesList[0].lastDate,
            changeFrequency: "monthly" as const,
            priority: 0.6,
          },
        ]
      : []),
    // 태그도 모두 색인한다(D2): 1편뿐인 태그 페이지도 sitemap에 넣는다. 수정일은 그 태그 최신 글 날짜
    ...(tagList.length > 0
      ? [
          {
            url: `${SITE_URL}/tags`,
            lastModified: latest,
            changeFrequency: "monthly" as const,
            priority: 0.6,
          },
        ]
      : []),
    ...tagList.map((tag) => ({
      url: `${SITE_URL}/tags/${tag.name}`,
      lastModified: posts.find((post) => post.tags.includes(tag.name))?.date ?? latest,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...seriesList.map((series) => ({
      url: `${SITE_URL}/series/${series.slug}`,
      lastModified: series.lastDate,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...posts.map((post) => ({
      url: `${SITE_URL}/posts/${post.id}`,
      lastModified: modified(post),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
