import "./privacy.css";
import type { Metadata } from "next";
import { PostPath } from "@/components/post/PostPath";
import { PRIVACY_EFFECTIVE_DATE, pageAlternates, pageOpenGraph } from "@/lib/site";

const DESCRIPTION =
  "comstering.github.io의 광고(Google AdSense), 방문 통계(GoatCounter), 댓글(Giscus)에서 쓰는 개인정보 처리 방식";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description: DESCRIPTION,
  alternates: pageAlternates("/privacy"),
  openGraph: pageOpenGraph({
    title: "개인정보처리방침 · Comstering",
    description: DESCRIPTION,
    url: "/privacy",
  }),
};

// 외부 링크는 새 창으로 열리고(rel), 스크린 리더에는 그 사실을 알린다
const External = ({ href, children }: { href: string; children: string }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {children}
    <span className="sr-only"> (새 창에서 열림)</span>
  </a>
);

// 문안은 PRD-006 9.2 최종본(2026-12-21, 작성자 결정 반영)이다. 1번 끝의 "유럽 경제 지역·영국·스위스 … Google 동의 메시지" 문장은
// 작성자가 AdSense 콘솔에서 유럽 규정 메시지를 게시한 뒤(W4, 2026-12-23 확인)에만 사실이다. 시행일 위치는 디자인 40번. 이 페이지에는 사이드바·목차·광고·댓글이 없다.
const PrivacyPage = () => (
  <div className="mx-auto max-w-(--w-read)">
    <PostPath slug="privacy" section={null} />
    <header className="pt-6 sm:pt-8">
      <h1 className="text-title font-bold leading-heading tracking-title text-fg">
        개인정보처리방침
      </h1>
      <p className="doc-meta">
        시행일{" "}
        <time dateTime={PRIVACY_EFFECTIVE_DATE}>{PRIVACY_EFFECTIVE_DATE}</time>
      </p>
    </header>

    <div className="doc prose prose-lg max-w-none prose--doc">
      <p>
        comstering.github.io(이하 &ldquo;사이트&rdquo;)는 개인이 운영하는 기술
        블로그입니다. 사이트는 회원 가입이나 별도의 개인정보 입력을 받지
        않습니다. 아래 외부 서비스를 쓰며, 각 서비스가 방문자의 브라우저와
        직접 통신합니다.
      </p>

      <h2 id="ads">1. 광고 (Google AdSense)</h2>
      <p>
        사이트는 글 상세 페이지 하단에 Google AdSense 광고를 게재할 수
        있습니다(홈, About 등 다른 페이지에는 광고가 없습니다). Google과 광고
        파트너는 쿠키 또는 광고 식별자를 사용해 방문자의 이 사이트와 다른
        사이트 방문 기록을 바탕으로 광고를 보여 줄 수 있습니다. 맞춤 광고는{" "}
        <External href="https://adssettings.google.com">Google 광고 설정</External>
        에서 끌 수 있으며, Google의 데이터 사용 방식은{" "}
        <External href="https://policies.google.com/technologies/partner-sites">
          Google 파트너 사이트 데이터 사용
        </External>
        에서 볼 수 있습니다. 유럽 경제 지역·영국·스위스 방문자에게는 Google
        동의 메시지가 표시됩니다.
      </p>

      <h2 id="stats">2. 방문 통계 (GoatCounter)</h2>
      <p>
        사이트는 GoatCounter로 어떤 페이지가 얼마나 읽히는지 집계합니다.
        GoatCounter의 집계 스크립트는 방문자의 브라우저에 쿠키, localStorage,
        캐시 등을 저장하지 않습니다. IP 주소, 전체 User-Agent, 추적 ID는
        저장하지 않으며, 지역은 IP로 추정해 집계합니다. 같은 방문자의 반복
        방문을 구분하기 위해 사이트 이름, IP, User-Agent 정보를 메모리에 최대
        8시간 동안만 보관하고 데이터베이스에는 저장하지 않습니다. 글 상세
        페이지에 보이는 조회수는 방문자의 브라우저가 GoatCounter에서 숫자를 받아
        와 표시합니다. 자세한 내용은{" "}
        <External href="https://www.goatcounter.com/help/privacy">
          GoatCounter 개인정보 안내
        </External>
        를 따릅니다.
      </p>

      <h2 id="comments">3. 댓글 (Giscus)</h2>
      <p>
        글 상세 페이지의 댓글은 GitHub Discussions 기반의 Giscus입니다. 이
        페이지를 열면 브라우저가 giscus.app과 GitHub와 통신하며, 댓글을 쓰려면
        GitHub에 로그인해야 합니다. 이때 정보 처리는 Giscus와 GitHub의 정책을
        따릅니다.
      </p>

      <h2 id="storage">4. 브라우저에 저장되는 값</h2>
      <p>
        GoatCounter와 별개로, 사이트 자체는 방문자가 고른 화면 테마(다크/라이트)를
        브라우저의{" "}
        <code>localStorage</code>에 저장합니다. 이 값은 서버로 보내지 않으며
        브라우저 설정에서 지울 수 있습니다. 사이트 검색은 방문자의 브라우저
        안에서만 동작하고 검색어를 서버로 보내지 않습니다.
      </p>

      <h2 id="hosting">5. 호스팅</h2>
      <p>
        사이트는 GitHub Pages에서 제공됩니다. 접속할 때 GitHub가 접속 기록을
        처리할 수 있으며, 이는 GitHub의 개인정보 처리방침을 따릅니다.
      </p>

      <h2 id="contact">6. 문의</h2>
      <p>
        개인정보 관련 문의는{" "}
        <External href="https://github.com/comstering">
          GitHub(github.com/comstering)
        </External>
        로 해 주세요.
      </p>
    </div>
  </div>
);

export default PrivacyPage;
