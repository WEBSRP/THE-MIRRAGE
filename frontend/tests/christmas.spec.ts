import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('mirrage-availability-notice-dismissed', 'true'));
  await page.route('**/api/**', route => route.fulfill({ status: 503, json: {} }));
});

test('holiday lights, snow and original signal are independently accessible', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 25, 12));
  await page.goto('/');
  const snow = page.locator('.christmas-snow');
  const tree = page.getByRole('img', { name: 'Christmas tree with a golden star' });
  await expect(tree).toBeVisible();
  await expect(snow).toHaveCSS('pointer-events', 'none');
  await expect(snow.locator('i').first()).toHaveCSS('animation-play-state', 'running');
  await page.getByRole('button', { name: 'Pause Christmas animation' }).click();
  await expect(snow.locator('i').first()).toHaveCSS('animation-play-state', 'paused');
  const pixels = () => tree.locator('canvas').evaluate(canvas => (canvas as HTMLCanvasElement).toDataURL());
  await expect(tree).toHaveCSS('pointer-events', 'none');
  const lights = page.getByRole('button', { name: 'Lights', exact: true });
  const before = await pixels();
  const box = (await tree.boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + 60);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 6 });
  await page.mouse.up();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  expect(await pixels()).toBe(before);
  await expect(lights).toHaveAttribute('aria-pressed', 'true');
  await lights.click();
  await expect(lights).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(pixels).not.toBe(before);
  const still = await pixels();
  await page.getByRole('button', { name: 'Resume Christmas animation' }).click();
  await expect.poll(pixels).not.toBe(still);
  await page.getByRole('button', { name: 'Original signal' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Expand signal core' })).toBeVisible();
  await expect(page.locator('.christmas-snow, .santa-sky')).toHaveCount(0);
  await page.getByRole('button', { name: 'Christmas tree' }).click();
  await expect(tree).toBeVisible();
  await page.getByRole('link', { name: 'Enter the range' }).click();
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.locator('.christmas-snow, .santa-sky')).toHaveCount(0);
});

test('Santa rides with two running reindeer and tosses gifts on both passes', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 25, 12));
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto('/');
  const sky = page.locator('.santa-sky');
  await expect(sky).toHaveCSS('pointer-events', 'none');
  await expect(sky.locator('.santa-deer')).toHaveCount(2);
  const route = sky.locator('.santa-route');
  await expect(route).toHaveCSS('animation-play-state', 'running');
  await page.getByRole('button', { name: 'Pause Christmas animation' }).click();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect.poll(() => sky.evaluate(el => el.getAnimations({ subtree: true })
    .every(animation => animation.playState === 'paused'))).toBe(true);
  const seek = (ms: number) => sky.evaluate((el, t) => {
    for (const animation of el.getAnimations({ subtree: true })) animation.currentTime = t;
  }, ms);
  await seek(1000);
  await expect(route).toBeInViewport();
  await expect(sky.locator('.santa-gift').first()).toHaveCSS('opacity', '1');
  const top = (await route.boundingBox())!;
  await seek(1500);
  expect((await route.boundingBox())!.x).toBeGreaterThan(top.x);
  await seek(13000);
  await expect(sky.locator('.santa-gift').nth(1)).toHaveCSS('opacity', '1');
  const bottom = (await route.boundingBox())!;
  expect(bottom.y).toBeGreaterThan(top.y + 350);
  await seek(13500);
  expect((await route.boundingBox())!.x).toBeLessThan(bottom.x);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  await page.getByRole('button', { name: 'Resume Christmas animation' }).click();
  await expect(route).toHaveCSS('animation-play-state', 'running');
});

test('small screens and reduced motion retain a still tree', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 25, 12));
  await page.setViewportSize({ width: 320, height: 660 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/explore');
  await expect(page.getByRole('button', { name: 'Pause Christmas animation' })).toBeDisabled();
  await expect(page.locator('.christmas-snow, .santa-sky')).toHaveCount(0);
  await expect(page.getByRole('img', { name: 'Christmas tree with a golden star' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the star halo fades completely before the canvas edge', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 25, 12));
  await page.goto('/');
  for (const width of [1600, 375]) {
    await page.setViewportSize({ width, height: 950 });
    const canvas = page.locator('.christmas-tree canvas');
    await canvas.scrollIntoViewIfNeeded();
    await expect.poll(() => canvas.evaluate((element: HTMLCanvasElement) => {
      const { width, height } = element;
      const ctx = element.getContext('2d')!;
      const alpha = (y: number) => ctx.getImageData(Math.floor(width / 2), y, 1, 1).data[3];
      return width === Math.round(element.clientWidth) && alpha(0) === 0 && alpha(Math.floor(height * .15)) > 0;
    })).toBe(true);
  }
});

test('the tree and snow retire at midnight IST after January 1 even in an open tab', async ({ page }) => {
  await page.clock.install({ time: new Date('2027-01-01T23:59:30+05:30') });
  await page.goto('/');
  await expect(page.locator('.christmas-tree')).toBeVisible();
  await page.clock.fastForward(30_000);
  await expect(page.getByRole('button', { name: 'Expand signal core' })).toBeVisible();
  await expect(page.locator('.christmas-display, .christmas-snow, .santa-sky')).toHaveCount(0);
});

test('the holiday scene stays retired next December', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2027, 11, 25, 12));
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Expand signal core' })).toBeVisible();
  await expect(page.locator('.christmas-display')).toHaveCount(0);
});
