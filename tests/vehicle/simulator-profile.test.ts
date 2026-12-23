import test from "node:test";
import assert from "node:assert/strict";
import {
  readSimulatorProfile,
  sanitizeSimulatorProfile,
  writeSimulatorProfile,
} from "../../src/persistence/simulator-profile.js";

const limits = {
  paint: 5, wheelDesign: 3, rim: 4, interior: 4, tint: 4,
  suspension: 3, headlight: 3, engine: 3, driveMode: 4, camera: 6,
};

test("profile restores the Pakistan ZX Dark Red default when interior is absent", () => {
  const profile = sanitizeSimulatorProfile({ custom: { paintIdx: 2 } }, limits);
  assert.ok(profile);
  assert.equal(profile.interiorIdx, 3);
  assert.equal(profile.paintIdx, 2);
  assert.equal(profile.plate, "ICT · 300");
});

test("profile clamps invalid indices and camera FOV safely", () => {
  const profile = sanitizeSimulatorProfile({
    custom: { interiorIdx: 99, plate: " <script>ICT</script> " },
    engineIdx: -1, cameraIdx: 40, fov: 120,
    transMode: "unknown", transferCase: "4X", diffLock: "yes",
  }, limits);
  assert.ok(profile);
  assert.equal(profile.interiorIdx, 3);
  assert.equal(profile.engineIdx, 0);
  assert.equal(profile.cameraIdx, 0);
  assert.equal(profile.fov, 82);
  assert.equal(profile.transMode, "auto");
  assert.equal(profile.transferCase, "4H");
  assert.equal(profile.diffLock, false);
  assert.equal(profile.plate.includes("<"), false);
});

test("profile round-trips through storage", () => {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  };
  const state = {
    custom: { paintIdx: 1, wheelDesign: 2, rimIdx: 3, interiorIdx: 3, tintIdx: 2, suspIdx: 1, headlightIdx: 2, plate: "RWP 300" },
    engineIdx: 0, driveModeIdx: 2, transMode: "manual", transferCase: "4L",
    diffLock: true, cameraIdx: 1, fov: 70,
  };
  assert.equal(writeSimulatorProfile(storage, state, limits), true);
  const restored = readSimulatorProfile(storage, limits);
  assert.ok(restored);
  assert.equal(restored.paintIdx, 1);
  assert.equal(restored.interiorIdx, 3);
  assert.equal(restored.transMode, "manual");
  assert.equal(restored.transferCase, "4L");
  assert.equal(restored.diffLock, true);
  assert.equal(restored.fov, 70);
});

test("corrupt or unavailable storage fails safely", () => {
  const corrupt = { getItem: () => "{not json" };
  assert.equal(readSimulatorProfile(corrupt, limits), null);
  assert.equal(writeSimulatorProfile({ setItem: () => { throw new Error("blocked"); } }, {}, limits), false);
  assert.equal(readSimulatorProfile(null, limits), null);
});
