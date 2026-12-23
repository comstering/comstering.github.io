import type { Metadata } from "next";

import { loadProfile, loadSite } from "@/lib/content/profile";
import { SITE_URL } from "@/lib/site-url";

// 서버 전용(content/*.yaml을 읽음). 클라이언트 컴포넌트는 SITE_URL만 site-url.ts에서 가져온다.
export { SITE_URL };
export const SITE_NAME = loadSite().title;
export const SITE_DESCRIPTION =
  "실행해 본 것만 기록합니다. DevOps · Cloud Native 개발 블로그. Kubernetes, AWS, Terraform과 오픈소스 기여를 직접 실행하며 정리합니다.";

const profile = loadProfile();
export const AUTHOR = {
  name: profile.name,
  jobTitle: profile.role,
  github: profile.contacts.github,
  linkedin: profile.contacts.linkedin,
  email: profile.contacts.email,
} as const;

// About 데이터(content/profile.yaml, experience.yaml)를 수정하면 이 날짜도 함께 갱신한다. (sitemap lastModified)
export const ABOUT_LAST_MODIFIED = "2026-11-08";

// 개인정보처리방침 시행일(광고 노출·유럽 동의 문장을 넣는 배포일). 문안을 바꾸면 이 날짜를 함께 갱신한다(페이지 표시, sitemap lastModified)
export const PRIVACY_EFFECTIVE_DATE = "2026-12-23";

export const DEFAULT_OG_IMAGE = "/og.png";

export const RSS_PATH = "/rss.xml";

// Next.js는 page의 metadata 필드를 layout 값과 병합하지 않고 통째로 교체한다.
// 그래서 alternates와 openGraph는 페이지마다 이 헬퍼로 만든다.
export const pageAlternates = (path: string): Metadata["alternates"] => ({
  canonical: path,
  types: { "application/rss+xml": RSS_PATH },
});

export const pageOpenGraph = (
  overrides: NonNullable<Metadata["openGraph"]>,
): NonNullable<Metadata["openGraph"]> => ({
  siteName: SITE_NAME,
  locale: "ko_KR",
  type: "website",
  images: [{ url: DEFAULT_OG_IMAGE }],
  ...overrides,
});

// 'YYYY-MM-DD'를 한국 시간 자정으로 해석한 Date (RSS pubDate, sitemap lastModified용)
export const toDate = (date: string): Date => new Date(`${date}T00:00:00+09:00`);
