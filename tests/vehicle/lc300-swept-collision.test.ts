import assert from "node:assert/strict";
import test from "node:test";
import { sweepLc300VehicleAabb } from "../../src/physics/lc300-swept-collision.js";

const obstacle = { minX: -0.5, maxX: 0.5, minZ: -0.5, maxZ: 0.5 };

test("sweep detects a high-speed pass that ends beyond a thin obstacle", () => {
  const hit = sweepLc300VehicleAabb({
    startX: -8, startZ: 0, endX: 8, endZ: 0, heading: 0, ...obstacle,
  });
  assert.equal(hit.hit, true);
  assert.ok(hit.timeFraction > 0 && hit.timeFraction < 1);
  assert.ok(hit.x < 0);
  assert.equal(hit.normalX, -1);
  assert.equal(hit.normalZ, 0);
});

test("sweep returns an outward normal for approach from the opposite side", () => {
  const hit = sweepLc300VehicleAabb({
    startX: 8, startZ: 0, endX: -8, endZ: 0, heading: 0, ...obstacle,
  });
  assert.equal(hit.hit, true);
  assert.ok(hit.x > 0);
  assert.equal(hit.normalX, 1);
  assert.equal(hit.normalZ, 0);
});

test("sweep rejects a path outside the combined oriented footprint", () => {
  const hit = sweepLc300VehicleAabb({
    startX: -8, startZ: 4, endX: 8, endZ: 4, heading: 0, ...obstacle,
  });
  assert.equal(hit.hit, false);
  assert.equal(hit.x, 8);
});

test("sweep supports rotated vehicle footprints", () => {
  const hit = sweepLc300VehicleAabb({
    startX: 0, startZ: -9, endX: 0, endZ: 9,
    heading: Math.PI / 4, ...obstacle,
  });
  assert.equal(hit.hit, true);
  assert.ok(hit.timeFraction > 0 && hit.timeFraction < 1);
  assert.ok(Math.hypot(hit.normalX, hit.normalZ) > 0);
});

test("invalid sweep bounds and non-finite inputs are rejected", () => {
  assert.throws(() => sweepLc300VehicleAabb({
    startX: 0, startZ: 0, endX: 1, endZ: 1, heading: 0,
    minX: 2, maxX: 1, minZ: -1, maxZ: 1,
  }), RangeError);
  assert.throws(() => sweepLc300VehicleAabb({
    startX: Number.NaN, startZ: 0, endX: 1, endZ: 1, heading: 0, ...obstacle,
  }), RangeError);
});
