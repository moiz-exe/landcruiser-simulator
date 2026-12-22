export const LC300_YOYO_SOURCE_TO_GAME_YAW = -Math.PI / 2;

// Donor (+X forward, +Y up, +Z vehicle-right) to game (+Z forward,
// +Y up, -X vehicle-right). This rotates axes; it does not flip the cockpit.
export function convertLc300YoyoSourcePointToGame(point) {
  const x = -point.z;
  return {
    x: Object.is(x, -0) ? 0 : x,
    y: Object.is(point.y, -0) ? 0 : point.y,
    z: Object.is(point.x, -0) ? 0 : point.x,
  };
}
