import assert from "node:assert/strict";
import test from "node:test";
import { stepLc300SuspensionCorner } from "../../src/physics/lc300-live-suspension-response.js";

test("live suspension moves a wheel toward a raised terrain target", () => {
  const next = stepLc300SuspensionCorner(
    { contactOffset: 0, contactVelocityMps: 0 },
    0.2,
    1 / 60,
  );
  assert.ok(next.contactOffset > 0);
  assert.ok(next.contactOffset < 0.2);
  assert.ok(next.contactVelocityMps > 0);
});

test("live suspension damps wheel motion after the terrain target returns to level", () => {
  let state = { contactOffset: 0, contactVelocityMps: 0 };
  for (let i = 0; i < 30; i += 1) {
    const next = stepLc300SuspensionCorner(state, 0.18, 1 / 60);
    state = {
      contactOffset: next.contactOffset,
      contactVelocityMps: next.contactVelocityMps,
    };
  }
  const before = Math.abs(state.contactOffset);
  for (let i = 0; i < 60; i += 1) {
    const next = stepLc300SuspensionCorner(state, 0, 1 / 60);
    state = {
      contactOffset: next.contactOffset,
      contactVelocityMps: next.contactVelocityMps,
    };
  }
  assert.ok(Math.abs(state.contactOffset) < before);
});

test("live suspension clamps wheel travel and rejects invalid time steps", () => {
  const limited = stepLc300SuspensionCorner(
    { contactOffset: 0, contactVelocityMps: 0 },
    2,
    1 / 60,
  );
  assert.equal(limited.targetOffsetM, 0.32);
  assert.throws(
    () => stepLc300SuspensionCorner({}, 0, 0),
    RangeError,
  );
  assert.throws(
    () => stepLc300SuspensionCorner({}, 0, 0.2),
    RangeError,
  );
});

test("live suspension does not mutate the supplied wheel state", () => {
  const state = Object.freeze({
    contactOffset: 0,
    contactVelocityMps: 0,
  });
  assert.doesNotThrow(() => stepLc300SuspensionCorner(state, 0.1, 1 / 60));
  assert.deepEqual(state, { contactOffset: 0, contactVelocityMps: 0 });
});
