/**
 * Six-degree-of-freedom rigid-body chassis integrator.
 *
 * Uses SI units, a unit quaternion (x,y,z,w), body-space diagonal inertia,
 * semi-implicit linear integration and world-space torque integration.
 * Wheel forces are applied at their individual body-space contact points.
 * This is an engine-neutral foundation; OEM parameters and wheel/terrain
 * constraints must be supplied by the vehicle integration layer.
 */
const EPS = 1e-9;

function finiteVector(name, v, length = 3) {
  if (!Array.isArray(v) || v.length !== length || v.some((n) => !Number.isFinite(n))) {
    throw new RangeError(name + " must be a finite " + length + "-vector.");
  }
}
function add(a,b){return [a[0]+b[0],a[1]+b[1],a[2]+b[2]];}
function scale(a,s){return [a[0]*s,a[1]*s,a[2]*s];}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function norm(a){return Math.hypot(a[0],a[1],a[2]);}
function normalizeQ(q){
  const n=Math.hypot(q[0],q[1],q[2],q[3]);
  if(n<EPS) throw new RangeError("Orientation quaternion cannot be zero.");
  return q.map(v=>v/n);
}
function rotate(q,v){
  const u=[q[0],q[1],q[2]], s=q[3];
  return add(add(scale(u,2*dot(u,v)),scale(v,s*s-dot(u,u))),scale(cross(u,v),2*s));
}
function inverseRotate(q,v){return rotate([-q[0],-q[1],-q[2],q[3]],v);}

/**
 * One fixed physics step for a free 6-DOF chassis.
 * forces: [{ pointM:[x,y,z] body-space, forceN:[x,y,z] world-space }]
 */
export function stepLc300RigidBody3D({
  state, dt, massKg, inertiaKgM2,
  forces = /** @type {Array<{pointM:number[],forceN:number[]}>} */ ([]),
  torqueNm = [0, 0, 0],
  gravityMps2 = 9.81,
  linearDampingPerSecond = 0.015, angularDampingPerSecond = 0.04,
}) {
  if(!state || typeof state!=="object") throw new TypeError("Rigid-body state is required.");
  finiteVector("positionM",state.positionM);
  finiteVector("linearVelocityMps",state.linearVelocityMps);
  finiteVector("angularVelocityRadPerSec",state.angularVelocityRadPerSec);
  finiteVector("orientation",state.orientation,4);
  finiteVector("inertiaKgM2",inertiaKgM2);
  if(!Number.isFinite(dt)||dt<=0||dt>0.02) throw new RangeError("dt must be in (0, 0.02] seconds.");
  if(!Number.isFinite(massKg)||massKg<=0||inertiaKgM2.some(v=>v<=0)) throw new RangeError("Mass and inertia must be positive.");
  if(!Number.isFinite(gravityMps2)||gravityMps2<0) throw new RangeError("Gravity must be non-negative.");
  if(!Array.isArray(forces)) throw new TypeError("forces must be an array.");
  finiteVector("torqueNm", torqueNm);

  const q=normalizeQ(state.orientation);
  let totalForce=[0,-massKg*gravityMps2,0];
  let totalTorque=torqueNm.slice();
  for(let i=0;i<forces.length;i++){
    const f=forces[i];
    finiteVector("forces["+i+"].pointM",f.pointM);
    finiteVector("forces["+i+"].forceN",f.forceN);
    const rWorld=rotate(q,f.pointM);
    totalForce=add(totalForce,f.forceN);
    totalTorque=add(totalTorque,cross(rWorld,f.forceN));
  }

  const velocity=add(state.linearVelocityMps,scale(totalForce,dt/massKg));
  const nextVelocity=scale(velocity,Math.max(0,1-linearDampingPerSecond*dt));
  const position=add(state.positionM,scale(nextVelocity,dt));

  // Transform angular velocity/torque into body space, apply Euler's
  // rigid-body equation, then transform angular acceleration back to world.
  const omegaBody=inverseRotate(q,state.angularVelocityRadPerSec);
  const torqueBody=inverseRotate(q,totalTorque);
  const angularMomentum= [
    inertiaKgM2[0]*omegaBody[0],
    inertiaKgM2[1]*omegaBody[1],
    inertiaKgM2[2]*omegaBody[2],
  ];
  const gyroscopic=cross(omegaBody,angularMomentum);
  const alphaBody=[
    (torqueBody[0]-gyroscopic[0])/inertiaKgM2[0],
    (torqueBody[1]-gyroscopic[1])/inertiaKgM2[1],
    (torqueBody[2]-gyroscopic[2])/inertiaKgM2[2],
  ];
  const omegaWorld=add(state.angularVelocityRadPerSec,scale(rotate(q,alphaBody),dt));
  const dampedOmega=scale(omegaWorld,Math.max(0,1-angularDampingPerSecond*dt));

  // qdot = 0.5 * [omega,0] * q (world-space angular velocity).
  const omegaQ=[dampedOmega[0],dampedOmega[1],dampedOmega[2],0];
  const qdot=[
    0.5*(omegaQ[3]*q[0]+omegaQ[0]*q[3]+omegaQ[1]*q[2]-omegaQ[2]*q[1]),
    0.5*(omegaQ[3]*q[1]-omegaQ[0]*q[2]+omegaQ[1]*q[3]+omegaQ[2]*q[0]),
    0.5*(omegaQ[3]*q[2]+omegaQ[0]*q[1]-omegaQ[1]*q[0]+omegaQ[2]*q[3]),
    0.5*(omegaQ[3]*q[3]-omegaQ[0]*q[0]-omegaQ[1]*q[1]-omegaQ[2]*q[2]),
  ];
  const orientation=normalizeQ(q.map((v,i)=>v+qdot[i]*dt));
  return Object.freeze({
    positionM:Object.freeze(position),
    linearVelocityMps:Object.freeze(nextVelocity),
    orientation:Object.freeze(orientation),
    angularVelocityRadPerSec:Object.freeze(dampedOmega),
    accelerationMps2:Object.freeze(scale(totalForce,1/massKg)),
    angularAccelerationRadPerSec2:Object.freeze(rotate(q,alphaBody)),
  });
}

/**
 * Four independently computed tyre contact forces, expressed in world space.
 * Slip values are dimensionless; this is a friction-circle approximation,
 * not an OEM tyre model. The caller supplies normal load and slip states.
 */
export function calculateLc300TyreContactForce({
  normalLoadN, longitudinalSlip, lateralSlip, frictionCoefficient,
  longitudinalStiffnessN, lateralStiffnessN,
}) {
  for(const [name,value] of Object.entries({normalLoadN,longitudinalSlip,lateralSlip,frictionCoefficient,longitudinalStiffnessN,lateralStiffnessN})){
    if(!Number.isFinite(value)) throw new RangeError(name+" must be finite.");
  }
  if(normalLoadN<0||frictionCoefficient<0||longitudinalStiffnessN<0||lateralStiffnessN<0) throw new RangeError("Loads, friction and stiffness must be non-negative.");
  const rawLong=longitudinalStiffnessN*longitudinalSlip;
  const rawLat=-lateralStiffnessN*lateralSlip;
  const demand=Math.hypot(rawLong,rawLat);
  const limit=frictionCoefficient*normalLoadN;
  const factor=demand>limit&&demand>EPS?limit/demand:1;
  return Object.freeze({
    longitudinalForceN:rawLong*factor,
    lateralForceN:rawLat*factor,
    combinedForceN:Math.min(demand,limit),
    frictionLimitN:limit,
    saturated:demand>limit,
  });
}
