import "./tags.css";
import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PostPath } from "@/components/post/PostPath";
import { getSortedPostsData, getTagGroups, getTagList } from "@/lib/posts";
import { SITE_URL, pageAlternates, pageOpenGraph } from "@/lib/site";
import { buildCollectionJsonLd } from "@/lib/structured-data";

export const generateMetadata = (): Metadata => {
  const description = `주제별로 글 찾기. 태그 ${getTagList().length}개`;
  return {
    title: "tags",
    description,
    alternates: pageAlternates("/tags"),
    openGraph: pageOpenGraph({
      title: "tags",
      description,
      url: "/tags",
      images: [{ url: `${SITE_URL}/tags/og.png`, width: 1200, height: 630 }],
    }),
  };
};

// 태그 목록(PRD-005 5.1, 디자인 39번): 글 수 묶음(많은 순), 묶음 안은 이름순.
// 1편 태그도 다른 태그와 같게 보이고 색인된다(D2).
const TagsPage = () => {
  const groups = getTagGroups();
  const tagTotal = getTagList().length;
  const postTotal = getSortedPostsData().filter((post) => !post.draft).length;

  return (
    <div className="mx-auto max-w-(--w-read)">
      <JsonLd
        data={buildCollectionJsonLd({
          name: "tags",
          path: "/tags",
          description: `주제별로 글 찾기. 태그 ${tagTotal}개`,
          crumbs: [{ name: "tags", path: "/tags" }],
        })}
      />
      <PostPath slug="tags" section={null} />
      <header className="pt-6 sm:pt-8">
        <h1 className="text-title font-bold leading-heading tracking-title text-fg">
          tags
        </h1>
        <p className="mt-3 max-w-[40em] text-lead leading-relaxed text-mute">
          글 {postTotal}편 · 태그 {tagTotal}개. 글이 많은 태그부터 보여 줍니다.
        </p>
      </header>

      <div className="tag-groups">
        {groups.map((group) => (
          <section
            key={group.count}
            className="tag-group"
            aria-labelledby={`tags-${group.count}`}
          >
            <h2 className="tag-group__head" id={`tags-${group.count}`}>
              <span>{group.count}편</span>
              <span className="tag-group__n">
                {group.tags.length} {group.tags.length === 1 ? "tag" : "tags"}
              </span>
            </h2>
            <ul className="tag-links">
              {group.tags.map((tag) => (
                <li key={tag.name}>
                  <Link href={`/tags/${tag.name}`}>#{tag.name}</Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
};

export default TagsPage;
