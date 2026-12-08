import { getSortedPostsData, getTagList } from "@/lib/posts";
import { renderOg } from "@/lib/og";

export const dynamic = "force-static";

// 디자인 39번: `/tags`는 제목 `tags`, 아래 줄 `N tags · M posts`
export const GET = () => {
  const tags = getTagList().length;
  const posts = getSortedPostsData().filter((post) => !post.draft).length;
  return renderOg({
    title: "tags",
    site: "comstering.github.io",
    meta: [`${tags} tags`, `${posts} posts`],
  });
};
