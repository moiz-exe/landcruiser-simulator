import assert from "node:assert/strict";
import test from "node:test";
import { stepLc300RigidBody3D, calculateLc300TyreContactForce } from "../../src/physics/lc300-rigid-body-3d.js";

const state={positionM:[0,1,0],linearVelocityMps:[0,0,0],orientation:[0,0,0,1],angularVelocityRadPerSec:[0,0,0]};
test("3D chassis integrates gravity and position with semi-implicit Euler",()=>{
 const n=stepLc300RigidBody3D({state,dt:0.01,massKg:2500,inertiaKgM2:[4000,6000,5000]});
 assert.ok(n.linearVelocityMps[1]<0);assert.ok(n.positionM[1]<1);assert.equal(n.positionM[0],0);
});
test("off-centre wheel force generates chassis roll/pitch angular velocity",()=>{
 const n=stepLc300RigidBody3D({state,dt:0.01,massKg:2500,inertiaKgM2:[4000,6000,5000],forces:[{pointM:[0.8,-0.5,1.2],forceN:[0,12000,0]}]});
 assert.ok(Math.abs(n.angularVelocityRadPerSec[0])+Math.abs(n.angularVelocityRadPerSec[2])>0);
});
test("applied chassis torque changes angular velocity",()=>{
 const n=stepLc300RigidBody3D({state,dt:0.01,massKg:2500,inertiaKgM2:[1000,6000,5000],torqueNm:[1000,0,0]});
 assert.ok(n.angularVelocityRadPerSec[0]>0);
 assert.equal(n.angularVelocityRadPerSec[1],0);
 assert.equal(n.angularVelocityRadPerSec[2],0);
});
test("orientation remains normalized after rotation",()=>{
 const s={...state,angularVelocityRadPerSec:[0.2,0.4,-0.1]};
 const n=stepLc300RigidBody3D({state:s,dt:0.02,massKg:2500,inertiaKgM2:[4000,6000,5000]});
 assert.ok(Math.abs(Math.hypot(...n.orientation)-1)<1e-12);
});
test("invalid timestep and non-finite forces fail fast",()=>{
 assert.throws(()=>stepLc300RigidBody3D({state,dt:0.03,massKg:2500,inertiaKgM2:[1,1,1]}),RangeError);
 assert.throws(()=>stepLc300RigidBody3D({state,dt:0.01,massKg:2500,inertiaKgM2:[1,1,1],forces:[{pointM:[0,0,0],forceN:[0,Infinity,0]}]}),RangeError);
});
test("tyre forces stay inside combined friction circle",()=>{
 const f=calculateLc300TyreContactForce({normalLoadN:5000,longitudinalSlip:0.2,lateralSlip:0.3,frictionCoefficient:0.8,longitudinalStiffnessN:30000,lateralStiffnessN:25000});
 assert.ok(Math.hypot(f.longitudinalForceN,f.lateralForceN)<=f.frictionLimitN+1e-8);assert.equal(f.saturated,true);
});
test("unloaded wheel cannot generate tyre force",()=>{
 const f=calculateLc300TyreContactForce({normalLoadN:0,longitudinalSlip:1,lateralSlip:1,frictionCoefficient:1,longitudinalStiffnessN:1000,lateralStiffnessN:1000});
 assert.equal(f.combinedForceN,0);
});
