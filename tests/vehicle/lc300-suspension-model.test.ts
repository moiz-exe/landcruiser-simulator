import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateAntiRollForces,
  calculateCornerSuspensionForce,
  LC300_SUSPENSION_TUNING_STATUS,
} from "../../src/physics/lc300-suspension-model.js";

const base = {
  compressionM: 0,
  compressionVelocityMps: 0,
  springRateNPerM: 40000,
  dampingNsPerM: 4500,
  bumpStopStartM: 0.12,
  bumpStopRateNPerM: 180000,
  maxCompressionM: 0.18,
  maxDroopM: 0.14,
};

test("suspension calculator is neutral at static zero deflection", () => {
  const result = calculateCornerSuspensionForce(base);
  assert.equal(result.totalForceN, 0);
  assert.equal(result.springForceN, 0);
  assert.equal(result.damperForceN, 0);
});

test("spring force opposes compression and droop", () => {
  const compressed = calculateCornerSuspensionForce({ ...base, compressionM: 0.05 });
  const drooped = calculateCornerSuspensionForce({ ...base, compressionM: -0.05 });
  assert.equal(compressed.springForceN, -2000);
  assert.equal(drooped.springForceN, 2000);
});

test("damper force opposes both compression and rebound velocity", () => {
  const compression = calculateCornerSuspensionForce({ ...base, compressionVelocityMps: 0.2 });
  const rebound = calculateCornerSuspensionForce({ ...base, compressionVelocityMps: -0.2 });
  assert.equal(compression.damperForceN, -900);
  assert.equal(rebound.damperForceN, 900);
});

test("progressive bump stop activates only after its engagement point", () => {
  const before = calculateCornerSuspensionForce({ ...base, compressionM: 0.1 });
  const after = calculateCornerSuspensionForce({ ...base, compressionM: 0.15 });
  assert.equal(before.bumpStopForceN, 0);
  assert.ok(after.bumpStopForceN < 0);
});

test("travel limits are reported and compression is bounded", () => {
  const bump = calculateCornerSuspensionForce({ ...base, compressionM: 0.3 });
  const droop = calculateCornerSuspensionForce({ ...base, compressionM: -0.3 });
  assert.equal(bump.atCompressionLimit, true);
  assert.equal(bump.limitedCompressionM, 0.18);
  assert.equal(droop.atDroopLimit, true);
  assert.equal(droop.limitedCompressionM, -0.14);
});

test("anti-roll forces are equal, opposite and resist asymmetric compression", () => {
  const result = calculateAntiRollForces(0.08, 0.02, 12000);
  assert.equal(result.leftForceN, -720);
  assert.equal(result.rightForceN, 720);
  assert.equal(result.netForceN, 0);
});

test("invalid suspension parameters fail fast", () => {
  assert.throws(() => calculateCornerSuspensionForce({ ...base, springRateNPerM: -1 }), RangeError);
  assert.throws(() => calculateCornerSuspensionForce({ ...base, bumpStopStartM: 0.2 }), RangeError);
  assert.throws(() => calculateAntiRollForces(0, 0, -1), RangeError);
});

test("suspension values are explicitly marked as provisional estimates", () => {
  assert.equal(LC300_SUSPENSION_TUNING_STATUS.status, "provisional-estimated");
});
