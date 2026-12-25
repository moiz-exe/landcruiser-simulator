/**
 * Continuous translational collision detection for the LC300's planar footprint.
 *
 * Sweeps an oriented rectangle with fixed heading over one physics step against
 * a static AABB using swept SAT. Rotation during the step is intentionally not
 * swept; keep fixed steps small and use the discrete impulse solver for response.
 */
import { LC300_PLANAR_BODY } from "./lc300-planar-rigid-body.js";

function finite(name, value) {
  if (!Number.isFinite(value)) throw new RangeError(name + " must be finite.");
}

function dot(ax, az, bx, bz) {
  return ax * bx + az * bz;
}

/**
 * @returns {Readonly<{hit:boolean,timeFraction:number,x:number,z:number,normalX:number,normalZ:number}>}
 */
export function sweepLc300VehicleAabb({
  startX, startZ, endX, endZ, heading,
  minX, maxX, minZ, maxZ,
}) {
  for (const [name, value] of Object.entries({
    startX, startZ, endX, endZ, heading, minX, maxX, minZ, maxZ,
  })) finite(name, value);
  if (minX > maxX || minZ > maxZ) throw new RangeError("Invalid AABB bounds.");

  const forwardX = Math.sin(heading);
  const forwardZ = Math.cos(heading);
  const rightX = Math.cos(heading);
  const rightZ = -Math.sin(heading);
  const boxX = (minX + maxX) * 0.5;
  const boxZ = (minZ + maxZ) * 0.5;
  const boxHalfX = (maxX - minX) * 0.5;
  const boxHalfZ = (maxZ - minZ) * 0.5;
  const moveX = endX - startX;
  const moveZ = endZ - startZ;
  const deltaX = startX - boxX;
  const deltaZ = startZ - boxZ;
  const axes = [
    { x: 1, z: 0 },
    { x: 0, z: 1 },
    { x: rightX, z: rightZ },
    { x: forwardX, z: forwardZ },
  ];

  let entry = 0;
  let exit = 1;
  let hitNormalX = 0;
  let hitNormalZ = 0;
  for (const axis of axes) {
    const vehicleRadius = LC300_PLANAR_BODY.halfWidthM * Math.abs(dot(rightX, rightZ, axis.x, axis.z))
      + LC300_PLANAR_BODY.halfLengthM * Math.abs(dot(forwardX, forwardZ, axis.x, axis.z));
    const boxRadius = boxHalfX * Math.abs(axis.x) + boxHalfZ * Math.abs(axis.z);
    const radius = vehicleRadius + boxRadius;
    const distance = dot(deltaX, deltaZ, axis.x, axis.z);
    const speed = dot(moveX, moveZ, axis.x, axis.z);

    if (Math.abs(speed) < 1e-12) {
      if (Math.abs(distance) > radius) {
        return Object.freeze({ hit: false, timeFraction: 1, x: endX, z: endZ, normalX: 0, normalZ: 0 });
      }
      continue;
    }

    let axisEntry = (-radius - distance) / speed;
    let axisExit = (radius - distance) / speed;
    let normalSign = -Math.sign(speed);
    if (axisEntry > axisExit) {
      [axisEntry, axisExit] = [axisExit, axisEntry];
    }
    if (axisEntry > entry) {
      entry = axisEntry;
      hitNormalX = axis.x * normalSign;
      hitNormalZ = axis.z * normalSign;
    }
    exit = Math.min(exit, axisExit);
    if (entry > exit) {
      return Object.freeze({ hit: false, timeFraction: 1, x: endX, z: endZ, normalX: 0, normalZ: 0 });
    }
  }

  if (exit < 0 || entry > 1) {
    return Object.freeze({ hit: false, timeFraction: 1, x: endX, z: endZ, normalX: 0, normalZ: 0 });
  }
  const timeFraction = Math.max(0, Math.min(1, entry));
  return Object.freeze({
    hit: true,
    timeFraction,
    x: startX + moveX * timeFraction,
    z: startZ + moveZ * timeFraction,
    normalX: Object.is(hitNormalX, -0) ? 0 : hitNormalX,
    normalZ: Object.is(hitNormalZ, -0) ? 0 : hitNormalZ,
  });
}
