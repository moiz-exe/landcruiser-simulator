import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { LC300_WHEEL_GEOMETRY_TARGETS } from "../../src/vehicle/config/lc300-wheel-anchors.js";
import {
  checkWheelGeometry,
  measureWheelGeometry,
  nominalTyreDiameterMm,
  checkVehicleEnvelope,
  measureVehicleEnvelope,
} from "../../src/vehicle/geometry/dimension-validation.ts";
import { LC300_BODY_DIMENSION_TARGETS_M } from "../../src/vehicle/config/lc300-body-dimension-targets.js";

const targets = LC300_WHEEL_GEOMETRY_TARGETS;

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

test("measures a world-space envelope with X=width, Y=height, Z=length", () => {
  const measured = measureVehicleEnvelope({ min: { x: -0.99, y: 0, z: -2.515 }, max: { x: 0.99, y: 1.96, z: 2.515 } });
  assert.deepEqual(measured, { length: 5.03, width: 1.98, height: 1.96 });
  assert.ok(checkVehicleEnvelope(measured, LC300_BODY_DIMENSION_TARGETS_M).every((item) => item.withinTolerance));
});

test("flags body-envelope deviations outside tolerance", () => {
  const checks = checkVehicleEnvelope({ length: 5.1, width: 2.0, height: 1.96 }, LC300_BODY_DIMENSION_TARGETS_M, 0.02);
  assert.equal(checks.find((item) => item.name === "length")?.withinTolerance, false);
  assert.equal(checks.find((item) => item.name === "width")?.withinTolerance, true);
});

test("accepts the exact envelope tolerance boundary despite floating-point rounding", () => {
  const checks = checkVehicleEnvelope({ length: 5.03, width: 2.0, height: 1.96 }, LC300_BODY_DIMENSION_TARGETS_M, 0.02);
  assert.equal(checks.find((item) => item.name === "width")?.withinTolerance, true);
});

test("rejects values genuinely beyond the envelope tolerance", () => {
  const checks = checkVehicleEnvelope({ length: 5.03, width: 2.000001, height: 1.96 }, LC300_BODY_DIMENSION_TARGETS_M, 0.02);
  assert.equal(checks.find((item) => item.name === "width")?.withinTolerance, false);
});

test("rejects invalid body bounds and envelope tolerances", () => {
  assert.throws(() => measureVehicleEnvelope({ min: { x: 1, y: 0, z: 0 }, max: { x: 0, y: 1, z: 1 } }), TypeError);
  assert.throws(() => checkVehicleEnvelope(LC300_BODY_DIMENSION_TARGETS_M, LC300_BODY_DIMENSION_TARGETS_M, -1), RangeError);
});


test("browser driving physics uses the shared published wheelbase target", async () => {
  const html = await readFile(new URL("../../index.html", import.meta.url), "utf8");
  assert.match(html, /LC300_WHEEL_GEOMETRY_TARGETS\.wheelbaseM/);
  assert.doesNotMatch(html, /const wheelbase = 2\.85/);
  assert.doesNotMatch(html, /Math\.atan2\(frontGround - rearGround, 2\.85\)/);
});
