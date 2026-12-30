// 경로가 뒤늦게 채워지며 본문을 밀지 않게, 404.html을 읽는 중에 넣는다(디자인 52번). 글자로만 넣는다.
const SCRIPT = `(function(){var p=location.pathname;try{p=decodeURIComponent(p)}catch(e){}document.querySelectorAll("[data-requested-path]").forEach(function(el){el.textContent=p})})()`;

/** 경로를 넣을 자리들 바로 뒤에 둔다 */
export const RequestedPathScript = () => <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
