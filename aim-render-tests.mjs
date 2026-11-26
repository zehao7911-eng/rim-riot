// Exercise the actual renderer update with real Three.js transforms, without a GPU.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import * as R from './core.mjs';
const require=createRequire(import.meta.url);
globalThis.THREE=require('./vendor/three.min.js');
const {CourtView}=await import('./art.mjs'),T=globalThis.THREE;
const sphere=new T.SphereGeometry(1,12,8),material=new T.MeshStandardMaterial();
sphere.computeBoundingSphere();
const view=Object.assign(Object.create(CourtView.prototype),{
 scene:new T.Scene(),camera:new T.PerspectiveCamera(46,390/844,.1,110),height:844,
 hoop:new T.Group(),player:{group:new T.Group(),head:new T.Group(),arms:[]},
 ball:new T.Mesh(sphere,material.clone()),ballShadow:new T.Mesh(sphere,material.clone()),
 dots:Array.from({length:27},()=>new T.Mesh(sphere,material)),landing:new T.Group(),
 net:new T.Group(),netPulse:0,shake:0,fx:[],
 configure(){},pose(){},renderer:{render(){}}
});
let checks=0;const ok=(v,message)=>{assert(v,message);checks++;};
const r=R.makeRound();
// The original bug enlarged unit-sphere markers to 0.58..1.10 world-unit radii.
for(let frame=0;frame<240;frame++){
 view.render(r,{time:frame/60,phase:'play',aim:true,dx:Math.sin(frame/30)*.16,up:.18,ballStyle:0},1/60);
 for(const dot of view.dots){
  const radius=sphere.boundingSphere.radius*dot.scale.x;
  ok(dot.visible&&radius>=.031&&radius<=.061,'held/dragged aim stays a small dotted arc');
 }
}
ok(view.dots.every((dot,i)=>i===0||dot.position.distanceTo(view.dots[i-1].position)>.1),'trajectory markers remain separated');
for(const state of [{phase:'play',aim:false},{phase:'home',aim:true},{phase:'intro',aim:true},{phase:'result',aim:true}]){
 view.render(r,{time:5,ballStyle:0,...state},1/60);
 ok(view.dots.every(dot=>!dot.visible)&&!view.landing.visible,'no stale preview after release, home, intro or result');
}
R.launch(r,0,.18);view.render(r,{time:6,phase:'play',aim:true,ballStyle:0},1/60);
ok(view.dots.every(dot=>!dot.visible)&&!view.landing.visible,'committed shot hides the preview even with a stale aim flag');
ok(view.player.group.scale.x===1&&view.ball.scale.x===1,'preview updates do not change character or ball scale');
console.log(JSON.stringify({checks,scope:'actual CourtView.render: held/dragged aim geometry, visibility and scale isolation'}));
