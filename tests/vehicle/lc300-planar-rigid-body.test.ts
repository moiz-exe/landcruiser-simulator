import assert from "node:assert/strict";
import test from "node:test";
import {
  resolveLc300StaticAabbContact,
  dampLc300CollisionYaw,
} from "../../src/physics/lc300-planar-rigid-body.js";

const box = { minX: -1, maxX: 1, minZ: -1, maxZ: 1 };

test("no contact leaves the planar body unchanged", () => {
  const result = resolveLc300StaticAabbContact({
    x: 4, z: 0, vx: 3, vz: 0, heading: 0, ...box,
  });
  assert.equal(result.collided, false);
  assert.equal(result.vx, 3);
  assert.equal(result.x, 4);
});

test("head-on contact produces an outward impulse and positional correction", () => {
  const result = resolveLc300StaticAabbContact({
    x: 2.2, z: 0, vx: -8, vz: 0, heading: 0, ...box,
  });
  assert.equal(result.collided, true);
  assert.ok(result.normalImpulseNs > 0);
  assert.ok(result.vx > -8);
  assert.ok(result.x > 2.2);
});

test("offset corner impact creates collision-induced yaw", () => {
  const result = resolveLc300StaticAabbContact({
    x: 2.05, z: 2.05, vx: -5, vz: -5, heading: 0, ...box,
  });
  assert.equal(result.collided, true);
  assert.ok(Math.abs(result.yawRateRadPerSec) > 0);
});

test("stationary overlap is depenetrated without adding kinetic energy", () => {
  const result = resolveLc300StaticAabbContact({
    x: 2.2, z: 0, vx: 0, vz: 0, heading: 0, ...box,
  });
  assert.equal(result.collided, true);
  assert.equal(result.vx, 0);
  assert.equal(result.vz, 0);
  assert.ok(result.x > 2.2);
});

test("collision yaw decays smoothly and rejects invalid time steps", () => {
  assert.ok(dampLc300CollisionYaw(1, 0.016) < 1);
  assert.throws(() => dampLc300CollisionYaw(1, 0.1), RangeError);
});
