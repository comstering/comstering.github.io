import type { Page } from "@playwright/test";

// 홈의 칩·글 목록은 하이드레이션 때 정적 HTML에서 클라이언트 렌더한 새 요소로 교체된다(useSearchParams).
// 교체 전에 잡은 요소는 사라지고 포커스·상자·계산값도 없어지므로, 홈은 교체가 끝난 뒤에 만진다.
// React가 만든 요소에만 __reactProps가 붙는다(버려지는 정적 HTML에는 붙지 않는다).
export const gotoHome = async (page: Page, path = "/") => {
  await page.goto(path);
  await page.waitForFunction(() => {
    const chip = document.querySelector('[aria-label="카테고리 필터"] button');
    return !!chip && Object.keys(chip).some((key) => key.startsWith("__reactProps"));
  });
};
