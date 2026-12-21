import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export const LC300_YOYO_SOURCE_TO_GAME_YAW = -Math.PI / 2;

// Donor (+X forward, +Y up, +Z vehicle-right) to game (+Z forward,
// +Y up, -X vehicle-right). This rotates axes; it does not flip the cockpit.
export function convertLc300YoyoSourcePointToGame(point) {
  return { x: -point.z, y: point.y, z: point.x };
}

/**
 * Loads the donor into a separate inspection group. Do not add this to the
 * live vehicle: the source cockpit is left-hand drive and is not approved.
 */
export function loadLc300YoyoInspectionModel({
  url = "/models/lc300/scene.gltf",
  loader = new GLTFLoader(),
} = {}) {
  return new Promise((resolve, reject) => {
    loader.load(url, (gltf) => {
      if (!gltf?.scene) {
        reject(new Error("LC300 candidate glTF did not contain a scene."));
        return;
      }
      const root = gltf.scene;
      root.name = "LC300_YOYO_LHD_INSPECTION_ONLY";
      root.rotation.y = LC300_YOYO_SOURCE_TO_GAME_YAW;
      root.userData.assetRole = "inspection-only-exterior-candidate";
      root.userData.driveLayout = "left-hand-drive";
      root.userData.runtimeApproved = false;
      root.userData.requiredCabin = "right-hand-drive-dark-red-zx";
      resolve({
        root,
        animations: gltf.animations ?? [],
        source: "YOYO / Sketchfab / CC BY 4.0",
        runtimeApproved: false,
      });
    }, undefined, reject);
  });
}
