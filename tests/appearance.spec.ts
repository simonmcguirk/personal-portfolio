import { expect, test, type Page } from '@playwright/test';

type Appearance = 'light' | 'dark';

const palettes = {
  light: {
    background: '#FAFAFA',
    primary: '#171B22',
    secondary: '#4B5563',
    accent: '#946600',
    backgroundRGB: 'rgb(250, 250, 250)',
    primaryRGB: 'rgb(23, 27, 34)',
    secondaryRGB: 'rgb(75, 85, 99)',
    accentRGB: 'rgb(148, 102, 0)',
  },
  dark: {
    background: '#171B22',
    primary: '#F3F4F6',
    secondary: '#A9B1BB',
    accent: '#F4C542',
    backgroundRGB: 'rgb(23, 27, 34)',
    primaryRGB: 'rgb(243, 244, 246)',
    secondaryRGB: 'rgb(169, 177, 187)',
    accentRGB: 'rgb(244, 197, 66)',
  },
} as const;

const pages = [
  { name: 'Home', path: '/index.html', heading: 'Simon McGuirk', mainCount: 1, supportingCount: 2 },
  { name: 'Journal', path: '/journal.html', heading: 'Journal', mainCount: 12, supportingCount: 1 },
  { name: 'Projects', path: '/projects.html', heading: 'Projects', mainCount: 0, supportingCount: 1 },
  { name: 'About', path: '/about.html', heading: 'About', mainCount: 5, supportingCount: 0 },
] as const;

const [home, journal, projects, about] = pages;
const destinations = [journal, projects, about, home];
type SitePage = (typeof pages)[number];

async function selectAppearance(page: Page, appearance: Appearance) {
  // The visible label is the native radio's touch target.
  const name = appearance === 'light' ? 'Light' : 'Dark';
  await page.getByTitle(`${name} appearance`, { exact: true }).click();
  await expect(page.getByRole('radio', { name, exact: true })).toBeChecked();
}

async function navigate(page: Page, destination: SitePage) {
  await page.getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: destination.name, exact: true }).click();
  await expect(page).toHaveURL(destination.path);
}

async function expectAppearance(page: Page, appearance: Appearance, manual: boolean, destination: SitePage) {
  const palette = palettes[appearance];
  const root = page.locator('html');
  const heading = page.getByRole('heading', { level: 1 });
  const name = appearance === 'light' ? 'Light' : 'Dark';

  // Clear hover effects before checking the authored text colours.
  await page.mouse.move(0, 0);
  await expect(heading).toHaveText(destination.heading);
  await expect(page.getByRole('radio', { name, exact: true })).toBeChecked();
  await expect(page.getByRole('radio', { name: appearance === 'light' ? 'Dark' : 'Light', exact: true })).not.toBeChecked();

  if (manual) {
    await expect(root).toHaveAttribute('data-appearance', appearance);
    // Safari's Adaptive Dark Mode can recolour an explicitly light page unless
    // the site opts out. Check both browser-facing declarations on navigation.
    await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', `${appearance} only`);
    await expect(root).toHaveCSS('color-scheme', new RegExp(`^(?:${appearance} only|only ${appearance})$`));
  } else {
    expect(await root.getAttribute('data-appearance')).toBeNull();
    await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute('content', 'light dark');
    await expect(root).toHaveCSS('color-scheme', 'light dark');
  }

  await expect.poll(() => page.evaluate(() => ({
    session: sessionStorage.getItem('appearance'),
    local: localStorage.getItem('appearance'),
  }))).toEqual({ session: manual ? appearance : null, local: null });

  await expect(root).toHaveCSS('background-color', palette.backgroundRGB);
  await expect(page.locator('body')).toHaveCSS('background-color', palette.backgroundRGB);
  await expect(page.locator('body')).toHaveCSS('color', palette.primaryRGB);
  await expect(heading).toHaveCSS('color', palette.primaryRGB);
  await expect(page.locator('.lead')).toHaveCSS('color', palette.accentRGB);

  const mainParagraphs = page.locator('.home-intro p:not(.lead), .prose p');
  await expect(mainParagraphs).toHaveCount(destination.mainCount);
  for (const paragraph of await mainParagraphs.all()) {
    await expect(paragraph).toHaveCSS('color', palette.primaryRGB);
  }

  const supportingParagraphs = page.locator('.home-links p, p.content-list, .prose time');
  await expect(supportingParagraphs).toHaveCount(destination.supportingCount);
  for (const paragraph of await supportingParagraphs.all()) {
    await expect(paragraph).toHaveCSS('color', palette.secondaryRGB);
  }

  const navigation = page.getByRole('navigation', { name: 'Main navigation' });
  const inactiveLinks = navigation.locator('a:not([aria-current="page"])');
  const activeLink = navigation.getByRole('link', { name: destination.name, exact: true });
  await expect(activeLink).toHaveAttribute('aria-current', 'page');
  await expect(activeLink).toHaveCSS('color', palette.accentRGB);
  await expect(inactiveLinks).toHaveCount(3);
  for (const link of await inactiveLinks.all()) {
    await expect(link).toHaveCSS('color', palette.secondaryRGB);
  }
  await expect(page.locator('.footer-inner')).toHaveCSS('color', palette.secondaryRGB);

  await expect.poll(() => root.evaluate(element => {
    const style = getComputedStyle(element);
    return {
      background: style.getPropertyValue('--color-background').trim(),
      primary: style.getPropertyValue('--color-text-primary').trim(),
      secondary: style.getPropertyValue('--color-text-secondary').trim(),
      accent: style.getPropertyValue('--color-accent').trim(),
    };
  })).toEqual({
    background: palette.background,
    primary: palette.primary,
    secondary: palette.secondary,
    accent: palette.accent,
  });
}

