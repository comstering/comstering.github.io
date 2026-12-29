import { expect, test } from "@playwright/test";

// 디자인 46번 V2: 3열 이하 표는 긴 인라인 코드 옆의 열이 눌리지 않는다. 글 내용에 기대지 않게 표를 넣어 잰다.
test("3열 표의 칸은 640px 미만에서만 6em 이상이고 표 안에서 스크롤한다. 4열 표는 그대로다", async ({ page }) => {
  const mobile = (page.viewportSize()?.width ?? 0) < 640;
  const { posts } = (await (await page.request.get("/search-index.json")).json()) as { posts: { u: string }[] };
  await page.goto(posts[0].u);
  await page.locator(".prose").first().evaluate((prose) => {
    const code = "<code>kubeProxyReplacement=true,cni.chainingMode=generic-veth</code>";
    const table = (name: string, cells: string[]) =>
      `<div class="table-scroll" data-e2e="${name}"><table><tbody><tr>${cells
        .map((cell) => `<td>${cell}</td>`)
        .join("")}</tr></tbody></table></div>`;
    prose.insertAdjacentHTML(
      "afterbegin",
      table("three", ["kube-proxy 유지 (권장)", code, "특징을 적는 열"]) +
        table("four", ["kube-proxy 유지 (권장)", code, "특징", "비고"]),
    );
  });

  const minWidths = (name: string) =>
    page.locator(`[data-e2e="${name}"] td`).evaluateAll((tds) => tds.map((td) => getComputedStyle(td).minWidth));
  // 넓은 화면은 바뀌지 않는다
  if (!mobile) {
    for (const min of await minWidths("three")) expect(["auto", "0px"]).toContain(min);
    return;
  }

  const cells = await page.locator('[data-e2e="three"] td').evaluateAll((tds) =>
    tds.map((td) => ({ width: td.getBoundingClientRect().width, min: 6 * parseFloat(getComputedStyle(td).fontSize) })),
  );
  for (const { width, min } of cells) expect(width).toBeGreaterThanOrEqual(min - 0.5);
  for (const min of await minWidths("four")) {
    expect(["auto", "0px"]).toContain(min);
  }
  // 넓어진 표는 문서가 아니라 감싼 영역에서 넘친다
  expect(await page.locator('[data-e2e="three"]').evaluate((box) => box.scrollWidth > box.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
});
