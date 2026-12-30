import Link from "next/link";
import type { PostMetadata } from "@/lib/posts";

type EpisodePost = Pick<
  PostMetadata,
  "id" | "title" | "description" | "date" | "categories" | "draft"
>;

// 시리즈 페이지의 편 목록 한 행(디자인 38번). 번호는 장식(aria-hidden)이고 `N편.`은 제목 링크 안에 sr-only로 둔다.
// 링크는 제목 안에만 두고 ::before로 행 전체를 클릭 영역으로 넓힌다(PostListItem과 같은 구조).
export const EpisodeItem = ({ post, no }: { post: EpisodePost; no: number }) => (
  <li className="ep group has-[a:focus-visible]:rounded-sm has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-accent">
    <span className="ep__no" aria-hidden>
      {String(no).padStart(2, "0")}
    </span>
    <div className="min-w-0">
      <p className="flex flex-wrap gap-x-3 font-mono text-cap text-mute">
        <time dateTime={post.date}>{post.date}</time>
        <span className="text-fg">{post.categories.join(", ")}</span>
        {post.draft && <span className="text-warn">draft</span>}
      </p>
      <h3 className="mt-2 break-keep text-xl font-semibold leading-snug tracking-tight text-fg transition-colors group-hover:text-accent sm:text-[1.375rem]">
        <Link
          href={`/posts/${post.id}`}
          className="post-link -my-2.5 block py-2.5 before:absolute before:inset-0 before:content-['']"
        >
          <span className="sr-only">{no}편. </span>
          {post.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-2 break-keep text-small leading-relaxed text-mute">
        {post.description}
      </p>
    </div>
  </li>
);
