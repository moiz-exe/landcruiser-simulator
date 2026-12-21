import test from "node:test";
import assert from "node:assert/strict";
import { LC300_YOYO_CANDIDATE } from "../../src/vehicle/assets/lc300-yoyo-candidate.js";

test("YOYO candidate preserves its verified attribution and commercial-use licence", () => {
  assert.equal(LC300_YOYO_CANDIDATE.license, "CC-BY-4.0");
  assert.match(LC300_YOYO_CANDIDATE.attribution, /YOYO/);
  assert.match(LC300_YOYO_CANDIDATE.attribution, /CC-BY-4\.0/);
});

test("YOYO candidate is not mislabelled as the required right-hand-drive ZX", () => {
  assert.equal(LC300_YOYO_CANDIDATE.orientation.driveLayout, "left-hand-drive");
  assert.equal(LC300_YOYO_CANDIDATE.orientation.rightHandDriveVerified, false);
  assert.equal(LC300_YOYO_CANDIDATE.orientation.wholeModelMirroringAllowedAsFinalSolution, false);
  assert.equal(LC300_YOYO_CANDIDATE.status, "exterior-candidate-only");
  assert.equal(LC300_YOYO_CANDIDATE.runtimeIntegrated, false);
});

test("candidate geometry discrepancies remain visible against the Pakistan ZX targets", () => {
  const g = LC300_YOYO_CANDIDATE.geometry;
  assert.equal(g.meshCount, 109);
  assert.equal(g.imageCount, 0);
  assert.equal(g.textureCount, 0);
  assert.equal(g.animationCount, 0);
  assert.ok(Math.abs(g.wheelbaseMeasuredM - 2.85) > 0.03);
  assert.ok(Math.abs(g.frontTrackMeasuredM - 1.667) > 0.03);
  assert.ok(Math.abs(g.rearTrackMeasuredM - 1.668) > 0.03);
  assert.ok(g.tyreOuterDiameterMeasuredM > 0.82);
});
