/**
 * Inspection record for the downloaded YOYO "300 land cruiser" Sketchfab model.
 *
 * This is a candidate manifest, not a production vehicle identity or a claim
 * that the model is integrated into the runtime.
 */
export const LC300_YOYO_CANDIDATE = Object.freeze({
  title: "300 land cruiser",
  author: "YOYO",
  authorUrl: "https://sketchfab.com/yarik031206",
  sourceUrl: "https://sketchfab.com/3d-models/300-land-cruiser-60b30561361645bc9e16a8f299ce8f28",
  license: "CC-BY-4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  attribution:
    'This work is based on "300 land cruiser" (https://sketchfab.com/3d-models/300-land-cruiser-60b30561361645bc9e16a8f299ce8f28) by YOYO (https://sketchfab.com/yarik031206) licensed under CC-BY-4.0 (http://creativecommons.org/licenses/by/4.0/)',
  status: "exterior-candidate-only",
  runtimeIntegrated: false,
  inspectedArchiveFiles: Object.freeze(["scene.gltf", "scene.bin", "license.txt"]),
  geometry: Object.freeze({
    nodeCount: 204,
    meshCount: 109,
    triangleCount: 1093327,
    vertexCount: 710600,
    materialCount: 40,
    imageCount: 0,
    textureCount: 0,
    animationCount: 0,
    skinCount: 0,
    sourceBoundsM: Object.freeze({
      length: 4.98934,
      height: 1.96975,
      widthIncludingMirrors: 2.32868,
    }),
    wheelbaseMeasuredM: 2.89215,
    frontTrackMeasuredM: 1.6178,
    rearTrackMeasuredM: 1.6342,
    tyreOuterDiameterMeasuredM: 0.841,
  }),
  orientation: Object.freeze({
    sourceForwardAxis: "+X",
    sourceUpAxis: "+Y",
    sourceRightSideAxis: "+Z",
    steeringWheelCenterSourceM: Object.freeze({ x: 0.3221, y: 1.2765, z: -0.4221 }),
    driveLayout: "left-hand-drive",
    rightHandDriveVerified: false,
    wholeModelMirroringAllowedAsFinalSolution: false,
  }),
});
