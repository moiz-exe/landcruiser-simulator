import { expect, test } from '@playwright/test';

test('simulator boots, renders WebGL, and enters driving mode', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto('/');
  await expect(page.locator('#loading-screen')).toHaveClass(/hidden/, { timeout: 30_000 });
  await expect(page.locator('#error-screen')).toHaveClass(/hidden/);

  const canvas = page.locator('#viewport canvas');
  await expect(canvas).toHaveCount(1);
  const canvasSize = await canvas.evaluate((element: HTMLCanvasElement) => ({
    width: element.width,
    height: element.height,
    hasWebGL: Boolean(
      element.getContext('webgl2') ||
      element.getContext('webgl') ||
      element.getContext('experimental-webgl')
    ),
  }));
  expect(canvasSize.width).toBeGreaterThan(0);
  expect(canvasSize.height).toBeGreaterThan(0);
  expect(canvasSize.hasWebGL).toBe(true);

  await page.getByRole('button', { name: /start game/i }).click();
  await expect(page.locator('body')).toHaveAttribute('data-state', 'playing');
  await page.waitForTimeout(750);
  expect(pageErrors).toEqual([]);
});
