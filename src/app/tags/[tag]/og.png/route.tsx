import { notFound } from "next/navigation";
import { getTagList, getTagPage } from "@/lib/posts";
import { renderOg } from "@/lib/og";

export const dynamic = "force-static";
export const dynamicParams = false;

export const generateStaticParams = () =>
  getTagList().map((tag) => ({ tag: tag.name }));

// 디자인 39번: 제목 `#kubernetes`, 위 오른쪽 `tags`, 아래 줄 `tag · 8 posts · eks · aws · karpenter`
export const GET = async (
  _request: Request,
  { params }: { params: Promise<{ tag: string }> },
) => {
  const { tag } = await params;
  const page = getTagPage(tag);
  if (!page) notFound();

  return renderOg({
    title: `#${tag}`,
    site: "tags",
    meta: [
      "tag",
      `${page.count} ${page.count === 1 ? "post" : "posts"}`,
      ...page.related.slice(0, 3).map((item) => item.name),
    ],
  });
};
