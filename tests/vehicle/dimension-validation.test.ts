import assert from "node:assert/strict";
import test from "node:test";
import {
  checkWheelGeometry,
  measureWheelGeometry,
  nominalTyreDiameterMm,
} from "../../src/vehicle/geometry/dimension-validation.ts";

const targets = {
  wheelbaseM: 2.85,
  frontTrackM: 1.667,
  rearTrackM: 1.668,
};

test("265/55R20 nominal unloaded tyre diameter is 799.5 mm", () => {
  assert.equal(nominalTyreDiameterMm(265, 55, 20), 799.5);
});

test("measures the current LC300 procedural wheel anchor targets", () => {
  const measured = measureWheelGeometry({
    frontLeft: { x: -0.8335, z: 1.425 },
    frontRight: { x: 0.8335, z: 1.425 },
    rearLeft: { x: -0.834, z: -1.425 },
    rearRight: { x: 0.834, z: -1.425 },
  });

  assert.deepEqual(measured, targets);
  assert.ok(checkWheelGeometry(measured, targets).every((check) => check.withinTolerance));
});

test("flags a wheel track outside the configured tolerance", () => {
  const measured = {
    wheelbaseM: 2.85,
    frontTrackM: 1.74,
    rearTrackM: 1.668,
  };

  const checks = checkWheelGeometry(measured, targets);
  assert.equal(checks.find((check) => check.name === "frontTrackM")?.withinTolerance, false);
});

test("rejects invalid tyre dimensions and negative tolerances", () => {
  assert.throws(() => nominalTyreDiameterMm(0, 55, 20), RangeError);
  assert.throws(() => checkWheelGeometry(targets, targets, -0.001), RangeError);
});
