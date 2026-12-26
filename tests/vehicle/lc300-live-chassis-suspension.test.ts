import assert from "node:assert/strict";
import test from "node:test";
import {
  createLc300LiveChassisSuspensionState,
  stepLc300LiveChassisSuspension,
} from "../../src/physics/lc300-live-chassis-suspension.js";

type ChassisState = {
  bodyTravelM: number;
  bodyVelocityMps: number;
  pitchRad: number;
  pitchRateRadPerSec: number;
  rollRad: number;
  rollRateRadPerSec: number;
};

const flatContacts = () => [
  { id: "FL", offsetM: 0, velocityMps: 0 },
  { id: "FR", offsetM: 0, velocityMps: 0 },
  { id: "RL", offsetM: 0, velocityMps: 0 },
  { id: "RR", offsetM: 0, velocityMps: 0 },
];

test("flat terrain balances sprung mass at static ride height", () => {
  const result = stepLc300LiveChassisSuspension({
    state: createLc300LiveChassisSuspensionState(),
    wheelContacts: flatContacts(),
    dt: 1 / 60,
  });
  assert.ok(Math.abs(result.verticalAccelerationMps2) < 1e-9);
  assert.ok(Math.abs(result.state.bodyTravelM) < 1e-9);
  assert.ok(Math.abs(result.state.pitchRad) < 1e-9);
  assert.ok(Math.abs(result.state.rollRad) < 1e-9);
  const cornerReactions = result.cornerReactionsN as Record<string, number>;
  for (const force of Object.values(cornerReactions)) {
    assert.ok(force > 0);
  }
});

test("single front-left terrain input produces independent pitch and roll response", () => {
  const contacts = flatContacts();
  contacts[0] = { id: "FL", offsetM: 0.06, velocityMps: 0 };
  const result = stepLc300LiveChassisSuspension({
    state: createLc300LiveChassisSuspensionState(),
    wheelContacts: contacts,
    dt: 1 / 60,
  });
  assert.notEqual(result.state.pitchRad, 0);
  assert.notEqual(result.state.rollRad, 0);
  const cornerReactions = result.cornerReactionsN as Record<string, number>;
  assert.ok(cornerReactions.FL > cornerReactions.FR);
});

test("body response remains within travel and angular limits", () => {
  let state: ChassisState = createLc300LiveChassisSuspensionState();
  const contacts = flatContacts().map((contact) => ({
    ...contact,
    offsetM: 0.32,
    velocityMps: 4,
  }));
  for (let i = 0; i < 240; i += 1) {
    state = stepLc300LiveChassisSuspension({
      state,
      wheelContacts: contacts,
      dt: 1 / 60,
      targetPitchRad: 0.3,
      targetRollRad: -0.3,
    }).state;
  }
  assert.ok(Math.abs(state.bodyTravelM) <= 0.18);
  assert.ok(Math.abs(state.pitchRad) <= 0.14);
  assert.ok(Math.abs(state.rollRad) <= 0.14);
});

test("invalid time step and missing wheel contact fail fast", () => {
  assert.throws(() => stepLc300LiveChassisSuspension({
    state: createLc300LiveChassisSuspensionState(),
    wheelContacts: flatContacts(),
    dt: 0,
  }), RangeError);
  assert.throws(() => stepLc300LiveChassisSuspension({
    state: createLc300LiveChassisSuspensionState(),
    wheelContacts: flatContacts(),
    dt: 0.025,
  }), RangeError);
  assert.throws(() => stepLc300LiveChassisSuspension({
    state: createLc300LiveChassisSuspensionState(),
    wheelContacts: flatContacts().slice(1),
    dt: 1 / 60,
  }), TypeError);
});
