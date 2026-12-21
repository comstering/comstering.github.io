import { loadProfile } from "@/lib/content/profile";
import { SITE_NAME, SITE_URL } from "@/lib/site";

// About의 Person JSON-LD. 원본은 content/profile.yaml이다.
// worksFor는 넣지 않는다(소개에 현재 회사를 두지 않는 방침, PRD-004 5.6).
export const buildAboutJsonLd = () => {
  const profile = loadProfile();
  const { github, linkedin } = profile.contacts;
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: profile.name,
      alternateName: profile.handle,
      jobTitle: profile.role,
      url: `${SITE_URL}/about`,
      sameAs: [github, linkedin],
      alumniOf: profile.education.map(({ school }) => ({
        "@type": "CollegeOrUniversity",
        name: school,
      })),
      hasCredential: profile.certifications.map(
        ({ name, issuer, verifyUrl }) => ({
          "@type": "EducationalOccupationalCredential",
          name,
          credentialCategory: "certification",
          recognizedBy: { "@type": "Organization", name: issuer },
          ...(verifyUrl ? { url: verifyUrl } : {}),
        }),
      ),
    },
  };
};

export const buildWebSiteJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
});

// 태그·시리즈 페이지(PRD-005 6장): CollectionPage + BreadcrumbList(홈 → 구간 → 현재). 상세는 글 목록을 ItemList로 단다.
// 시리즈 편 목록은 시리즈 순서(position 1~N), 태그는 최신순이다.
interface Crumb {
  name: string;
  path: string;
}

const buildBreadcrumb = (crumbs: Crumb[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map(({ name, path }, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name,
    item: `${SITE_URL}${path}`,
  })),
});

interface CollectionInput {
  name: string;
  path: string;
  description: string;
  crumbs: Crumb[];
  /** 이 페이지가 나열하는 글(ItemList). 목록 페이지는 생략 */
  posts?: { id: string; title: string }[];
}

export const buildCollectionJsonLd = ({
  name,
  path,
  description,
  crumbs,
  posts,
}: CollectionInput) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      name,
      url: `${SITE_URL}${path}`,
      description,
      isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
      ...(posts
        ? {
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: posts.length,
              itemListElement: posts.map((post, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: post.title,
                url: `${SITE_URL}/posts/${post.id}`,
              })),
            },
          }
        : {}),
    },
    buildBreadcrumb([{ name: SITE_NAME, path: "/" }, ...crumbs]),
  ],
});
