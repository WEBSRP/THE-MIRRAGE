import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem('mirrage-availability-notice-dismissed', 'true');
    localStorage.setItem('mirrage-design-preset', 'cyberpunk-neon');
    localStorage.setItem('mirrage-token', 'test-token');
  });
  await page.route('**/api/**', route => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith('/auth/me')) {
      return route.fulfill({ json: { id: 'theme-test', username: 'player', email: 'player@example.com', is_active: true } });
    }
    if (path.endsWith('/challenges/')) {
      return route.fulfill({ json: [100, 250, 300].map(points => ({
        id: String(points), slug: 'target-' + points, title: 'Target ' + points, points,
        description: 'A solved challenge', category: 'Web', hint: '', is_solved: true,
      })) });
    }
    return route.fulfill({ status: 503, json: {} });
  });
});

test('only dark and light are available and the selection persists across pages', async ({ page }) => {
  await page.goto('/');
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: /design studio|explore designs/i })).toHaveCount(0);
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await page.goto('/settings');
  const choices = page.getByRole('group', { name: 'Color theme' });
  await expect(choices.getByRole('button')).toHaveCount(2);
  await expect(choices.getByRole('button', { name: /light/i })).toHaveAttribute('aria-pressed', 'true');
  await choices.getByRole('button', { name: /dark/i }).click();
  await page.reload();
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect(choices.getByRole('button', { name: /dark/i })).toHaveAttribute('aria-pressed', 'true');
});

test('solved rows keep a single divider and readable text and badges in both themes', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/challenges');
  const rows = page.locator('.challenge-catalog-row');
  await expect(rows).toHaveCount(3);
  for (const theme of ['dark', 'light']) {
    if (theme === 'light') await page.getByRole('button', { name: 'Switch to light theme' }).click();
    await expect(page.locator('html')).toHaveCSS('color-scheme', theme);
    await expect(rows.first()).toHaveCSS('border-width', '0px 0px 1px');
    await expect(rows.first().locator('.challenge-catalog-name small')).toHaveText(/Web · Easy/i);
    const ratios = await rows.locator('.challenge-catalog-description, .ui-badge').evaluateAll(elements => {
      // Paint the translucent badge over the catalog surface before measuring contrast.
      const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
      function paint(color: string) {
        ctx.fillStyle = color;
        ctx.fillRect(0, 0, 1, 1);
        const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data, value => {
          const c = value / 255;
          return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      }
      return elements.map(element => {
        const style = getComputedStyle(element);
        paint(getComputedStyle(document.documentElement).backgroundColor);
        const bg = paint(style.backgroundColor);
        const fg = paint(style.color);
        return (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05);
      });
    });
    expect(ratios).toHaveLength(9);
    expect(Math.min(...ratios)).toBeGreaterThanOrEqual(4.5);
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(rows.first().locator('.challenge-catalog-description')).toBeHidden();
  await expect(rows.first().locator('.challenge-catalog-status')).toBeInViewport({ ratio: 1 });
});
