import { expect, test } from '@playwright/test';

for (const pathname of ['/', '/super-docs', '/maybe-tomorrow']) {
  test(`${pathname} 페이지는 시스템 폰트를 쓰고 웹폰트를 요청하지 않는다`, async ({
    page
  }) => {
    const fontRequests: string[] = [];
    page.on('request', (request) => {
      if (request.resourceType() === 'font') fontRequests.push(request.url());
    });

    await page.goto(pathname);
    await expect(page.locator('main')).toHaveCSS(
      'font-family',
      'system-ui, sans-serif'
    );
    await page.evaluate(() => document.fonts.ready);
    expect(fontRequests).toEqual([]);
  });
}

test('Markdown 코드는 답변이 생길 때 로드하고 로드 후 마지막 답변으로 스크롤한다', async ({
  page
}) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      'portfolio.chat.visitor',
      '3c34a901-cc43-4d72-af67-9ccf80f009c1'
    )
  );
  let answerReady = false;
  let delayedScripts = 0;
  let releaseScripts!: () => void;
  const scriptsReady = new Promise<void>((resolve) => {
    releaseScripts = resolve;
  });
  await page.route('**/_next/static/chunks/*.js', async (route) => {
    if (answerReady) {
      delayedScripts++;
      await scriptsReady;
    }
    await route.continue();
  });
  await page.route('**/api/chat', async (route) => {
    const now = new Date().toISOString();
    answerReady = route.request().method() === 'POST';
    await route.fulfill({
      json: {
        day: now.slice(0, 10),
        resetAt: new Date(Date.now() + 86_400_000).toISOString(),
        quotaReached: false,
        turns: answerReady
          ? [
              {
                id: 'lazy-markdown',
                question: '렌더링 확인',
                answer: `${'문단입니다.\n\n'.repeat(50)}**마지막 답변**`,
                status: 'completed',
                errorMessage: null,
                createdAt: now
              }
            ]
          : []
      }
    });
  });
  await page.goto('/');
  const textbox = page.getByRole('textbox', { name: '채팅 메시지' });
  await textbox.fill('렌더링 확인');
  await page.getByRole('button', { name: '메시지 전송' }).click();
  await expect.poll(() => delayedScripts).toBeGreaterThan(0);
  await expect(textbox).toBeVisible();
  releaseScripts();
  const panel = page.getByRole('region', { name: '채팅 대화', exact: true });
  await expect(panel.locator('strong')).toHaveText('마지막 답변');
  await expect
    .poll(() =>
      panel.evaluate((element) => {
        const body = Array.from(element.children).find(
          (child) => getComputedStyle(child).overflowY === 'auto'
        )!;
        return body.scrollHeight - body.clientHeight - body.scrollTop;
      })
    )
    .toBeLessThan(2);
});