test('follows the system on every page and updates live without saving an override', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(home.path);
  await expectAppearance(page, 'light', false, home);

  // Preferences from the previous persistent implementation must be ignored.
  await page.evaluate(() => localStorage.setItem('appearance', 'dark'));
  await page.reload();
  await expectAppearance(page, 'light', false, home);

  for (const appearance of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: appearance });
    await expectAppearance(page, appearance, false, home);
    for (const destination of destinations) {
      await navigate(page, destination);
      await expectAppearance(page, appearance, false, destination);
    }
    await page.reload();
    await expectAppearance(page, appearance, false, home);
  }

  await page.emulateMedia({ colorScheme: 'light' });
  await expectAppearance(page, 'light', false, home);
});

test('manual Dark and Light persist across every page, reload and system changes', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(home.path);

  // Choosing the already active system appearance must still create a manual choice.
  await selectAppearance(page, 'dark');
  await expectAppearance(page, 'dark', true, home);
  await page.emulateMedia({ colorScheme: 'light' });
  await expectAppearance(page, 'dark', true, home);

  for (const destination of destinations) {
    await navigate(page, destination);
    await expectAppearance(page, 'dark', true, destination);
  }
  await page.reload();
  await expectAppearance(page, 'dark', true, home);

  // Reproduce the sequence that exposed Safari's Light navigation defect.
  await page.emulateMedia({ colorScheme: 'dark' });
  await selectAppearance(page, 'light');
  await expectAppearance(page, 'light', true, home);
  for (const destination of destinations) {
    await navigate(page, destination);
    await expectAppearance(page, 'light', true, destination);
  }
  await page.reload();
  await expectAppearance(page, 'light', true, home);
});

test('Back and Forward use the latest manual appearance in the tab', async ({ page }) => {
  await page.goto(home.path);
  await selectAppearance(page, 'light');
  await navigate(page, journal);
  await selectAppearance(page, 'dark');
  await navigate(page, about);
  await selectAppearance(page, 'light');

  await page.goBack();
  await expectAppearance(page, 'light', true, journal);
  await page.goBack();
  await expectAppearance(page, 'light', true, home);
  await page.goForward();
  await expectAppearance(page, 'light', true, journal);
  await selectAppearance(page, 'dark');
  await page.goForward();
  await expectAppearance(page, 'dark', true, about);
});

test('independent tabs follow their system and retain separate manual choices', async ({ page, context }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(home.path);
  await selectAppearance(page, 'light');
  await expectAppearance(page, 'light', true, home);

  const otherTab = await context.newPage();
  await otherTab.emulateMedia({ colorScheme: 'dark' });
  await otherTab.goto(journal.path);
  await expectAppearance(otherTab, 'dark', false, journal);
  await selectAppearance(otherTab, 'dark');
  await expectAppearance(otherTab, 'dark', true, journal);
  await expectAppearance(page, 'light', true, home);
  await otherTab.close();

  const freshTab = await context.newPage();
  await freshTab.emulateMedia({ colorScheme: 'light' });
  await freshTab.goto(about.path);
  await expectAppearance(freshTab, 'light', false, about);
});
