import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 25, 12));
  await page.addInitScript(() => sessionStorage.setItem('mirrage-availability-notice-dismissed', 'true'));
  await page.route('**/api/**', route => route.fulfill({ status: 503, json: {} }));
});

test('holiday lights, snow and original signal are independently accessible', async ({ page }) => {
  await page.goto('/');
  const snow = page.locator('.christmas-snow');
  const tree = page.getByRole('button', { name: 'Christmas tree lights' });
  await expect(tree).toBeVisible();
  await expect(snow).toHaveCSS('pointer-events', 'none');
  await expect(snow.locator('i').first()).toHaveCSS('animation-play-state', 'running');
  await page.getByRole('button', { name: 'Pause tree and snow' }).click();
  await expect(snow.locator('i').first()).toHaveCSS('animation-play-state', 'paused');
  const pixels = () => tree.locator('canvas').evaluate(canvas => (canvas as HTMLCanvasElement).toDataURL());
  const before = await pixels();
  await tree.press('ArrowLeft');
  await expect.poll(pixels).not.toBe(before);
  await tree.press('Enter');
  await expect(tree).toHaveAttribute('aria-pressed', 'false');
  await page.getByRole('button', { name: 'Resume tree and snow' }).click();
  await page.getByRole('button', { name: 'Original signal' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Expand signal core' })).toBeVisible();
  await expect(snow).toHaveCount(0);
  await page.getByRole('button', { name: 'Christmas tree' }).click();
  await expect(tree).toBeVisible();
  await page.getByRole('link', { name: 'Enter the range' }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(snow).toHaveCount(0);
});

test('small screens and reduced motion retain a still tree', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 660 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/explore');
  await expect(page.getByRole('button', { name: 'Pause tree and snow' })).toBeDisabled();
  await expect(page.locator('.christmas-snow')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Christmas tree lights' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the classic landing returns on January 6', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2027, 0, 6, 12));
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Expand signal core' })).toBeVisible();
  await expect(page.locator('.christmas-display')).toHaveCount(0);
});
