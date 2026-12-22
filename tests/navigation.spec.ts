import { expect, test, type Locator, type Page } from '@playwright/test';

const pages = [
  { name: 'Home', path: '/index.html', heading: 'Simon McGuirk', title: 'Simon McGuirk | Native iOS Development' },
  { name: 'Journal', path: '/journal.html', heading: 'Journal', title: 'Journal | Simon McGuirk' },
  { name: 'Projects', path: '/projects.html', heading: 'Projects', title: 'Projects | Simon McGuirk' },
  { name: 'About', path: '/about.html', heading: 'About', title: 'About | Simon McGuirk' },
] as const;

async function expectPage(page: Page, destination: (typeof pages)[number]) {
  await expect(page).toHaveURL(destination.path);
  await expect(page).toHaveTitle(destination.title);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(destination.heading);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /\S/);

  const navigation = page.getByRole('navigation', { name: 'Main navigation' });
  await expect(navigation.getByRole('link')).toHaveText(pages.map(item => item.name));
  await expect(navigation.locator('[aria-current="page"]')).toHaveCount(1);
  await expect(navigation.getByRole('link', { name: destination.name, exact: true })).toHaveAttribute('aria-current', 'page');
}

test('all four pages navigate correctly with a title, heading and current-page indicator', async ({ page }) => {
  await page.goto(pages[0].path);
  for (const destination of pages) {
    await page.getByRole('navigation', { name: 'Main navigation' })
      .getByRole('link', { name: destination.name, exact: true }).click();
    await expectPage(page, destination);
  }

  await page.getByRole('link', { name: 'Simon McGuirk', exact: true }).click();
  await expectPage(page, pages[0]);
  await page.getByRole('main').getByRole('link', { name: 'Projects', exact: true }).click();
  await expectPage(page, pages[2]);
  await page.getByRole('link', { name: 'Simon McGuirk', exact: true }).click();
  await page.getByRole('main').getByRole('link', { name: 'Journal', exact: true }).click();
  await expectPage(page, pages[1]);
});

async function headerBounds(page: Page) {
  const wordmark = page.getByRole('link', { name: 'Simon McGuirk', exact: true });
  const navigation = page.getByRole('navigation', { name: 'Main navigation' });
  const appearance = page.getByRole('group', { name: 'Appearance' });
  const wordmarkBox = await wordmark.boundingBox();
  const navigationBox = await navigation.boundingBox();
  const appearanceBox = await appearance.boundingBox();

  if (!wordmarkBox || !navigationBox || !appearanceBox) {
    throw new Error('The wordmark, navigation and appearance control must be visible');
  }
  return { wordmark: wordmarkBox, navigation: navigationBox, appearance: appearanceBox };
}

type HeaderBounds = Awaited<ReturnType<typeof headerBounds>>;

function focusOutline(label: Locator) {
  return label.evaluate(element => {
    const style = getComputedStyle(element);
    return {
      style: style.outlineStyle,
      width: style.outlineWidth,
      color: style.outlineColor,
      offset: style.outlineOffset,
    };
  });
}

