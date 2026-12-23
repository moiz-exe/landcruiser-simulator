import { describe, expect, it } from "vitest";
import { stepLc300SuspensionCorner } from "../../src/physics/lc300-live-suspension-response.js";

describe("live LC300 suspension response", () => {
  it("moves a wheel toward a raised terrain target", () => {
    const next = stepLc300SuspensionCorner({ contactOffset: 0, contactVelocityMps: 0 }, 0.2, 1 / 60);
    expect(next.contactOffset).toBeGreaterThan(0);
    expect(next.contactOffset).toBeLessThan(0.2);
    expect(next.contactVelocityMps).toBeGreaterThan(0);
  });

  it("damps wheel motion after the terrain target returns to level", () => {
    let state = { contactOffset: 0, contactVelocityMps: 0 };
    for (let i = 0; i < 30; i++) {
      const n = stepLc300SuspensionCorner(state, 0.18, 1 / 60);
      state = { contactOffset: n.contactOffset, contactVelocityMps: n.contactVelocityMps };
    }
    const before = Math.abs(state.contactOffset);
    for (let i = 0; i < 60; i++) {
      const n = stepLc300SuspensionCorner(state, 0, 1 / 60);
      state = { contactOffset: n.contactOffset, contactVelocityMps: n.contactVelocityMps };
    }
    expect(Math.abs(state.contactOffset)).toBeLessThan(before);
  });

  it("clamps wheel travel and rejects invalid time steps", () => {
    const limited = stepLc300SuspensionCorner({ contactOffset: 0, contactVelocityMps: 0 }, 2, 1 / 60);
    expect(limited.targetOffsetM).toBe(0.32);
    expect(() => stepLc300SuspensionCorner({}, 0, 0)).toThrow(RangeError);
    expect(() => stepLc300SuspensionCorner({}, 0, 0.2)).toThrow(RangeError);
  });

  it("does not mutate the supplied wheel state", () => {
    const state = Object.freeze({ contactOffset: 0, contactVelocityMps: 0 });
    expect(() => stepLc300SuspensionCorner(state, 0.1, 1 / 60)).not.toThrow();
    expect(state).toEqual({ contactOffset: 0, contactVelocityMps: 0 });
  });
});
