import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateLc300PetrolOutput,
  LC300_PETROL_POWERTRAIN,
} from "../../src/physics/lc300-petrol-powertrain.js";

test("published peak torque is held across the documented 2,000–3,600 rpm band", () => {
  for (const rpm of [2000, 2500, 3000, 3600]) {
    const output = calculateLc300PetrolOutput(rpm);
    assert.equal(output.torqueNm, 650);
    assert.equal(output.estimated, false);
  }
});

test("published peak power anchor resolves to the matching crankshaft torque", () => {
  const output = calculateLc300PetrolOutput(5200);
  assert.ok(Math.abs(output.powerKw - 305) < 1e-10);
  assert.ok(output.torqueNm > 550 && output.torqueNm < 570);
});

test("estimated low-rpm ramp is continuous and bounded", () => {
  const idle = calculateLc300PetrolOutput(LC300_PETROL_POWERTRAIN.idleRpm);
  const belowPeak = calculateLc300PetrolOutput(1500);
  assert.equal(idle.torqueNm, 320);
  assert.ok(belowPeak.torqueNm > idle.torqueNm);
  assert.ok(belowPeak.torqueNm < 650);
  assert.equal(belowPeak.estimated, true);
});

test("estimated high-rpm envelope does not exceed published peak power", () => {
  for (const rpm of [5300, 5800, 6200, 7000]) {
    const output = calculateLc300PetrolOutput(rpm);
    assert.ok(output.powerKw <= 305 + 1e-10);
    assert.equal(output.estimated, true);
  }
});

test("invalid engine speeds fail fast", () => {
  assert.throws(() => calculateLc300PetrolOutput(-1), RangeError);
  assert.throws(() => calculateLc300PetrolOutput(Number.NaN), RangeError);
});
