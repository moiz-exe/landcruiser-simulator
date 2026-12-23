import assert from "node:assert/strict";
import test from "node:test";
import { calculateFourCornerSuspensionForces } from "../../src/physics/lc300-four-corner-suspension.js";

const closeTo = (actual: number, expected: number, tolerance = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${actual} to be within ${tolerance} of ${expected}`);

const corner = (compressionM = 0) => ({
  compressionM,
  compressionVelocityMps: 0,
  springRateNPerM: 40000,
  dampingNsPerM: 4500,
  bumpStopStartM: 0.12,
  bumpStopRateNPerM: 180000,
  maxCompressionM: 0.18,
  maxDroopM: 0.14,
});

const symmetric = {
  frontLeft: corner(),
  frontRight: corner(),
  rearLeft: corner(),
  rearRight: corner(),
};

test("four-corner solver is neutral when all corners are at static zero", () => {
  const result = calculateFourCornerSuspensionForces(symmetric);
  assert.equal(result.frontAxleForceN, 0);
  assert.equal(result.rearAxleForceN, 0);
  assert.equal(result.totalVerticalForceN, 0);
  assert.equal(result.frontAntiRollNetForceN, 0);
  assert.equal(result.rearAntiRollNetForceN, 0);
});

test("front and rear axle forces aggregate their two corner spring forces", () => {
  const result = calculateFourCornerSuspensionForces({
    ...symmetric,
    frontLeft: corner(0.05),
    frontRight: corner(0.05),
    rearLeft: corner(0.025),
    rearRight: corner(0.025),
  });
  closeTo(result.frontAxleForceN, -4000);
  closeTo(result.rearAxleForceN, -2000);
  closeTo(result.totalVerticalForceN, -6000);
});

test("front anti-roll bar redistributes force without changing axle sum", () => {
  const noBar = calculateFourCornerSuspensionForces({
    ...symmetric,
    frontLeft: corner(0.08),
    frontRight: corner(0.02),
  });
  const withBar = calculateFourCornerSuspensionForces({
    ...symmetric,
    frontLeft: corner(0.08),
    frontRight: corner(0.02),
    frontAntiRollRateNPerM: 12000,
  });
  closeTo(withBar.corners.frontLeft.antiRollForceN, -720);
  closeTo(withBar.corners.frontRight.antiRollForceN, 720);
  assert.equal(withBar.frontAntiRollNetForceN, 0);
  closeTo(withBar.frontAxleForceN, noBar.frontAxleForceN);
});

test("rear anti-roll bar acts independently of the front axle", () => {
  const result = calculateFourCornerSuspensionForces({
    ...symmetric,
    rearLeft: corner(0.06),
    rearRight: corner(0.01),
    rearAntiRollRateNPerM: 10000,
  });
  closeTo(result.corners.rearLeft.antiRollForceN, -500);
  closeTo(result.corners.rearRight.antiRollForceN, 500);
  assert.equal(result.frontAxleForceN, 0);
  assert.equal(result.rearAntiRollNetForceN, 0);
});

test("invalid corner objects and anti-roll rates fail fast", () => {
  assert.throws(() => calculateFourCornerSuspensionForces({ ...symmetric, frontLeft: null }), TypeError);
  assert.throws(() => calculateFourCornerSuspensionForces({ ...symmetric, frontAntiRollRateNPerM: -1 }), RangeError);
  assert.throws(() => calculateFourCornerSuspensionForces({ ...symmetric, rearAntiRollRateNPerM: Infinity }), RangeError);
});
