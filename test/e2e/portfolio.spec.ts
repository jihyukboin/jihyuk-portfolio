import { expect, test } from '@playwright/test';

const linkedinUrl = 'https://www.linkedin.com/in/jihyukboin';

test('홈의 메타데이터와 공개 정보 경로가 유지된다', async ({
  page,
  request
}) => {
  await page.goto('/');
  await expect(page).toHaveTitle('정지혁 포트폴리오');
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3007'
  ).replace(/\/+$/, '');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    siteUrl
  );
  await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
    'content',
    'profile'
  );
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    'content',
    siteUrl
  );

  const imageUrl = await page
    .locator('meta[property="og:image"]')
    .getAttribute('content');
  expect(imageUrl).toBeTruthy();
  expect(new URL(imageUrl!).pathname).toBe('/images/portfolio-opengraph.png');
  const image = await request.get(new URL(imageUrl!).pathname);
  expect(image.ok()).toBeTruthy();
  expect(image.headers()['content-type']).toContain('image/png');

  const robots = await request.get('/robots.txt');
  expect(await robots.text()).toContain(`${siteUrl}/sitemap.xml`);
  const sitemap = await request.get('/sitemap.xml');
  expect(await sitemap.text()).toContain(`<loc>${siteUrl}</loc>`);
  const llms = await request.get('/llms.txt');
  expect(llms.ok()).toBeTruthy();
  expect(llms.headers()['content-type']).toContain('text/plain');
  const llmsText = await llms.text();
  expect(llmsText).toContain(`LinkedIn: ${linkedinUrl}`);
  expect(llmsText).toContain(
    '가비아 · 클라우드 서비스기획 (2027.01.05 ~ 진행예정)'
  );
  expect(llmsText).toContain('SSAFY 16기');
  expect(llmsText).toContain('Mobile: React Native (Expo)');
  expect(llmsText).not.toMatch(/교육\s*중/);
  const count = (await page.locator('#introduction').innerText()).match(
    /누적 사용자 ([0-9,]+명)/
  )?.[1];
  expect(count).toBeTruthy();
  await expect(page.locator('#project-imgobot')).toContainText(`누적 ${count}`);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    new RegExp(`누적 사용자 ${count}`)
  );
  expect(
    await page.locator('script[type="application/ld+json"]').allTextContents()
  ).toEqual(expect.arrayContaining([expect.stringContaining(`누적 ${count}`)]));
  expect(llmsText).toContain(`임고봇 누적 사용자 ${count}`);
  expect(llmsText).toContain(`현재 누적 ${count}`);
  expect(llmsText).toContain('https://jihyuk.tech');
  expect(llmsText).not.toContain('localhost');
});

test('프로젝트별 사용 기술을 해당하는 분류만 순서대로 보여준다', async ({
  page
}) => {
  await page.goto('/');
  const projects = page.locator('#projects > article');
  await expect(projects.locator('dl')).toHaveCount(8);
  const imgobot = page.locator('#project-imgobot dl');
  await expect(imgobot.locator('dt')).toHaveText([
    'Front-End',
    'Back-End',
    'Database',
    'Cloud',
    'Mobile',
    'Others'
  ]);
  await expect(imgobot.locator('dd')).toHaveText([
    'Next.js · TypeScript',
    'Better Auth',
    'MySQL',
    'AWS (S3·CloudFront·SES)',
    'React Native (Expo)',
    'Upstage AI · OpenAI API · Playwright'
  ]);
  await expect(page.locator('#project-maybe-tomorrow dt')).toHaveText([
    'Back-End',
    'Database',
    'Mobile'
  ]);
});