for (const appearance of ['light', 'dark'] as const) {
  for (const width of [280, 320, 390, 768, 1440]) {
    test(`${appearance} at ${width}px keeps the header aligned and usable`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.emulateMedia({ colorScheme: appearance });
      await page.goto(pages[0].path);

      let reference: HeaderBounds | undefined;
      for (const destination of pages) {
        await page.getByRole('navigation', { name: 'Main navigation' })
          .getByRole('link', { name: destination.name, exact: true }).click();
        await expectPage(page, destination);
        await expect(page.getByRole('group', { name: 'Appearance' })).toBeVisible();

        const bounds = await headerBounds(page);
        const viewport = await page.evaluate(() => ({
          client: document.documentElement.clientWidth,
          scroll: document.documentElement.scrollWidth,
          desktop: matchMedia('(min-width: 56rem)').matches,
        }));
        expect(viewport.scroll).toBeLessThanOrEqual(viewport.client);

        for (const box of Object.values(bounds)) {
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.x + box.width).toBeLessThanOrEqual(viewport.client + 0.5);
        }

        if (reference) {
          for (const key of ['wordmark', 'navigation', 'appearance'] as const) {
            for (const property of ['x', 'y', 'width', 'height'] as const) {
              expect(bounds[key][property]).toBeCloseTo(reference[key][property], 0);
            }
          }
        } else {
          reference = bounds;
        }

        const { wordmark, navigation, appearance: selector } = bounds;
        const wordmarkMiddle = wordmark.y + wordmark.height / 2;
        const selectorMiddle = selector.y + selector.height / 2;
        expect(wordmarkMiddle).toBeCloseTo(selectorMiddle, 0);

        if (viewport.desktop) {
          expect(navigation.y + navigation.height / 2).toBeCloseTo(wordmarkMiddle, 0);
          expect(wordmark.x + wordmark.width).toBeLessThanOrEqual(navigation.x);
          expect(navigation.x + navigation.width).toBeLessThanOrEqual(selector.x);
        } else {
          expect(wordmark.x + wordmark.width).toBeLessThanOrEqual(selector.x);
          expect(navigation.y).toBeGreaterThanOrEqual(Math.max(wordmark.y + wordmark.height, selector.y + selector.height));
          expect(navigation.x).toBeCloseTo(wordmark.x, 0);

          const targets = [
            page.getByRole('link', { name: 'Simon McGuirk', exact: true }),
            ...await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link').all(),
            page.getByTitle('Light appearance', { exact: true }),
            page.getByTitle('Dark appearance', { exact: true }),
          ];
          for (const target of targets) {
            await expect(target).toBeVisible();
            const size = await target.boundingBox();
            expect(size?.width).toBeGreaterThanOrEqual(44);
            expect(size?.height).toBeGreaterThanOrEqual(44);
          }
        }
      }
    });
  }
}

test('keyboard users can skip navigation, activate links and select an appearance', async ({ page, browserName }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(pages[0].path);

  const skipLink = page.getByRole('link', { name: 'Skip to content' });
  // WebKit on macOS uses Option+Tab for link traversal by default.
  const tabToLinks = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
  const reverseTabToLinks = tabToLinks === 'Alt+Tab' ? 'Alt+Shift+Tab' : 'Shift+Tab';
  await page.keyboard.press(tabToLinks);
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toHaveCSS('outline-style', 'solid');
  expect((await skipLink.boundingBox())?.y).toBeGreaterThanOrEqual(0);
  await page.keyboard.press(tabToLinks);
  await expect(page.getByRole('link', { name: 'Simon McGuirk', exact: true })).toBeFocused();
  await page.keyboard.press(reverseTabToLinks);
  await expect(skipLink).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/index.html#main-content');
  await expect(page.getByRole('main')).toBeFocused();

  const journalLink = page.getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Journal', exact: true });
  await journalLink.focus();
  await expect(journalLink).toBeFocused();
  await expect(journalLink).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await expectPage(page, pages[1]);

  const light = page.getByRole('radio', { name: 'Light', exact: true });
  const dark = page.getByRole('radio', { name: 'Dark', exact: true });
  const lightLabel = page.getByTitle('Light appearance', { exact: true });
  const darkLabel = page.getByTitle('Dark appearance', { exact: true });
  const aboutLink = page.getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'About', exact: true });
  await aboutLink.focus();
  await page.keyboard.press(tabToLinks);
  await expect(light).toBeFocused();
  await expect(lightLabel).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Space');
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('appearance'))).toBe('light');
  await page.keyboard.press('ArrowRight');
  expect(await focusOutline(darkLabel)).toEqual({
    style: 'solid', width: '2px', color: 'rgb(244, 197, 66)', offset: '2px',
  });
  await expect(dark).toBeFocused();
  await expect(dark).toBeChecked();
  await expect(lightLabel).toHaveCSS('outline-style', 'none');
  await expect(page.locator('html')).toHaveAttribute('data-appearance', 'dark');
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('appearance'))).toBe('dark');

  await page.keyboard.press('ArrowLeft');
  expect(await focusOutline(lightLabel)).toEqual({
    style: 'solid', width: '2px', color: 'rgb(148, 102, 0)', offset: '2px',
  });
  await expect(light).toBeChecked();
  await expect(light).toBeFocused();
  await expect(darkLabel).toHaveCSS('outline-style', 'none');
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('appearance'))).toBe('light');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, colorScheme: 'dark' });

  test('content, navigation and system appearance remain usable', async ({ page }) => {
    await page.goto(pages[0].path);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Simon McGuirk');
    await expect(page.locator('.appearance-control')).toBeHidden();
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(23, 27, 34)');
    await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'About', exact: true }).click();
    await expectPage(page, pages[3]);
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(23, 27, 34)');
  });
});
