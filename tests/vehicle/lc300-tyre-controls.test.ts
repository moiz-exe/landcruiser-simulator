import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateLc300TyreForceEnvelope,
  applyLc300StabilityControl,
} from "../../src/physics/lc300-tyre-controls.js";

test("combined-slip envelope preserves small demands", () => {
  const result = calculateLc300TyreForceEnvelope({
    longitudinalAccelMps2: 2,
    lateralAccelMps2: 1,
    frictionCoefficient: 1,
    normalLoadN: 2700 * 9.81,
  });
  assert.equal(result.longitudinalAccelMps2, 2);
  assert.equal(result.lateralAccelMps2, 1);
  assert.equal(result.absActive, false);
  assert.equal(result.escActive, false);
});

test("combined-slip envelope reduces lateral demand near the traction limit", () => {
  const result = calculateLc300TyreForceEnvelope({
    longitudinalAccelMps2: 8,
    lateralAccelMps2: 8,
    frictionCoefficient: 0.7,
    normalLoadN: 2700 * 9.81,
  });
  assert.ok(Math.hypot(result.longitudinalAccelMps2, result.lateralAccelMps2) <= result.maxAccelerationMps2 + 1e-9);
  assert.equal(result.escActive, true);
});

test("ABS caps excessive braking demand and can be disabled", () => {
  const input = {
    longitudinalAccelMps2: 0,
    lateralAccelMps2: 0,
    frictionCoefficient: 0.4,
    normalLoadN: 2700 * 9.81,
    brakingDemandMps2: 12,
  };
  const withAbs = calculateLc300TyreForceEnvelope(input);
  const withoutAbs = calculateLc300TyreForceEnvelope({ ...input, absEnabled: false });
  assert.equal(withAbs.absActive, true);
  assert.ok(withAbs.appliedBrakeMps2 < withoutAbs.appliedBrakeMps2);
});

test("ESC attenuates excessive yaw error but leaves stable yaw unchanged", () => {
  const result = applyLc300StabilityControl({
    requestedYawRateRadPerSec: 1,
    targetYawRateRadPerSec: 0.2,
  });
  assert.equal(result.active, true);
  assert.ok(Math.abs(result.yawRateRadPerSec - 0.2) < Math.abs(1 - 0.2));
  assert.equal(applyLc300StabilityControl({
    requestedYawRateRadPerSec: 0.25,
    targetYawRateRadPerSec: 0.2,
  }).active, false);
});

test("invalid tyre inputs fail fast", () => {
  assert.throws(() => calculateLc300TyreForceEnvelope({
    longitudinalAccelMps2: 0,
    lateralAccelMps2: 0,
    frictionCoefficient: -1,
    normalLoadN: 1000,
  }), RangeError);
});
