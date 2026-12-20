import assert from "node:assert/strict";
import test from "node:test";
import { LC300_WHEEL_ANCHORS, LC300_WHEEL_GEOMETRY_TARGETS } from "../../src/vehicle/config/lc300-wheel-anchors.js";
import { checkWheelGeometry, measureWheelGeometry, nominalTyreDiameterMm } from "../../src/vehicle/geometry/dimension-validation.js";

function toAnchorMap(wheels) {
  return Object.fromEntries(wheels.map((wheel) => [wheel.name, { x: wheel.x, z: wheel.z }]));
}

test("live procedural wheel-anchor config matches published wheel geometry targets", () => {
  const anchors = toAnchorMap(LC300_WHEEL_ANCHORS);
  const measured = measureWheelGeometry({
    frontLeft: anchors.FL,
    frontRight: anchors.FR,
    rearLeft: anchors.RL,
    rearRight: anchors.RR,
  });
  assert.deepEqual(measured, LC300_WHEEL_GEOMETRY_TARGETS);
  assert.ok(checkWheelGeometry(measured, LC300_WHEEL_GEOMETRY_TARGETS).every((item) => item.withinTolerance));
});

test("265/55R20 nominal unloaded tyre diameter is 799.5 mm", () => {
  assert.equal(nominalTyreDiameterMm(265, 55, 20), 799.5);
});

test("rejects non-finite and invalid input", () => {
  assert.throws(() => nominalTyreDiameterMm(Infinity, 55, 20), RangeError);
  assert.throws(() => measureWheelGeometry({}), TypeError);
  assert.throws(() => checkWheelGeometry(LC300_WHEEL_GEOMETRY_TARGETS, LC300_WHEEL_GEOMETRY_TARGETS, NaN), RangeError);
});
