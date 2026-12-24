import { expect, test } from '@playwright/test';

test('simulator boots, renders WebGL, and enters driving mode', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto('/');
  await expect(page.locator('#loading-screen')).toHaveClass(/hidden/, { timeout: 30_000 });
  await expect(page.locator('#error-screen')).toHaveClass(/hidden/);

  const canvas = page.locator('#viewport canvas');
  await expect(canvas).toHaveCount(1);

  // Verify the live procedural vehicle audit, not just that WebGL created a canvas.
  const geometryAudit = await page.evaluate(() => (window as Window & {
    lc300GeometryAudit?: {
      wheelbase_m: number;
      frontTrack_m: number;
      rearTrack_m: number;
      visualTyreDiameter_m: number;
      includedMeshCount: number;
      cockpitLayout: {
        steeringWheelX_m: number;
        driverSeatCenterX_m: number;
        driverCameraX_m: number;
        acceleratorPedalX_m: number;
        brakePedalX_m: number;
        steeringWheelOnRight: boolean;
        defaultInteriorId: string;
      };
      measuredMeshEnvelope_m: { length: number; width: number; height: number };
    };
  }).lc300GeometryAudit);
  expect(geometryAudit).toBeDefined();
  console.log('[LC300_GEOMETRY_AUDIT]', JSON.stringify(geometryAudit));
  expect(geometryAudit!.wheelbase_m).toBeCloseTo(2.85, 3);
  expect(geometryAudit!.frontTrack_m).toBeCloseTo(1.667, 3);
  expect(geometryAudit!.rearTrack_m).toBeCloseTo(1.668, 3);
  expect(geometryAudit!.visualTyreDiameter_m).toBeGreaterThan(0.78);
  expect(geometryAudit!.visualTyreDiameter_m).toBeLessThan(0.82);
  expect(geometryAudit!.includedMeshCount).toBeGreaterThan(20);
  expect(geometryAudit!.cockpitLayout.steeringWheelOnRight).toBe(true);
  expect(geometryAudit!.cockpitLayout.steeringWheelX_m).toBeLessThan(0);
  expect(geometryAudit!.cockpitLayout.driverSeatCenterX_m).toBeLessThan(0);
  expect(geometryAudit!.cockpitLayout.driverCameraX_m).toBeLessThan(0);
  expect(geometryAudit!.cockpitLayout.acceleratorPedalX_m).toBeLessThan(0);
  expect(geometryAudit!.cockpitLayout.brakePedalX_m).toBeLessThan(0);
  expect(geometryAudit!.cockpitLayout.defaultInteriorId).toBe('dark-red');
  for (const dimension of Object.values(geometryAudit!.measuredMeshEnvelope_m)) {
    expect(Number.isFinite(dimension)).toBe(true);
    expect(dimension).toBeGreaterThan(0);
  }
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