test.describe('서버에서 제공하는 본문', () => {
  test.use({ javaScriptEnabled: false });

  test('JavaScript 없이 본문과 JSON-LD를 읽을 수 있다', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      '정지혁'
    );
    await expect(page.locator('#projects > article')).toHaveCount(8);
    const contacts = page.getByRole('region', { name: '프로필 및 연락처' });
    await expect(contacts).not.toContainText('SSAFY');
    await expect(contacts.getByRole('link')).toHaveText([
      'jihyukboin@gmail.com',
      'GitHub',
      'LinkedIn'
    ]);
    const education = page.getByRole('region', { name: '학력 및 교육' });
    await expect(education.getByRole('heading', { level: 3 })).toHaveText([
      '삼성 청년 SW·AI 아카데미',
      '가톨릭대학교',
      '안양고등학교'
    ]);
    await expect(education).toContainText('SSAFY 16기');
    await expect(education).not.toContainText(/교육\s*중/);
    const linkedin = contacts.getByRole('link', { name: 'LinkedIn' });
    await expect(linkedin).toBeVisible();
    await expect(linkedin).toHaveAttribute('href', linkedinUrl);
    await expect(linkedin).toHaveAttribute('target', '_blank');
    await expect(
      page.getByRole('heading', {
        name: '임고봇 (2024.08)',
        exact: true
      })
    ).toBeVisible();
    const schema = JSON.parse(
      await page.locator('script[type="application/ld+json"]').innerText()
    );
    expect(
      schema['@graph'].map((item: { '@type': string }) => item['@type'])
    ).toEqual(['ProfilePage', 'Person', 'ItemList']);
    expect(schema['@graph'][1].sameAs).toEqual(
      expect.arrayContaining(['https://github.com/jihyukboin', linkedinUrl])
    );
    expect(schema['@graph'][1].alumniOf.name).toBe('가톨릭대학교');
    expect(schema['@graph'][2].itemListElement).toHaveLength(8);
  });
});

for (const width of [320, 1440]) {
  test(`경력 메뉴에서 가비아 직무와 근무 기간을 확인할 수 있다 (${width}px)`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    expect(
      (await page.getByRole('heading', { level: 2 }).allTextContents()).slice(
        0,
        3
      )
    ).toEqual(['정지혁', '경력', '프로젝트']);
    if (width === 320) {
      await page.getByRole('button', { name: '모바일 메뉴 열기' }).click();
    }
    const link = page.getByRole('link', { name: '경력', exact: true });
    expect(
      (
        await page.getByRole('navigation').getByRole('link').allTextContents()
      ).slice(0, 3)
    ).toEqual(['소개', '경력', '프로젝트']);
    await link.click();
    await expect(page).toHaveURL(/#experience$/);
    const section = page.getByRole('region', { name: '경력' });
    await expect(section).toBeInViewport();
    await expect(
      section.getByRole('heading', { name: '가비아' })
    ).toBeVisible();
    await expect(section.getByText('클라우드 서비스기획')).toBeVisible();
    const period = section.getByText('2027.01.05 ~ 진행예정', { exact: true });
    await expect(period).toBeVisible();
    await expect(period.locator('time')).toHaveAttribute(
      'datetime',
      '2027-01-05'
    );
    if (width === 1440) {
      await expect(link).toHaveAttribute('aria-current', 'location');
    }
  });
}

test('섹션 메뉴가 현재 위치를 추적하고 프로젝트 추가 탐색 바는 없다', async ({
  page
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  const navigation = page.getByRole('navigation', {
    name: '포트폴리오 메뉴',
    exact: true
  });
  await navigation.getByRole('link', { name: '기술', exact: true }).click();
  await expect(
    navigation.getByRole('link', { name: '기술', exact: true })
  ).toHaveAttribute('aria-current', 'location');
  const educationLink = navigation.getByRole('link', { name: '학력·교육' });
  await educationLink.click();
  await expect(page).toHaveURL(/#education$/);
  await expect(educationLink).toHaveAttribute('aria-current', 'location');
  await navigation.getByRole('link', { name: '프로젝트', exact: true }).click();
  await expect(
    navigation.getByRole('link', { name: '프로젝트', exact: true })
  ).toHaveAttribute('aria-current', 'location');
  await expect(
    page.getByRole('navigation', {
      name: '프로젝트 바로가기',
      includeHidden: true
    })
  ).toHaveCount(0);
  await navigation.getByRole('link', { name: '어학', exact: true }).click();
  await expect(
    navigation.getByRole('link', { name: '어학', exact: true })
  ).toHaveAttribute('aria-current', 'location');
  expect(errors).toEqual([]);
});

test('고정 앵커와 이전 공유 앵커가 같은 프로젝트를 가리킨다', async ({
  page
}) => {
  await page.goto('/#project-7');
  await expect(page.locator('#project-7').locator('..')).toHaveAttribute(
    'id',
    'project-fintrendbeacon'
  );
  await expect
    .poll(async () => {
      const position = await page
        .locator('#project-fintrendbeacon')
        .boundingBox();
      return Boolean(position && position.y >= 49 && position.y < 180);
    })
    .toBe(true);
  const ids = await page
    .locator('#projects > article')
    .evaluateAll((articles) => articles.map((a) => a.id));
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids).toEqual([
    'project-imgobot',
    'project-fintrendbeacon',
    'project-send',
    'project-reviewinkorea',
    'project-maybe-tomorrow',
    'project-trendswhat',
    'project-rested',
    'project-super-docs'
  ]);
});

for (const width of [320, 390, 1440]) {
  test(`긴 프로젝트 제목과 스토리 버튼이 화면 너비 안에 유지된다 (${width}px)`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);

    const project = page.locator('#project-super-docs');
    await expect(project.getByRole('heading', { level: 3 })).toContainText(
      'Super Docs - Mac 통합 문서 편집기'
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      )
    ).toBe(false);
    const imgobot = page.locator('#project-imgobot');
    await expect(
      page.getByRole('heading', { name: '스토리', exact: true })
    ).toHaveCount(1);
    await expect(
      page
        .locator('#projects > article:not(#project-imgobot)')
        .getByRole('button', {
          name: /자세한 스토리 더보기/
        })
    ).toHaveCount(0);
    const button = imgobot.getByRole('button', {
      name: /자세한 스토리 더보기/
    });
    await button.click();
    await expect(
      imgobot.getByRole('heading', {
        name: '친구의 고민에서 발견한 문제',
        exact: true
      })
    ).toBeVisible();
    await expect(
      imgobot.getByRole('heading', {
        name: '유저의 피드백으로 완성한 두 번째 도약: AI 면접관',
        exact: true
      })
    ).toBeVisible();
    await expect(imgobot).not.toContainText('스토리입니다.');
    await expect(
      imgobot.getByRole('button', { name: '접기', exact: true })
    ).toHaveAttribute('aria-expanded', 'true');
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      )
    ).toBe(false);
    await imgobot.getByRole('button', { name: '접기', exact: true }).click();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  });
}

