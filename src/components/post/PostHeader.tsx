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
    <p className="flex flex-wrap gap-x-3 font-mono text-meta text-mute">
      <span>
        {post.categories.map((category, index) => (
          <span key={category}>
            {index > 0 && (
              <span aria-hidden className="text-mute">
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
    </p>
    <h1 className="mt-3 text-title leading-heading font-bold tracking-title text-fg">
      {post.title}
    </h1>
    {post.description && (
      <p className="mt-4 text-lead leading-relaxed text-mute">
        {post.description}
      </p>
    )}
    <p className="mt-6 flex flex-wrap gap-x-4 gap-y-1 border-b border-line pb-6 font-mono text-cap text-mute tabular-nums">
      <span>{post.readingTime} min read</span>
      <ViewCounter path={`/posts/${post.id}`} />
    </p>
  </header>
);
