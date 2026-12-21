import test from "node:test";
import assert from "node:assert/strict";
import { convertLc300YoyoSourcePointToGame } from "../../src/vehicle/assets/lc300-yoyo-coordinate-adapter.js";

test("donor forward maps to simulator forward", () => {
  assert.deepEqual(convertLc300YoyoSourcePointToGame({ x: 1, y: 0, z: 0 }), { x: 0, y: 0, z: 1 });
});
test("donor vehicle-right maps to simulator vehicle-right", () => {
  assert.deepEqual(convertLc300YoyoSourcePointToGame({ x: 0, y: 0, z: 1 }), { x: -1, y: 0, z: 0 });
});
test("up axis remains unchanged", () => {
  assert.deepEqual(convertLc300YoyoSourcePointToGame({ x: 0, y: 1, z: 0 }), { x: 0, y: 1, z: 0 });
});
