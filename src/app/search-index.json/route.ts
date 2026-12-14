import { loadTagRegistry } from "@/lib/content/registry";
import { getPostData, getSortedPostsData, getTagList } from "@/lib/posts";
import {
  hasHangulSyllable,
  normalize,
  toChoseong,
  type SearchEntry,
  type SearchIndex,
  type SearchTag,
} from "@/lib/search";

export const dynamic = "force-static";

// 헤더 검색 팔레트가 처음 열릴 때만 내려받는다.
// posts: 글(draft 제외)의 제목·제목 초성·설명·태그·카테고리·소제목(h2·h3). tags: 공개 글이 1편 이상인 정규 태그와 별칭.
export async function GET() {
  const published = getSortedPostsData().filter((post) => !post.draft);
  // 소제목(h2·h3)은 본문을 처리해야 알 수 있다(글 상세 페이지와 같은 결과, getPostData는 캐시됨)
  const loaded = await Promise.all(published.map((post) => getPostData(post.id)));
  const posts: SearchEntry[] = loaded.map((post) => ({
    t: post.title,
    ...(hasHangulSyllable(post.title) && { tc: toChoseong(post.title) }),
    desc: post.description,
    d: post.date,
    c: post.categories,
    tags: post.tags,
    h: post.headings.map((heading) => heading.text),
    u: `/posts/${post.id}`,
  }));

  const { aliasesByTag } = loadTagRegistry();
  const tags: SearchTag[] = getTagList().map(({ name, count }) => ({
    n: name,
    c: count,
    // 이름과 같은 별칭(`custom networking`)은 정규화한 이름 검색이 이미 맞춘다
    a: (aliasesByTag.get(name) ?? []).filter(
      (alias) => normalize(alias) !== normalize(name),
    ),
  }));

  const index: SearchIndex = { posts, tags };
  return Response.json(index);
}
