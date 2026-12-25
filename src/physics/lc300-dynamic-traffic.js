/**
 * Equal-and-opposite planar rigid-body impulse for two moving traffic bodies.
 * Coordinates use X/Z and yaw about +Y. Circular contact radii are a robust,
 * inexpensive broad/narrow-phase approximation for the traffic prototypes.
 */
function finite(name,v){if(!Number.isFinite(v))throw new RangeError(name+" must be finite.");}
function cross2(ax,az,bx,bz){return az*bx-ax*bz;}
export function resolveDynamicTrafficPair({a,b,restitution=0.06,friction=0.38,positionCorrection=0.75,slopM=0.01}){
  if(!a||!b)throw new TypeError("Both traffic bodies are required.");
  for(const [id,body] of [["a",a],["b",b]]){
    for(const key of ["x","z","vx","vz","yawRateRadPerSec","massKg","inertiaKgM2","radiusM"]) finite(id+"."+key,body[key]);
    if(body.massKg<=0||body.inertiaKgM2<=0||body.radiusM<=0)throw new RangeError("Traffic body mass, inertia and radius must be positive.");
  }
  for(const [name,value] of Object.entries({restitution,friction,positionCorrection,slopM}))finite(name,value);
  if(restitution<0||restitution>1||friction<0||positionCorrection<0||positionCorrection>1||slopM<0)throw new RangeError("Invalid contact parameters.");
  let dx=b.x-a.x,dz=b.z-a.z;
  let distance=Math.hypot(dx,dz);
  const penetration=a.radiusM+b.radiusM-distance;
  if(penetration<=0)return Object.freeze({collided:false,a:Object.freeze({...a}),b:Object.freeze({...b}),impulseNs:0,impactSpeedMps:0});
  if(distance<1e-9){dx=1;dz=0;distance=1;}
  const nx=dx/distance,nz=dz/distance;
  const tx=-nz,tz=nx;
  const raX=nx*a.radiusM,raZ=nz*a.radiusM;
  const rbX=-nx*b.radiusM,rbZ=-nz*b.radiusM;
  const vaX=a.vx+a.yawRateRadPerSec*raZ;
  const vaZ=a.vz-a.yawRateRadPerSec*raX;
  const vbX=b.vx+b.yawRateRadPerSec*rbZ;
  const vbZ=b.vz-b.yawRateRadPerSec*rbX;
  const rvX=vbX-vaX,rvZ=vbZ-vaZ;
  const vn=rvX*nx+rvZ*nz;
  const raN=cross2(raX,raZ,nx,nz);
  const rbN=cross2(rbX,rbZ,nx,nz);
  const invMass=1/a.massKg+1/b.massKg+(raN*raN)/a.inertiaKgM2+(rbN*rbN)/b.inertiaKgM2;
  let jn=0;
  let avx=a.vx,avz=a.vz,bvx=b.vx,bvz=b.vz,awy=a.yawRateRadPerSec,bwy=b.yawRateRadPerSec;
  if(vn<0){
    jn=-(1+restitution)*vn/invMass;
    avx-=jn*nx/a.massKg;avz-=jn*nz/a.massKg;
    bvx+=jn*nx/b.massKg;bvz+=jn*nz/b.massKg;
    awy-=jn*raN/a.inertiaKgM2;bwy+=jn*rbN/b.inertiaKgM2;
    const postRvX=(vbX+jn*nx/b.massKg+((bwy-b.yawRateRadPerSec)*rbZ))-(vaX-jn*nx/a.massKg+((awy-a.yawRateRadPerSec)*raZ));
    const postRvZ=(vbZ+jn*nz/b.massKg-((bwy-b.yawRateRadPerSec)*rbX))-(vaZ-jn*nz/a.massKg-((awy-a.yawRateRadPerSec)*raX));
    const vt=postRvX*tx+postRvZ*tz;
    const raT=cross2(raX,raZ,tx,tz),rbT=cross2(rbX,rbZ,tx,tz);
    const invT=1/a.massKg+1/b.massKg+(raT*raT)/a.inertiaKgM2+(rbT*rbT)/b.inertiaKgM2;
    const jt=Math.max(-friction*jn,Math.min(friction*jn,-vt/invT));
    avx-=jt*tx/a.massKg;avz-=jt*tz/a.massKg;
    bvx+=jt*tx/b.massKg;bvz+=jt*tz/b.massKg;
    awy-=jt*raT/a.inertiaKgM2;bwy+=jt*rbT/b.inertiaKgM2;
  }
  const correction=Math.max(0,penetration-slopM)*positionCorrection/(1/a.massKg+1/b.massKg);
  const aShare=correction/a.massKg,bShare=correction/b.massKg;
  const nextA=Object.freeze({...a,x:a.x-nx*aShare,z:a.z-nz*aShare,vx:avx,vz:avz,yawRateRadPerSec:awy});
  const nextB=Object.freeze({...b,x:b.x+nx*bShare,z:b.z+nz*bShare,vx:bvx,vz:bvz,yawRateRadPerSec:bwy});
  return Object.freeze({collided:true,a:nextA,b:nextB,normalX:nx,normalZ:nz,penetrationM:penetration,impulseNs:jn,impactSpeedMps:Math.max(0,-vn)});
}
