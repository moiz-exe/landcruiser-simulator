import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateLc300PetrolOutput,
  calculateLc300CoupledEngineRpm,
  LC300_AJA0F_GEAR_RATIOS,
  LC300_AJA0F_LOW_RANGE_RATIO,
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

test("AJA0F engine speed rises with road speed and lower gear ratios", () => {
  const lowGear = calculateLc300CoupledEngineRpm({
    speedMs: 20, gear: 2, tyreRadiusM: 0.39975,
  });
  const highGear = calculateLc300CoupledEngineRpm({
    speedMs: 20, gear: 8, tyreRadiusM: 0.39975,
  });
  const faster = calculateLc300CoupledEngineRpm({
    speedMs: 30, gear: 2, tyreRadiusM: 0.39975,
  });
  assert.ok(lowGear.engineRpm > highGear.engineRpm);
  assert.ok(faster.engineRpm > lowGear.engineRpm);
  assert.equal(LC300_AJA0F_GEAR_RATIOS[1], 4.923);
});

test("4L multiplies coupled engine speed by the published low-range ratio", () => {
  const high = calculateLc300CoupledEngineRpm({
    speedMs: 5, gear: 3, transferCase: "4H", tyreRadiusM: 0.39975,
  });
  const low = calculateLc300CoupledEngineRpm({
    speedMs: 5, gear: 3, transferCase: "4L", tyreRadiusM: 0.39975,
  });
  assert.ok(Math.abs(low.rawEngineRpm / high.rawEngineRpm - LC300_AJA0F_LOW_RANGE_RATIO) < 1e-12);
});

test("coupled engine RPM respects idle, redline and invalid gear boundaries", () => {
  const stopped = calculateLc300CoupledEngineRpm({
    speedMs: 0, gear: 1, tyreRadiusM: 0.39975,
  });
  const redline = calculateLc300CoupledEngineRpm({
    speedMs: 100, gear: 1, tyreRadiusM: 0.39975,
  });
  assert.equal(stopped.engineRpm, LC300_PETROL_POWERTRAIN.idleRpm);
  assert.equal(redline.engineRpm, LC300_PETROL_POWERTRAIN.redlineRpm);
  assert.throws(() => calculateLc300CoupledEngineRpm({
    speedMs: 10, gear: 11, tyreRadiusM: 0.39975,
  }), RangeError);
});
