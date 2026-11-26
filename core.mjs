// Basketball Simulator adaptation: see SOURCE-PROVENANCE.md and upstream/.
export const COURTS=[
 {name:'SUNSET BLOCK',goal:4,sky:0xffd390,floor:0x197f91,accent:0xff782e,move:0,wind:0},
 {name:'SIDE STREET',goal:5,sky:0xffc0a6,floor:0x4944a3,accent:0xffc543,move:0,wind:0},
 {name:'THE ROOFTOP',goal:5,sky:0xa2d7ec,floor:0x007f85,accent:0xff5d7b,move:.8,wind:0},
 {name:'GOLDEN HOUR',goal:6,sky:0xfbbd7b,floor:0x6850a2,accent:0xffac35,move:0,wind:.45},
 {name:'NEON HEIGHTS',goal:6,sky:0x6878b9,floor:0x155675,accent:0xf44b96,move:1.1,wind:0},
 {name:'THE BIG FINISH',goal:7,sky:0xc1d9f0,floor:0x2c7c82,accent:0xffa222,move:.75,wind:.25}
];
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function sanitize(p={}){return {stars:Array.from({length:6},(_,i)=>clamp(Math.floor(Number(p.stars?.[i])||0),0,3)),best:clamp(Math.floor(Number(p.best)||0),0,1000000),rewards:{like:p.rewards?.like===true,comment:p.rewards?.comment===true},sound:p.sound!==false,ball:clamp(Math.floor(Number(p.ball)||0),0,3)};}
export function merge(local,cloud){let a=sanitize(local),b=sanitize(cloud);return {...a,stars:a.stars.map((s,i)=>Math.max(s,b.stars[i])),best:Math.max(a.best,b.best),rewards:{like:a.rewards.like||b.rewards.like,comment:a.rewards.comment||b.rewards.comment}};}
export function starTotal(p){return sanitize(p).stars.reduce((a,b)=>a+b,0);}
export function ballUnlocked(p,i){return i===0||i===1&&starTotal(p)>=3||i===2&&(starTotal(p)>=9||p.rewards.like)||i===3&&(starTotal(p)>=15||p.rewards.comment);}
export function makeRound(court=0){return {v:1,court:clamp(court|0,0,5),shot:0,makes:0,points:0,chain:0,phase:'ready',time:0,ball:null,outcomes:[],elapsed:0,finished:false};}
export function restore(raw){if(!raw||raw.v!==1||!Array.isArray(raw.outcomes)||raw.outcomes.length>9)return null;const r=makeRound(raw.court);r.outcomes=raw.outcomes.map(o=>o===true);r.shot=r.outcomes.length;r.makes=r.outcomes.filter(Boolean).length;r.points=clamp(raw.points|0,0,10000);r.chain=clamp(raw.chain|0,0,9);r.elapsed=clamp(Number(raw.elapsed)||0,0,100000);r.finished=r.shot>=9;r.phase=r.finished?'result':'ready';
 const b=raw.ball;if(!r.finished&&raw.phase==='flight'&&b&&['x','y','z','age'].every(k=>Number.isFinite(b[k])&&Math.abs(b[k])<100)&&b.v&&['x','y','z'].every(k=>Number.isFinite(b.v[k])&&Math.abs(b.v[k])<60)){r.ball={x:b.x,y:b.y,z:b.z,age:clamp(b.age,0,4),v:{...b.v},old:{x:b.x,y:b.y,z:b.z},scored:b.scored===true,bank:b.bank===true,bounces:clamp(b.bounces|0,0,3)};r.phase='flight';if(r.ball.scored)r.makes++;}return r;}