test.describe('모바일 메뉴', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('서버에서 전달한 링크 선택과 Escape로 닫힌다', async ({ page }) => {
    await page.goto('/');
    const openButton = page.getByRole('button', { name: '모바일 메뉴 열기' });
    await openButton.click();
    const menu = page.getByRole('dialog', { name: '모바일 메뉴', exact: true });
    await expect(menu).toBeVisible();
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
    await page.keyboard.press('Shift+Tab');
    await expect(
      menu.getByRole('link', { name: '어학', exact: true })
    ).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(
      menu.getByRole('link', { name: 'GitHub', exact: true })
    ).toBeFocused();
    await menu.getByRole('link', { name: '프로젝트', exact: true }).click();
    await expect(menu).not.toBeVisible();
    await expect(page).toHaveURL(/#projects$/);
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
    await openButton.click();
    await page.keyboard.press('Escape');
    await expect(menu).not.toBeVisible();
    await expect(openButton).toBeFocused();
    await openButton.click();
    await page.mouse.click(10, 800);
    await expect(menu).not.toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
  });

  test('데스크톱으로 전환할 때 메뉴와 스크롤 잠금이 해제된다', async ({
    page
  }) => {
    await page.goto('/');
    await page.getByRole('button', { name: '모바일 메뉴 열기' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.setViewportSize({ width: 1440, height: 1000 });
    await expect(page.getByRole('dialog')).not.toBeVisible();
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  });
});

test('포트폴리오 외 경로에 홈의 메타데이터와 탐색 UI가 상속되지 않는다', async ({
  page
}) => {
  const response = await page.goto('/missing-page');
  expect(response?.status()).toBe(404);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  await expect(page.locator('meta[property="og:type"]')).toHaveCount(0);
  await expect(page.locator('meta[property="og:image"]')).toHaveCount(0);
  await expect(page.locator('#site-header')).toHaveCount(0);
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(
    0
  );
});

test('모바일과 데스크톱에서 프로젝트 제목과 본문의 크기 차이를 유지한다', async ({
  page
}) => {
  await page.goto('/');
  const project = page.locator('#project-imgobot');
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    const [title, label, body] = await project.evaluate((article) =>
      ['h3', 'h4', ':scope > p'].map((selector) =>
        parseFloat(getComputedStyle(article.querySelector(selector)!).fontSize)
      )
    );
    expect(title).toBeGreaterThan(label);
    expect(label).toBeGreaterThan(body);
    expect(body).toBe(width < 768 ? 16 : 17);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth)
    ).toBeLessThanOrEqual(width);
  }
  await expect(page.locator('#introduction strong').first()).toHaveCSS(
    'font-weight',
    '700'
  );
});
