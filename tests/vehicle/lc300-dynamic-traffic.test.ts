import assert from "node:assert/strict";
import test from "node:test";
import { resolveDynamicTrafficPair } from "../../src/physics/lc300-dynamic-traffic.js";

const car=(overrides={})=>({x:0,z:0,vx:0,vz:0,yawRateRadPerSec:0,massKg:1500,inertiaKgM2:2800,radiusM:2,...overrides});
test("head-on impact changes both traffic bodies with equal-and-opposite momentum",()=>{
 const a=car({x:-1.5,vx:8}),b=car({x:1.5,vx:-2});
 const r=resolveDynamicTrafficPair({a,b});
 assert.equal(r.collided,true);assert.ok(r.a.vx<8);assert.ok(r.b.vx>-2);
 const before=a.massKg*a.vx+b.massKg*b.vx;
 const after=r.a.massKg*r.a.vx+r.b.massKg*r.b.vx;
 assert.ok(Math.abs(before-after)<1e-8);
});
test("off-centre circular contact produces yaw response",()=>{
 const a=car({x:0,z:0,vx:4}),b=car({x:2.5,z:2.5,vx:0,vz:-1});
 const r=resolveDynamicTrafficPair({a,b});
 assert.equal(r.collided,true);assert.ok(Math.abs(r.a.yawRateRadPerSec)>0||Math.abs(r.b.yawRateRadPerSec)>0);
});
test("separated vehicles do not receive an impulse",()=>{
 const a=car(),b=car({x:10});
 const r=resolveDynamicTrafficPair({a,b});
 assert.equal(r.collided,false);assert.equal(r.impulseNs,0);
});
test("overlapping but separating vehicles receive correction without a second impulse",()=>{
 const a=car({x:0,vx:-1}),b=car({x:3,vx:1});
 const r=resolveDynamicTrafficPair({a,b});
 assert.equal(r.collided,true);assert.equal(r.impulseNs,0);assert.ok(r.a.x<0&&r.b.x>3);
});
test("invalid body state is rejected",()=>{
 assert.throws(()=>resolveDynamicTrafficPair({a:car({massKg:0}),b:car({x:2})}),RangeError);
});
