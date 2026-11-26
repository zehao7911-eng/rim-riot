import * as R from './core.mjs';
export class CourtView {
 constructor(element){
  const T=THREE;T.ColorManagement.legacyMode=false;this.T=T;this.root=element;this.scene=new T.Scene();this.scene.background=new T.Color(0xffd390);this.scene.fog=new T.Fog(0xffd390,28,80);
  this.camera=new T.PerspectiveCamera(46,1,.1,110);this.camera.position.set(2.1,6.4,13.7);this.renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));this.renderer.outputEncoding=T.sRGBEncoding;this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.18;this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFSoftShadowMap;element.appendChild(this.renderer.domElement);this.renderer.domElement.setAttribute('aria-label','3D basketball court');
  this.scene.add(new T.HemisphereLight(0xc9ebff,0x7a4478,.9));let sun=new T.DirectionalLight(0xffecc6,1.9);sun.position.set(-9,16,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:45});sun.shadow.bias=-.0008;sun.shadow.normalBias=.025;this.scene.add(sun);
  this.materials=new Map();this.geometries={sphere:new T.SphereGeometry(1,20,14),box:new T.BoxGeometry(1,1,1),cylinder:new T.CylinderGeometry(1,1,1,16)};
  this.stage=new T.Group();this.scene.add(this.stage);this.buildCourt();this.buildHoop();this.player=this.human(0xf9bc88,0xede9dd,0x142c47,7);this.player.group.position.set(0,0,3.6);this.stage.add(this.player.group);this.batchStatic();this.buildCity();this.ball=this.buildBall();this.scene.add(this.ball);
  this.dots=Array.from({length:27},()=>{const m=this.sphere(.055,0xfff9ca);m.castShadow=false;this.scene.add(m);return m;});this.landing=this.ring(.38,.025,0xffed89);this.scene.add(this.landing);
  this.ballShadow=this.circle(.33,0x142546,.22);this.scene.add(this.ballShadow);this.fx=[];this.shake=0;this.netPulse=0;this.lastCourt=-1;this.resize();
 }
 mat(color,roughness=.7){let key=color+'|'+roughness;if(!this.materials.has(key))this.materials.set(key,new THREE.MeshStandardMaterial({color,roughness,metalness:.02}));return this.materials.get(key);}
 mesh(geometry,mat,parent=this.stage){let m=new THREE.Mesh(geometry,mat);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 box(w,h,d,color,x=0,y=0,z=0,parent=this.stage){let m=this.mesh(this.geometries.box,this.mat(color),parent);m.scale.set(w,h,d);m.position.set(x,y,z);return m;}
 sphere(r,color,parent=this.stage){let m=this.mesh(this.geometries.sphere,this.mat(color),parent);m.scale.setScalar(r);return m;}
 cylinder(rt,rb,h,color,parent=this.stage){return this.mesh(new THREE.CylinderGeometry(rt,rb,h,16),this.mat(color),parent);}
 ring(r,width,color){let m=new THREE.Mesh(new THREE.RingGeometry(r,r+width,64),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.y=.036;return m;}
 circle(r,color,opacity){let m=new THREE.Mesh(new THREE.CircleGeometry(r,32),new THREE.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.025;return m;}
 line(points,color,r=.018,parent=this.stage){let curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));let mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,Math.max(4,points.length*3),r,5,false),this.mat(color));parent.add(mesh);return mesh;}
 sign(text,w,h,bg,fg){const c=document.createElement('canvas');c.width=1024;c.height=256;let g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,1024,256);g.strokeStyle=fg;g.lineWidth=10;g.strokeRect(16,16,992,224);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='900 '+Math.min(180,1300/text.length)+'px Arial';g.fillText(text,512,135);let t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}));}
 buildCourt(){
  this.box(13,.38,17,0x193a59,0,-.24,-1);this.floor=this.box(12.65,.12,16.6,0x197f91,0,-.025,-1);this.floor.castShadow=false;
  this.paint=this.box(5,.012,6.4,0xff782e,0,.045,-4.5);this.paint.castShadow=false;
  for(const x of [-5.8,5.8])this.box(.035,.018,15.6,0xffedc9,x,.055,-1);
  for(const z of [-8.8,6.8])this.box(11.6,.018,.04,0xffedc9,0,.055,z);
  for(const x of [-2.5,2.5])this.box(.04,.018,6.4,0xffedc9,x,.058,-4.5);
  let arc=this.ring(2.48,.035,0xffedc9);arc.position.z=-1.3;this.stage.add(arc);this.box(5,.018,.04,0xffedc9,0,.057,-1.3);
  let arc2=this.ring(5.05,.035,0xffedc9);arc2.position.z=-5.8;this.stage.add(arc2);
  this.center=this.ring(1.15,.04,0xffedc9);this.center.position.z=5.8;this.stage.add(this.center);
  // Court joints, drainage edges and painted corner graphics.
  for(let z=-8;z<7;z+=2.1){let m=this.box(12.5,.004,.012,0x226d7e,0,.049,z);m.castShadow=false;}
  for(let i=0;i<5;i++){let m=this.box(.65,.018,.12,0xffd474,-4.7+i*.12,.063,4.7+i*.32);m.rotation.y=-.65;}
  let word=this.sign('RIM RIOT',4.4,1.05,'#143c50','#ffe9b3');word.rotation.x=-Math.PI/2;word.position.set(0,.068,5.7);this.stage.add(word);
  // Warm, enclosed rooftop: side bleachers and real linked fence posts.
  for(const side of [-1,1]){
   this.box(.24,.25,17.3,0x233c53,side*6.6,.15,-1);this.box(.12,1.15,17,0x2b4c66,side*6.6,.65,-1);
   for(let z=-9;z<8;z+=2.7){this.box(.055,2.5,.055,0x24415a,side*6.6,1.8,z);}
   for(let y=1.5;y<3;y+=.38){this.box(.025,.017,17,0x68959b,side*6.6,y,-1);}
   for(let z=-8;z<8;z+=.48){this.box(.02,1.5,.02,0x68959b,side*6.6,2.2,z);}
   for(let i=0;i<3;i++)this.box(1.5,.3,4,0xeaaa6c,side*7.9,.4+i*.35,-2-i*.7);
  }
  this.box(13,.6,.4,0x244359,0,.4,-9.5);
  const board=this.sign('THE BLOCK IS YOURS',6.3,1.25,'#21334d','#f8d082');board.position.set(0,1.8,-9.22);this.stage.add(board);
  for(const x of [-5.6,5.6]){this.box(.13,8,.13,0x2b4056,x,4,-8);let m=this.box(1.8,.15,.6,0xe4d7b0,x,7.8,-7.9);for(let i=0;i<3;i++)this.box(.36,.08,.35,0xfff0bb,x-.54+i*.54,7.7,-7.85);}
  for(let i=0;i<12;i++){let side=i%2?1:-1,z=-6+Math.floor(i/2)*1.65;let fan=this.human([0xae6548,0xf5b98b,0x7e493b][i%3],[0xfc8d49,0x75c8bb,0xe5ce92,0xbd8bbe][i%4],0x263750,i%9,false);fan.group.scale.setScalar(.68);fan.group.position.set(side*(7.6+Math.sin(i)*.3),.55,z);fan.group.rotation.y=side>0?-1.35:1.35;this.stage.add(fan.group);this.pose(fan,0,0,false);}
  // Bench, spare balls, bin and a striped water cooler.
  this.box(1.5,.15,.5,0xeeba71,-5.4,.7,4);for(const x of [-5.9,-4.9])this.box(.08,.7,.35,0x203c50,x,.34,4);
  let cooler=this.cylinder(.24,.24,.7,0xff6847);cooler.position.set(5.6,.45,5);let lid=this.cylinder(.27,.27,.08,0xfff0cb);lid.position.set(5.6,.84,5);
 }
 buildHoop(){this.hoop=new THREE.Group();this.stage.add(this.hoop);let p=this.hoop;
  this.box(.3,4.1,.3,0x16374e,0,2.1,-.95,p);this.box(.95,.3,.95,0x254f64,0,.2,-.95,p);this.box(.18,.15,1.15,0xf5da9b,0,4.1,-.45,p);
  this.board=this.box(2.7,1.8,.11,0xe9f5de,0,4.43,-.7,p);this.board.material=new THREE.MeshStandardMaterial({color:0xe6f5df,transparent:true,opacity:.67,roughness:.3});
  for(const x of [-1.4,1.4])this.box(.08,1.95,.12,0x273e58,x,4.43,-.7,p);for(const y of [3.47,5.4])this.box(2.9,.08,.12,0x273e58,0,y,-.7,p);
  for(const x of [-.48,.48])this.box(.035,.67,.03,0xe85e44,x,4.1,-.63,p);for(const y of [3.77,4.44])this.box(1,.035,.03,0xe85e44,0,y,-.63,p);
  const rim=this.mesh(new THREE.TorusGeometry(.61,.055,10,56),this.mat(0xff6835,.35),p);rim.rotation.x=Math.PI/2;rim.position.y=3.6;
  this.net=new THREE.Group();this.net.position.y=3.57;p.add(this.net);
  let points=[];for(let i=0;i<16;i++){let a=i/16*Math.PI*2;for(let j=0;j<5;j++){const r=.59-j*.055,r2=.59-(j+1)*.055;let aa=a+(j%2)*Math.PI/16;points.push(new THREE.Vector3(Math.cos(aa)*r,-j*.14,Math.sin(aa)*r),new THREE.Vector3(Math.cos(aa+Math.PI/16)*r2,-(j+1)*.14,Math.sin(aa+Math.PI/16)*r2));points.push(new THREE.Vector3(Math.cos(aa)*r,-j*.14,Math.sin(aa)*r),new THREE.Vector3(Math.cos(aa-Math.PI/16)*r2,-(j+1)*.14,Math.sin(aa-Math.PI/16)*r2));}}
  this.net.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:0xfff6d7})));
 }
 human(skin,jersey,pants,number,detail=true){let g=new THREE.Group(),h={group:g,arms:[],legs:[]},oldSphere=this.geometries.sphere;if(!detail)this.geometries.sphere=this.lowSphere??=(new THREE.SphereGeometry(1,10,7));
  // Lathed, tailored torso rather than stacked primitives; shoulders share a real hierarchy.
  let shape=[new THREE.Vector2(.25,0),new THREE.Vector2(.29,.1),new THREE.Vector2(.27,.34),new THREE.Vector2(.35,.60),new THREE.Vector2(.36,.68),new THREE.Vector2(.27,.73)];
  h.torso=this.mesh(new THREE.LatheGeometry(shape,20),this.mat(jersey),g);h.torso.position.y=.99;h.torso.scale.z=.63;
  this.box(.53,.18,.32,pants,0,1.0,0,g);let neck=this.cylinder(.115,.12,.18,skin,g);neck.position.y=1.76;
  h.head=new THREE.Group();h.head.position.y=1.96;g.add(h.head);let head=this.sphere(.235,skin,h.head);head.scale.multiply(new THREE.Vector3(.92,1.15,.9));
  for(const s of [-1,1]){let ear=this.sphere(.063,skin,h.head);ear.position.set(s*.208,0,0);ear.scale.z*=.6;let eye=this.sphere(.024,0x253044,h.head);eye.position.set(s*.082,.04,-.19);let brow=this.box(.075,.018,.02,0x3d2a26,s*.082,.088,-.197,h.head);brow.rotation.z=s*.1;}
  let nose=this.sphere(.046,skin,h.head);nose.position.set(0,-.012,-.217);nose.scale.y*=1.2;let mouth=this.box(.075,.013,.015,0xa5624d,0,-.112,-.18,h.head);
  let hair=this.mesh(new THREE.SphereGeometry(.239,18,12,0,Math.PI*2,0,Math.PI*.53),this.mat(0x2d252a),h.head);hair.position.y=.1;hair.scale.set(.94,.93,.91);
  for(let i=0;i<(detail?7:3);i++){let tuft=this.sphere(.073,0x2d252a,h.head);tuft.position.set(Math.cos(i*2.4)*.12,.265+Math.sin(i)*.02,Math.sin(i*2.4)*.12);tuft.scale.multiply(new THREE.Vector3(.9,.65,.9));}
  // Jersey neck & armhole piping and an original back number.
  let neckRing=this.mesh(new THREE.TorusGeometry(.13,.022,6,24),this.mat(0xf7b951),g);neckRing.rotation.x=Math.PI/2;neckRing.position.y=1.717;
  if(detail){let badge=this.sign(String(number),.3,.27,'#ede9dd','#23415c');badge.position.set(0,1.4,.192);g.add(badge);}let stripe=this.box(.49,.035,.02,0xe5a95e,0,1.11,.19,g);
  for(const s of [-1,1]){
   let shoulder=new THREE.Group();shoulder.position.set(s*.32,1.6,0);g.add(shoulder);let upper=this.cylinder(.09,.075,.36,skin,shoulder);upper.position.y=-.17;let joint=this.sphere(.08,skin,shoulder);joint.position.y=-.35;
   let elbow=new THREE.Group();elbow.position.y=-.35;shoulder.add(elbow);let fore=this.cylinder(.076,.058,.33,skin,elbow);fore.position.y=-.16;let wristband=this.cylinder(.064,.064,.065,0xf9c24a,elbow);wristband.position.y=-.29;let hand=this.sphere(.077,skin,elbow);hand.position.y=-.355;hand.scale.multiply(new THREE.Vector3(.75,1.1,.65));h.arms.push({shoulder,elbow});
   let hip=new THREE.Group();hip.position.set(s*.155,.97,0);g.add(hip);let shorts=this.cylinder(.15,.13,.33,pants,hip);shorts.position.y=-.14;let upperLeg=this.cylinder(.105,.086,.4,skin,hip);upperLeg.position.y=-.32;let knee=new THREE.Group();knee.position.y=-.48;hip.add(knee);let shin=this.cylinder(.079,.06,.37,skin,knee);shin.position.y=-.16;let sock=this.cylinder(.069,.075,.2,0xf8ecd6,knee);sock.position.y=-.3;this.box(.17,.12,.31,0xefeee3,0,-.41,-.065,knee);this.box(.18,.045,.33,0x23445b,0,-.46,-.065,knee);for(let j=0;j<3;j++)this.box(.12,.013,.018,0x36495c,0,-.34,-.05-j*.035,knee);h.legs.push({hip,knee});
  }this.geometries.sphere=oldSphere;return h;
 }
 pose(h,t,action,aim){let crouch=aim?.12:0;h.torso.rotation.x=aim?-.08:Math.sin(t*2)*.015;h.head.rotation.y=Math.sin(t*.7)*.1;
  h.arms.forEach((a,i)=>{a.shoulder.rotation.set(aim?1.8:action>0?2.9:.14,0,i?-.13:.13);a.elbow.rotation.x=aim?.9:action>0?.10:.5;});
  h.legs.forEach((l,i)=>{l.hip.rotation.x=aim?.18:action>0?-.18:0;l.knee.rotation.x=aim?-.32:action>0?.25:0;l.hip.rotation.z=i?-.045:.045;});
  // Player faces -Z, so negative X rotation sends hands towards the hoop.
 }
 buildBall(){let c=document.createElement('canvas');c.width=512;c.height=256;let x=c.getContext('2d');x.fillStyle='#d9d9d9';x.fillRect(0,0,512,256);let seed=23;for(let i=0;i<4500;i++){seed=(seed*16807)%2147483647;let a=seed%512;seed=(seed*16807)%2147483647;let b=seed%256;x.fillStyle=i%2?'#c8c8c8':'#eeeeee';x.fillRect(a,b,1.3,1.3);}x.strokeStyle='#293b47';x.lineWidth=5;for(let a=0;a<=512;a+=128){x.beginPath();x.moveTo(a,0);x.lineTo(a,256);x.stroke();}x.beginPath();x.moveTo(0,128);x.lineTo(512,128);x.stroke();for(const off of [0,256]){x.beginPath();for(let j=0;j<=256;j++){let a=off+Math.sin(j/256*Math.PI)*84+(off?80:38);j?x.lineTo(a,j):x.moveTo(a,j);}x.stroke();}let tex=new THREE.CanvasTexture(c);tex.encoding=THREE.sRGBEncoding;let mat=new THREE.MeshStandardMaterial({map:tex,roughness:.88});let ball=new THREE.Mesh(new THREE.SphereGeometry(.23,28,20),mat);ball.castShadow=true;return ball;}
 batchStatic(){
  // Bake all stationary scenery and spectators into one mesh per material.
  this.stage.updateMatrixWorld(true);let groups=new Map(),excluded=[this.player.group,this.hoop];
  this.stage.traverse(o=>{if(!o.isMesh||!o.material?.isMeshStandardMaterial)return;let p=o;while(p){if(excluded.includes(p))return;p=p.parent;}let k=o.material.uuid;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o);});
  for(const meshes of groups.values()){if(meshes.length<2)continue;let positions=[],normals=[],uvs=[],normalM=new THREE.Matrix3();for(const m of meshes){let geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();geo.applyMatrix4(m.matrixWorld);positions.push(...geo.attributes.position.array);if(geo.attributes.normal)normals.push(...geo.attributes.normal.array);if(geo.attributes.uv)uvs.push(...geo.attributes.uv.array);geo.dispose();}let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));if(normals.length===positions.length)g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));if(uvs.length===positions.length/3*2)g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.computeBoundingSphere();let merged=new THREE.Mesh(g,meshes[0].material);merged.receiveShadow=true;merged.castShadow=false;this.stage.add(merged);for(const m of meshes)m.parent.remove(m);}
 }
 buildCity(){
  // Shared instanced facade/window geometry keeps the city inexpensive on phones.
  const towers=new THREE.InstancedMesh(this.geometries.box,this.mat(0xb28583),34),wins=new THREE.InstancedMesh(this.geometries.box,this.mat(0xf7dcaa),450);let m=new THREE.Object3D(),n=0;
  for(let i=0;i<34;i++){let side=i%2?-1:1,x=side*(10+(i%5)*3.2),z=-14-Math.floor(i/2)*3.5,h=5+(i*7%13);m.position.set(x,h/2-2,z);m.scale.set(2.6,h,3);m.rotation.set(0,0,0);m.updateMatrix();towers.setMatrixAt(i,m.matrix);towers.setColorAt(i,new THREE.Color([0xa97578,0xd29b83,0x897b9f,0xa59cb4][i%4]));for(let y=0;y<h-2;y+=1.4)for(let k=-1;k<=1;k++){if(n>=450)break;m.position.set(x+k*.67,y-.6,z+1.52);m.scale.set(.3,.5,.022);m.updateMatrix();wins.setMatrixAt(n++,m.matrix);}}
  wins.count=n;towers.instanceMatrix.needsUpdate=true;wins.instanceMatrix.needsUpdate=true;this.scene.add(towers,wins);
  for(let i=0;i<4;i++){const cloud=this.sphere(2.8,0xffebcf,this.scene);cloud.scale.set(2.8,.35,1);cloud.position.set(-18+i*12,16+i%2*2,-38-i*3);cloud.castShadow=false;}
 }
 configure(court){if(this.lastCourt===court)return;const p=R.COURTS[court];this.lastCourt=court;this.scene.background.setHex(p.sky);this.scene.fog.color.setHex(p.sky);this.floor.material=this.mat(p.floor);this.paint.material=this.mat(p.accent);}
 resize(){let {width,height}=this.root.getBoundingClientRect();this.width=width;this.height=height;this.camera.aspect=width/height;this.camera.updateProjectionMatrix();this.renderer.setSize(width,height,false);}
 burst(point,power=1){this.netPulse=1;this.shake=.05*power;for(let i=0;i<38;i++){let m=this.box(.055,.09,.025,[0xffd36d,0xff6845,0xf8f4ce,0x54d9c6][i%4],point.x,point.y,point.z,this.scene);m.castShadow=false;this.fx.push({m,v:new THREE.Vector3((Math.random()-.5)*5,Math.random()*4+1,(Math.random()-.5)*4),life:1.25});}}
 render(r,{time,phase,aim,dx=0,up=.18,shotPose=0,ballStyle=0},dt){
  this.configure(r.court);let hoop=R.hoopAt(r),origin=phase==='home'?{x:0,y:2.1,z:this.height<680?-.3:1.1}:R.originFor(r);this.hoop.position.set(hoop.x,0,hoop.z);this.player.group.position.set(origin.x,Math.max(0,Math.sin(Math.min(1,shotPose)*Math.PI)*.24),origin.z+.22);this.pose(this.player,time,shotPose,aim);
  const home=phase==='home',outro=phase==='outro';let intro=phase==='intro'?Math.max(0,1-time/1.3):0;let camX=outro?origin.x+2.6:home?1.4:1.8+origin.x*.7+intro*2,camY=outro?4.2:home?5.8:6.4,camZ=outro?9.8:home?12.8:13.7;
  this.camera.position.lerp(new THREE.Vector3(camX,camY,camZ),home?.035:.10);let look=outro?new THREE.Vector3(origin.x,1.7,origin.z):home?new THREE.Vector3(.1,2,-1.7):new THREE.Vector3(origin.x*.65,2.1,-1.65);this.camera.lookAt(look);this.shake*=Math.exp(-dt*15);this.camera.position.x+=Math.sin(time*65)*this.shake;this.player.group.rotation.y=home||outro?2.55:0;if(outro){this.player.head.rotation.x=-.1;if(r.makes>=R.COURTS[r.court].goal)this.player.arms.forEach((a,i)=>{a.shoulder.rotation.x=2.7+Math.sin(time*12+i)*.15;a.shoulder.rotation.z=i?-.4:.4;});}
  let b=home?null:r.ball,dribble=Math.abs(Math.sin(time*3));if(b){this.ball.position.set(b.x,b.y,b.z);this.ball.rotation.x+=dt*6;this.ball.rotation.z+=dt*1.5;}else{this.ball.position.set(origin.x+(home?-.35:.25),aim?2.0:home?.28+dribble*1.03:1.25,origin.z+(home?.28:-.28));this.ball.rotation.y+=dt*.9;}
  const palette=[0xef832e,0x64d6ec,0xa47cff,0xffd15f];this.ball.material.color.setHex(palette[ballStyle]);this.ballShadow.position.set(this.ball.position.x,.03,this.ball.position.z);this.ballShadow.scale.setScalar(1+this.ball.position.y*.08);this.ballShadow.material.opacity=.22/(1+this.ball.position.y*.2);
  let target=R.aimFor(r,dx,up),v=R.calculateInitialVelocity(origin,target),show=phase==='play'&&aim&&r.phase==='ready';for(let i=0;i<this.dots.length;i++){let m=this.dots[i];m.visible=show;if(show){let t=i/26*1.48;m.position.set(origin.x+v.x*t,origin.y+v.y*t-4.9*t*t,origin.z+v.z*t);m.scale.setScalar(.055*(.58+i/50));}}this.landing.visible=show;this.landing.position.set(target.x,.07,target.z);
  this.netPulse*=Math.exp(-dt*4);this.net.scale.set(1+this.netPulse*.08,1+this.netPulse*.7,1+this.netPulse*.08);this.net.rotation.z=Math.sin(time*27)*this.netPulse*.1;
  for(let i=this.fx.length-1;i>=0;i--){let f=this.fx[i];f.life-=dt;f.v.y-=7*dt;f.m.position.addScaledVector(f.v,dt);f.m.rotation.x+=dt*7;f.m.rotation.z+=dt*4;if(f.life<=0){this.scene.remove(f.m);this.fx.splice(i,1);}}this.renderer.render(this.scene,this.camera);
 }
}

