import Link from "next/link";
import type { PostMetadata } from "@/lib/posts";
import { ViewCounter } from "@/components/ViewCounter";

interface PostHeaderProps {
  post: Pick<
    PostMetadata,
    | "id"
    | "title"
    | "description"
    | "date"
    | "categories"
    | "readingTime"
    | "draft"
  >;
}

export const PostHeader = ({ post }: PostHeaderProps) => (
  <header className="pt-4 sm:pt-6">
    <h1 className="mt-2 text-title leading-heading font-bold tracking-title text-fg">
      {post.title}
    </h1>
    {post.description && (
      <p className="mt-4 text-lead leading-relaxed text-mute">
        {post.description}
      </p>
    )}
    {/* 분류·날짜는 제목 아래 한 줄에 둔다(디자인 49번 X1). 글 목록은 그대로 meta → title */}
    <p className="mt-6 flex flex-wrap gap-x-4 gap-y-1 border-b border-line pb-6 font-mono text-cap text-mute tabular-nums">
      <span>
        {post.categories.map((category, index) => (
          <span key={category}>
            {/* mr-1: 두 링크의 누르는 영역(44px)이 겹치지 않게 벌린다 */}
            {index > 0 && (
              <span aria-hidden className="mr-1 text-mute">
                ,{" "}
              </span>
            )}
            <Link
              href={`/?category=${category}`}
              // 터치 영역 44px(QA-13). 보이는 크기는 그대로고 가운데에서 ::after만 넓힌다
              className="relative text-accent after:absolute after:top-1/2 after:left-1/2 after:h-11 after:w-full after:min-w-11 after:-translate-x-1/2 after:-translate-y-1/2 after:content-[''] hover:underline"
            >
              {category}
            </Link>
          </span>
        ))}
      </span>
      <time dateTime={post.date}>{post.date}</time>
      {post.draft && <span className="text-warn">draft</span>}
      <span>{post.readingTime} min read</span>
      <ViewCounter path={`/posts/${post.id}`} />
    </p>
  </header>
);
