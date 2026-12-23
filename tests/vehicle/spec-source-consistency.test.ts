import assert from "node:assert/strict";
import test from "node:test";
import { LC300_ZX_2025_PK } from "../../src/vehicle/config/lc300-zx-2025-pk.ts";
import {
  LC300_TYRE_GEOMETRY,
  LC300_WHEEL_ANCHORS,
  LC300_WHEEL_GEOMETRY_TARGETS,
} from "../../src/vehicle/config/lc300-wheel-anchors.js";
import { LC300_BODY_DIMENSION_TARGETS_M } from "../../src/vehicle/config/lc300-body-dimension-targets.js";
import { LC300_COCKPIT_LAYOUT, LC300_ZX_DARK_RED_INTERIOR } from "../../src/vehicle/config/lc300-cockpit-layout.js";
import {
  measureWheelGeometry,
  nominalTyreDiameterMm,
} from "../../src/vehicle/geometry/dimension-validation.ts";

test("published body dimensions and wheel geometry share the Pakistan ZX specification", () => {
  const dimensions = LC300_ZX_2025_PK.dimensionsM;

  assert.equal(LC300_BODY_DIMENSION_TARGETS_M.length, dimensions.length);
  assert.equal(LC300_BODY_DIMENSION_TARGETS_M.width, dimensions.width);
  assert.equal(LC300_BODY_DIMENSION_TARGETS_M.height, dimensions.height);
  assert.equal(LC300_WHEEL_GEOMETRY_TARGETS.wheelbaseM, dimensions.wheelbase);
  assert.equal(LC300_WHEEL_GEOMETRY_TARGETS.frontTrackM, dimensions.frontTrack);
  assert.equal(LC300_WHEEL_GEOMETRY_TARGETS.rearTrackM, dimensions.rearTrack);
});

test("configured procedural wheel anchors measure to the published axle geometry", () => {
  const anchors = Object.fromEntries(LC300_WHEEL_ANCHORS.map((wheel) => [wheel.name, wheel]));
  const measured = measureWheelGeometry({
    frontLeft: anchors.FL,
    frontRight: anchors.FR,
    rearLeft: anchors.RL,
    rearRight: anchors.RR,
  });

  assert.deepEqual(measured, LC300_WHEEL_GEOMETRY_TARGETS);
});

test("configured tyre dimensions agree with the published 265/55R20 specification", () => {
  const tyre = LC300_ZX_2025_PK.runningGear.tyre;
  assert.equal(tyre, "265/55R20");
  assert.equal(nominalTyreDiameterMm(265, 55, 20), 799.5);
  assert.equal(LC300_TYRE_GEOMETRY.nominalDiameterM, 0.7995);
  assert.equal(LC300_TYRE_GEOMETRY.nominalRadiusM * 2, LC300_TYRE_GEOMETRY.nominalDiameterM);
});

test("Pakistan ZX cabin configuration keeps the driver controls on the right-hand side", () => {
  assert.ok(LC300_COCKPIT_LAYOUT.steeringWheelPosition.x < 0);
  assert.ok(LC300_COCKPIT_LAYOUT.driverCameraPosition.x < 0);
  assert.ok(LC300_COCKPIT_LAYOUT.driverSeatCenterX < 0);
  assert.ok(LC300_COCKPIT_LAYOUT.acceleratorPedalX < 0);
  assert.ok(LC300_COCKPIT_LAYOUT.brakePedalX < 0);
  assert.equal(LC300_ZX_DARK_RED_INTERIOR.id, "dark-red");
  assert.equal(LC300_ZX_DARK_RED_INTERIOR.seatHex, 0x5b282b);
});