export function hoopAt(r,t=r.elapsed){const c=COURTS[r.court];return {x:c.move*Math.sin(t*.85),y:3.6,z:-5.8};}
export function originFor(r){return {x:r.court===0?0:Math.sin(r.shot*1.8+r.court)*1.7,y:2.1,z:3.6+(r.court>2?.8:0)};}
export function aimFor(r,dx,up){let h=hoopAt(r,r.elapsed+1.3),o=originFor(r),range=.18+(o.z-3.6)*.02+Math.abs(o.x)*.006;return {...h,x:h.x+o.x*.4+clamp(dx,-.5,.5)*7,z:h.z+clamp((up-range)*24,-3,3)};}
// Adapted from upstream calculateInitialVelocity(), retaining the target / flight-time
// horizontal-speed decomposition. Vertical launch is corrected to meet the target.
export function calculateInitialVelocity(startPos,adjustedTarget,flightTime=1.3){
 const direction={x:adjustedTarget.x-startPos.x,y:adjustedTarget.y-startPos.y,z:adjustedTarget.z-startPos.z};
 const horizontalDistance=Math.hypot(direction.x,direction.z);
 const horizontalSpeed=horizontalDistance/flightTime;
 const verticalSpeed=9.8*flightTime/2+direction.y/flightTime;
 const velocity={x:direction.x/(horizontalDistance||1)*horizontalSpeed,y:verticalSpeed,z:direction.z/(horizontalDistance||1)*horizontalSpeed};
 const currentSpeed=Math.hypot(velocity.x,velocity.y,velocity.z),maxSpeed=15;
 if(currentSpeed>maxSpeed)for(const k of ['x','y','z'])velocity[k]*=maxSpeed/currentSpeed;
 return velocity;
}
export function launch(r,dx,up){if(r.finished||r.phase!=='ready')return false;const p=originFor(r),target=aimFor(r,dx,up);r.ball={...p,v:calculateInitialVelocity(p,target),old:{...p},age:0,scored:false,bank:false,bounces:0};r.phase='flight';r.time=0;return true;}
// Upstream descending-rim-plane scoring and board AABB/reflection adapted to moving hoops,
// swept collisions and substeps. No wall-clock cooldown / delayed reset callbacks remain.
export function checkBasketScore(ball,hoop){if(ball.scored||ball.v.y>=-.05)return false;const y=hoop.y+.14;if(!(ball.old.y>y&&ball.y<=y))return false;const a=(ball.old.y-y)/(ball.old.y-ball.y);const x=ball.old.x+(ball.x-ball.old.x)*a,z=ball.old.z+(ball.z-ball.old.z)*a;if(Math.hypot(x-hoop.x,z-hoop.z)<.48){ball.scored=true;ball.v.x*=.6;ball.v.z*=.6;return true;}return false;}
export function checkBackboardCollision(ball,hoop){if(ball.bank||ball.v.z>=0)return false;const front=hoop.z-.70+.22;if(ball.old.z>front&&ball.z<=front){const a=(ball.old.z-front)/(ball.old.z-ball.z),x=ball.old.x+(ball.x-ball.old.x)*a,y=ball.old.y+(ball.y-ball.old.y)*a;if(Math.abs(x-hoop.x)<1.35&&y>3.5&&y<5.45){ball.z=front;ball.v.z*= -.88;ball.v.x*=.87;ball.v.y*=.91;ball.bank=true;return true;}}return false;}
export function advance(r,dt){const events=[];if(r.finished||!['ready','flight','settle'].includes(r.phase))return events;r.elapsed+=dt;r.time+=dt;if(r.phase==='ready')return events;if(r.phase==='settle'){if(r.time>.8){r.ball=null;r.phase=r.shot>=9?'result':'ready';r.finished=r.shot>=9;if(r.finished)events.push({type:'end'});}return events;}
 let b=r.ball;for(let i=0;i<4;i++){const d=dt/4;b.old={x:b.x,y:b.y,z:b.z};b.age+=d;b.v.y-=9.8*d;b.v.x+=COURTS[r.court].wind*d;b.x+=b.v.x*d;b.y+=b.v.y*d;b.z+=b.v.z*d;let hoop=hoopAt(r);
  if(checkBasketScore(b,hoop)){r.makes++;r.chain++;const pts=100+(r.chain-1)*25+(b.bank?50:0);r.points+=pts;events.push({type:'score',bank:b.bank,points:pts,chain:r.chain});}
  if(checkBackboardCollision(b,hoop))events.push({type:'board'});
  // A torus contact only outside the valid inner opening; avoids invisible rim walls.
  let dRing=Math.hypot(b.x-hoop.x,b.z-hoop.z);if(!b.scored&&Math.abs(b.y-hoop.y)<.17&&dRing>.48&&dRing<.83){b.v.y=Math.abs(b.v.y)*.42;b.v.x+=(b.x-hoop.x)*1.8;b.v.z+=(b.z-hoop.z)*1.8;events.push({type:'rim'});}
  if(b.y<.23&&b.v.y<0){b.y=.23;b.v.y*=-.45;b.v.x*=.77;b.v.z*=.77;b.bounces++;events.push({type:'bounce'});}
 }
 if(b.age>3.4||b.bounces>0||b.scored&&b.y<1.6){const made=b.scored;r.outcomes.push(made);r.shot++;if(!made){r.chain=0;events.push({type:'miss'});}r.phase='settle';r.time=0;events.push({type:'checkpoint'});}return events;}
export function finishProfile(profile,r){const p=sanitize(profile);p.best=Math.max(p.best,r.points);const goal=COURTS[r.court].goal,stars=r.makes>=goal?(r.makes>=8?3:r.makes>=goal+1?2:1):0;p.stars[r.court]=Math.max(p.stars[r.court],stars);return p;}
