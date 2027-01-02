/* شركة المجد — غرفة عمليات 3D حقيقية (Three.js) */
import * as THREE from 'three';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';
import { clone as skeletonClone } from './vendor/utils/SkeletonUtils.js';

const TZ = 'Africa/Cairo';
const ON = ['research','write','render','design','analyze','working'];
const MOBILE = window.innerWidth < 900;
const cv = document.getElementById('cv');
const roomEl = document.getElementById('room');

/* ---------- مشهد ---------- */
const renderer = new THREE.WebGLRenderer({canvas:cv, antialias:!MOBILE, powerPreference:'high-performance'});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.22;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, MOBILE?1.5:2));

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101a24);
scene.fog = new THREE.Fog(0x0d151d, 34, 62);

const DBG = new URLSearchParams(location.search).has('zoom');
const REC = new URLSearchParams(location.search).has('rec');
const VIEW = DBG ? {h:6.5, pos:[6,7,9], at:[-9.4,0.9,-5.6]} : (MOBILE ? {h:12.6, pos:[5.6,10.5,14], at:[0,1.1,0.4]} : {h:15.2, pos:[7.6,9.0,16], at:[0,1.0,0.2]});
const camera = new THREE.OrthographicCamera(-10,10,7,-7,0.1,140);
camera.position.set(...VIEW.pos);
camera.lookAt(...VIEW.at);

/* ---------- إضاءة ---------- */
scene.add(new THREE.HemisphereLight(0xcfe4ff, 0x2a3a4a, 1.85));
scene.add(new THREE.AmbientLight(0x9fc4e8, 0.55));
const key = new THREE.DirectionalLight(0xfff2e2, 3.1);
key.position.set(7,16,10);
key.castShadow = true;
key.shadow.mapSize.set(MOBILE?1024:2048, MOBILE?1024:2048);
const sc = key.shadow.camera;
sc.left=-16; sc.right=16; sc.top=16; sc.bottom=-16; sc.near=1; sc.far=50;
key.shadow.bias=-0.0011; key.shadow.normalBias=0.028;
scene.add(key);
const fill = new THREE.DirectionalLight(0x8fc0ff, 0.95);
fill.position.set(-10,8,-7);
scene.add(fill);

/* ---------- خامات ---------- */
const M = {
  floor: new THREE.MeshStandardMaterial({color:0x2e4256, roughness:0.92, metalness:0.02}),
  wall:  new THREE.MeshStandardMaterial({color:0x3a4f63, roughness:0.95}),
  wall2: new THREE.MeshStandardMaterial({color:0x32465a, roughness:0.95}),
  rug:   new THREE.MeshStandardMaterial({color:0x35586f, roughness:1}),
  wood:  new THREE.MeshStandardMaterial({color:0x40566d, roughness:0.62, metalness:0.12}),
  woodD: new THREE.MeshStandardMaterial({color:0x1d2a36, roughness:0.8}),
  metal: new THREE.MeshStandardMaterial({color:0x3b4b5c, roughness:0.45, metalness:0.6}),
  dark:  new THREE.MeshStandardMaterial({color:0x121a22, roughness:0.7}),
  white: new THREE.MeshStandardMaterial({color:0xeef6ff, roughness:0.6}),
  paper: new THREE.MeshStandardMaterial({color:0xf2f7ff, roughness:0.85}),
  leaf:  new THREE.MeshStandardMaterial({color:0x2f8f5b, roughness:0.85}),
  pot:   new THREE.MeshStandardMaterial({color:0x2a3a44, roughness:0.8}),
};
const box = (w,h,d,mat,x,y,z,parent)=>{
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; (parent||scene).add(m); return m;
};

/* ---------- تخطيط ---------- */
const LAY = MOBILE ? {
  halfW:5.0, backZ:-6.4, frontZ:6.6,
  desks:[[-3.2,-4.4],[0,-4.4],[3.2,-4.4],[-3.2,-0.6],[0,-0.6],[3.2,-0.6],[0,3.0]],
  shelf:[-3.8,-5.9,0], cab:[3.9,-5.8], rack:[5.6,-2.4], plants:[[-4.4,5.2,0.8],[4.4,1.8,0.8]],
  aisle:-2.4
} : {
  halfW:8.6, backZ:-7.6, frontZ:7.4,
  desks:[[-5.6,-5.2],[0,-5.2],[5.6,-5.2],[-5.6,-0.4],[0,-0.4],[5.6,-0.4],[0,3.4]],
  shelf:[-6.6,-6.9,0.05], cab:[6.9,-6.8], rack:[9.2,-2.6], plants:[[-8.0,6.2,0.95],[8.0,2.2,0.9],[-8.0,-3.4,0.8]],
  aisle:-2.8
};

/* ---------- أرضية وحيطان ---------- */
const W = LAY.halfW*2, D = LAY.frontZ-LAY.backZ, CZ = (LAY.frontZ+LAY.backZ)/2;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(W+1.6, D+1.6), M.floor);
floor.rotation.x = -Math.PI/2; floor.position.set(0,0,CZ); floor.receiveShadow = true; scene.add(floor);
const grid = new THREE.GridHelper(W+1.6, MOBILE?10:16, 0x2a4155, 0x1b2a36);
grid.position.set(0,0.006,CZ); grid.material.opacity = 0.3; grid.material.transparent = true; scene.add(grid);
const rug = new THREE.Mesh(new THREE.PlaneGeometry(W-3.2, D-3.4), M.rug);
rug.rotation.x = -Math.PI/2; rug.position.set(0,0.012,CZ); rug.receiveShadow = true; scene.add(rug);
box(W+1.6,4.6,0.3,M.wall,0,2.3,LAY.backZ-0.15);
box(0.3,4.6,D+1.6,M.wall2,-LAY.halfW-0.7,2.3,CZ);
box(0.3,4.6,D+1.6,M.wall2,LAY.halfW+0.7,2.3,CZ);
// نافذة
const winW = MOBILE?3.0:4.6;
box(winW,2.4,0.12,new THREE.MeshStandardMaterial({color:0x0b1c2c,emissive:0x143f5c,emissiveIntensity:0.85,roughness:0.4}),0,2.6,LAY.backZ-0.05);
for(let i=-1;i<=1;i++) box(0.08,2.4,0.14,M.metal,i*(winW/3),2.6,LAY.backZ);
// لوحة
box(2.0,1.2,0.08,new THREE.MeshStandardMaterial({color:0x123024,emissive:0x1c6b46,emissiveIntensity:0.45,roughness:0.6}),-LAY.halfW+1.6,2.7,LAY.backZ-0.05);
// ساعة حيطة
const ckX = LAY.halfW-0.9, ckY = 3.1, ckZ = LAY.backZ-0.02;
const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.4,28), new THREE.MeshStandardMaterial({color:0x0d151d, roughness:0.5}));
clockFace.position.set(ckX,ckY,ckZ); scene.add(clockFace);
const clockRing = new THREE.Mesh(new THREE.TorusGeometry(0.4,0.028,8,28), M.metal);
clockRing.position.set(ckX,ckY,ckZ+0.01); scene.add(clockRing);
const hHand = new THREE.Mesh(new THREE.BoxGeometry(0.03,0.24,0.02), M.white);
hHand.geometry.translate(0,0.12,0); hHand.position.set(ckX,ckY,ckZ+0.04); scene.add(hHand);
const mHand = new THREE.Mesh(new THREE.BoxGeometry(0.024,0.33,0.02), M.white);
mHand.geometry.translate(0,0.165,0); mHand.position.set(ckX,ckY,ckZ+0.05); scene.add(mHand);
// لمبات سقف
const lampXs = MOBILE?[-2.6,2.6]:[-7,0,7];
lampXs.forEach(x=>{
  box(1.6,0.08,0.5,new THREE.MeshStandardMaterial({color:0x0e161e,emissive:0xffe6b8,emissiveIntensity:1.8,roughness:0.4}),x,4.2,CZ-1.5).castShadow=false;
  const pl=new THREE.PointLight(0xffe3b0, MOBILE?30:42, 18, 2); pl.position.set(x,3.9,CZ-1.2); scene.add(pl);
});

/* ---------- مكاتب ---------- */
function makeDesk(x,z){
  const g = new THREE.Group(); g.position.set(x,0,z); scene.add(g);
  box(2.7,0.09,1.05,M.wood,0,0.78,0,g);
  [[-1.22,-0.46],[1.22,-0.46],[-1.22,0.46],[1.22,0.46]].forEach(([lx,lz])=>box(0.10,0.80,0.10,M.woodD,lx,0.40,lz,g));
  box(2.5,0.20,0.05,M.woodD,0,0.62,-0.50,g);
  // شاشة على جنب عشان الشخص يبان
  const mon = new THREE.Group(); mon.position.set(-0.86,0.83,-0.06); mon.rotation.y = Math.PI + 0.16; g.add(mon);
  box(0.09,0.20,0.09,M.dark,0,0.10,0,mon);
  box(0.92,0.54,0.05,M.dark,0,0.47,0,mon);
  const mat = new THREE.MeshStandardMaterial({color:0x08131c, emissive:0x2ec4ff, emissiveIntensity:0.85, roughness:0.35});
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.82,0.44), mat);
  scr.position.set(0,0.47,0.032); mon.add(scr);
  const backGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.76,0.4), new THREE.MeshStandardMaterial({color:0x0b2233, emissive:0x1e7fa8, emissiveIntensity:0.5, roughness:0.5}));
  backGlow.position.set(0,0.47,-0.031); backGlow.rotation.y = Math.PI; mon.add(backGlow);
  box(0.60,0.03,0.20,M.dark,-0.72,0.83,0.30,g);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.05,0.12,10), M.white);
  cup.position.set(0.95,0.85,0.24); cup.castShadow=true; g.add(cup);
  box(0.34,0.02,0.24,M.paper,-1.0,0.835,0.26,g);
  for(let i=0;i<3;i++){ const pp=box(0.38,0.012,0.27,M.paper,-0.30+i*0.30,0.833+i*0.008,0.30,g); pp.rotation.y=(i-1)*0.14; }
  box(0.30,0.09,0.24,M.paper,0.34,0.87,0.28,g);
  // كرسي
  const ch = new THREE.Group(); ch.position.set(-0.15,0,-0.72); g.add(ch);
  const chairMat = new THREE.MeshStandardMaterial({color:0x3d5165, roughness:0.7});
  box(0.60,0.10,0.56,chairMat,0,0.48,0,ch);
  box(0.60,0.44,0.08,chairMat,0,0.70,-0.28,ch);
  box(0.07,0.46,0.07,M.metal,0,0.24,0,ch);
  box(0.46,0.05,0.46,M.metal,0,0.03,0,ch);
  return {screen:mat, seat:{x:x-0.15, z:z-0.72}};
}
const desks = LAY.desks.map(([x,z])=>makeDesk(x,z));

/* ---------- أرشيف وخزانة وسيرفر ---------- */
function makeShelf(x,z,rot){
  const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=rot||0; scene.add(g);
  const w = MOBILE?2.6:3.2;
  box(w,0.1,0.62,M.woodD,0,0.06,0,g);
  box(w,0.1,0.62,M.woodD,0,2.3,0,g);
  box(0.1,2.4,0.62,M.woodD,-w/2+0.05,1.2,0,g);
  box(0.1,2.4,0.62,M.woodD,w/2-0.05,1.2,0,g);
  box(w,2.4,0.06,M.woodD,0,1.2,-0.28,g);
  const cols=[0x2b4a63,0x3d5a45,0x5a4636,0x4a3a5c,0x2f5158,0x4b3b3b];
  const n = MOBILE?7:9, step=(w-0.3)/n;
  for(let r=0;r<3;r++){
    const y=0.34+r*0.66;
    box(w-0.2,0.05,0.56,M.woodD,0,y,0,g);
    for(let c=0;c<n;c++){
      const mat=new THREE.MeshStandardMaterial({color:cols[(r*n+c)%cols.length],roughness:0.85});
      const h=0.28+((r+c)%3)*0.06;
      const b=box(step*0.72,h,0.4,mat,-w/2+0.2+c*step,y+0.05+h/2,0,g);
      b.castShadow=false;
    }
  }
  return g;
}
makeShelf(LAY.shelf[0],LAY.shelf[1],LAY.shelf[2]||0);
const cab = new THREE.Group(); cab.position.set(LAY.cab[0],0,LAY.cab[1]); scene.add(cab);
box(2.0,1.7,0.9,M.wood,0,0.85,0,cab);
for(let i=0;i<3;i++){ box(1.8,0.46,0.06,M.woodD,0,0.32+i*0.55,0.47,cab); box(0.5,0.05,0.06,M.metal,0,0.32+i*0.55,0.52,cab); }
const rack = new THREE.Group(); rack.position.set(LAY.rack[0],0,LAY.rack[1]); rack.rotation.y=-0.5; scene.add(rack);
box(1.2,2.0,0.9,M.dark,0,1.0,0,rack);
const leds=[];
for(let i=0;i<8;i++){
  const led=box(0.05,0.03,0.03,new THREE.MeshStandardMaterial({color:0x0affa0,emissive:0x22ff88,emissiveIntensity:2}),-0.45+(i%2)*0.14,0.35+Math.floor(i/2)*0.2,0.47,rack);
  led.castShadow=false; leds.push(led);
}
function plant(x,z,s){
  const g=new THREE.Group(); g.position.set(x,0,z); g.scale.setScalar(s||1); scene.add(g);
  const pot=new THREE.Mesh(new THREE.CylinderGeometry(0.28,0.22,0.42,10),M.pot); pot.position.y=0.21; pot.castShadow=true; g.add(pot);
  for(let i=0;i<6;i++){ const l=new THREE.Mesh(new THREE.SphereGeometry(0.24,6,5),M.leaf); l.position.set(Math.cos(i)*0.16,0.6+Math.sin(i*2)*0.2,Math.sin(i)*0.16); l.scale.set(1,1.5,1); l.castShadow=true; g.add(l); }
  return g;
}
LAY.plants.forEach(([x,z,s])=>plant(x,z,s));
// طابعة وصناديق ورق على الأرض
(function(){
  const g=new THREE.Group(); g.position.set(LAY.cab[0]-2.6,0,LAY.cab[1]-0.2); scene.add(g);
  box(0.9,0.75,0.7,M.woodD,0,0.38,0,g);
  box(0.8,0.08,0.6,M.dark,0,0.80,0,g);
  box(0.7,0.05,0.45,M.paper,0,0.86,0.02,g);
  const p2=new THREE.Group(); p2.position.set(LAY.shelf[0]+2.0,0,LAY.shelf[1]+1.0); scene.add(p2);
  box(0.7,0.5,0.5,M.paper,0,0.25,0,p2); box(0.66,0.45,0.46,M.wood,0.05,0.70,0.02,p2);
})();
// رفوف إضافية على الحيطة الجانبية
makeShelf(LAY.halfW-0.35, 0.6, -Math.PI/2);
makeShelf(LAY.halfW-0.35, 3.4, -Math.PI/2);

/* ---------- ركن اجتماعات بسيط (يملأ الأرضية الفاضية) ---------- */
(function(){
  const g = new THREE.Group(); g.position.set(MOBILE?-3.6:-4.9, 0, MOBILE?5.0:5.4); scene.add(g);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.15,1.15,0.07,26), M.wood);
  top.position.y = 0.75; top.castShadow = true; top.receiveShadow = true; g.add(top);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.10,0.14,0.75,12), M.metal);
  leg.position.y = 0.375; leg.castShadow = true; g.add(leg);
  box(0.9,0.03,0.6,M.paper,-0.25,0.80,0.15,g);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.05,0.12,10), M.white);
  cup.position.set(0.55,0.85,-0.2); cup.castShadow = true; g.add(cup);
  const chairMat = new THREE.MeshStandardMaterial({color:0x3d5165, roughness:0.7});
  [[-1.75,0.3],[1.55,-0.7],[0.35,1.55]].forEach(([cx,cz])=>{
    const c = new THREE.Group(); c.position.set(cx,0,cz); g.add(c);
    box(0.56,0.09,0.52,chairMat,0,0.46,0,c);
    box(0.56,0.42,0.07,chairMat,0,0.68,-0.26,c);
    box(0.06,0.44,0.06,M.metal,0,0.23,0,c);
    box(0.42,0.05,0.42,M.metal,0,0.03,0,c);
  });
})();

/* ---------- منطقة الأرشيف (منطقة مستقلة، الورق بيتحرك منها) ---------- */
const ARCH = MOBILE ? {x:3.4, z:5.2} : {x:5.0, z:5.4};
(function(){
  const g = new THREE.Group(); g.position.set(ARCH.x,0,ARCH.z); scene.add(g);
  makeShelf(ARCH.x, ARCH.z+1.30, 0);                  // رف الأرشيف
  box(2.5,0.08,1.05,M.wood,-2.3,0.76,-0.15,g);         // طاولة الفرز
  [[-3.4,-0.6],[-1.2,-0.6],[-3.4,0.3],[-1.2,0.3]].forEach(([lx,lz])=>box(0.08,0.72,0.08,M.woodD,lx,0.36,lz,g));
  for(let i=0;i<3;i++) box(0.44,0.05+i*0.03,0.32,M.paper,-3.1+i*0.72,0.82+i*0.02,-0.25,g);
  box(0.34,0.02,0.26,M.paper,-1.9,0.81,0.12,g);
  box(0.66,0.52,0.48,M.woodD,1.75,0.26,-0.35,g);       // صناديق أرشيف
  box(0.62,0.44,0.46,M.woodD,1.73,0.74,-0.38,g);
  box(0.58,0.06,0.42,M.paper,1.73,0.98,-0.38,g);
})();
const flyers = [];
const flyGeo = new THREE.BoxGeometry(0.52,0.02,0.66);
for(let i=0;i<8;i++){
  const m = new THREE.Mesh(flyGeo, new THREE.MeshStandardMaterial({color:0xfdfdff, roughness:0.8, emissive:0x9fb4c6, emissiveIntensity:0.4}));
  m.castShadow = true; m.visible = false; scene.add(m);
  flyers.push({m, state:'wait', wait:0.5+i*0.55, t:0, dur:2.6, hold:0, lift:2.0,
    from:new THREE.Vector3(), to:new THREE.Vector3()});
}
window.__flyers = flyers;
function launchFlyer(f){
  const d = desks[Math.floor(Math.random()*desks.length)];
  f.from.set(ARCH.x-3.2+Math.random()*1.8, 0.95, ARCH.z-0.2);
  f.to.set(d.seat.x + 0.55, 0.88, d.seat.z + 1.0);
  f.t = 0; f.dur = 2.3 + Math.random()*0.9; f.lift = 1.9 + Math.random()*0.9;
  f.m.visible = true; f.state = 'fly';
}
function updateFlyers(dt){
  for(const f of flyers){
    if(f.state==='wait'){ f.wait -= dt; if(f.wait<=0) launchFlyer(f); continue; }
    if(f.state==='fly'){
      f.t += dt/f.dur;
      const t = Math.min(1, f.t), e = t*t*(3-2*t);
      f.m.position.lerpVectors(f.from, f.to, e);
      f.m.position.y += Math.sin(Math.PI*t)*f.lift;
      f.m.rotation.set(Math.sin(t*7.5)*0.4, t*2.4, Math.cos(t*6.5)*0.35);
      if(t>=1){ f.state='hold'; f.hold=1.5; }
    } else {
      f.hold -= dt;
      if(f.hold<=0){ f.m.visible=false; f.state='wait'; f.wait = 0.4 + Math.random()*1.6; }
    }
  }
}

/* ---------- لوحات أسامي المناطق على الحيطة ---------- */
function wallSign(text, x, y, z, rotY){
  const c = document.createElement('canvas'); c.width = 512; c.height = 160;
  const g2 = c.getContext('2d');
  g2.fillStyle = '#0d1a26'; g2.fillRect(0,0,512,160);
  g2.strokeStyle = '#2ec4ff'; g2.lineWidth = 6; g2.strokeRect(5,5,502,150);
  g2.fillStyle = '#bfe9ff'; g2.font = '700 74px sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle';
  g2.fillText(text, 256, 86);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.62), new THREE.MeshBasicMaterial({map:tex, toneMapped:false}));
  m.position.set(x,y,z); if(rotY) m.rotation.y = rotY; scene.add(m); return m;
}
wallSign('المونتاج', -5.0, 3.85, LAY.backZ + 0.02, 0);
wallSign('التصميم', 5.0, 3.85, LAY.backZ + 0.02, 0);
wallSign('الأرشيف', LAY.halfW+0.53, 3.30, 5.4, -Math.PI/2);
wallSign('قاعة الاجتماعات', -LAY.halfW-0.53, 3.30, 5.4, Math.PI/2);

/* ---------- شاشات ولوحات على الحيطة ---------- */
function chartTex(kind){
  const c = document.createElement('canvas'); c.width = 384; c.height = 216;
  const g2 = c.getContext('2d');
  g2.fillStyle = '#08131c'; g2.fillRect(0,0,384,216);
  g2.strokeStyle = '#1e7fa8'; g2.lineWidth = 3; g2.strokeRect(4,4,376,208);
  if(kind===0){
    const bars=[0.35,0.62,0.48,0.78,0.55,0.9];
    bars.forEach((v,i)=>{ g2.fillStyle = i%2? '#2ec4ff':'#37d99a'; g2.fillRect(30+i*56, 186-v*150, 36, v*150); });
  } else {
    g2.strokeStyle='#37d99a'; g2.lineWidth=4; g2.beginPath();
    for(let i=0;i<7;i++){ const y=170-Math.sin(i*0.9)*60-i*4; if(i===0) g2.moveTo(24+i*52,y); else g2.lineTo(24+i*52,y); }
    g2.stroke();
    g2.fillStyle='#8fd8ff'; g2.font='600 20px sans-serif'; g2.fillText('سير الشغل', 250, 34);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function wallScreen(x,y,z,rotY,kind,w,h){
  const g = new THREE.Group(); g.position.set(x,y,z); if(rotY) g.rotation.y = rotY; scene.add(g);
  box(w+0.10, h+0.10, 0.06, M.dark, 0, 0, 0, g);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshBasicMaterial({map:chartTex(kind), toneMapped:false}));
  scr.position.z = 0.035; g.add(scr);
  return g;
}
wallScreen(-4.4, 2.45, LAY.backZ+0.02, 0, 0, 1.5, 0.85);
wallScreen(-6.5, 2.45, LAY.backZ+0.02, 0, 1, 1.5, 0.85);
// وايت بورد + استيكي نوتس على الحيطة الشمال
(function(){
  const g = new THREE.Group(); g.position.set(-LAY.halfW-0.62, 2.35, 0.4); g.rotation.y = Math.PI/2; scene.add(g);
  box(2.6,1.5,0.05,new THREE.MeshStandardMaterial({color:0xe8f2fb, roughness:0.9}),0,0,0,g);
  const cols=[0xffd166,0x8ecae6,0xff9aa2,0x9be564];
  for(let i=0;i<6;i++){
    const n = new THREE.Mesh(new THREE.PlaneGeometry(0.28,0.28), new THREE.MeshStandardMaterial({color:cols[i%4], roughness:0.85}));
    n.position.set(-0.95+ (i%3)*0.62, 0.36 - Math.floor(i/3)*0.62, 0.035); g.add(n);
  }
})();

/* ---------- لوحة بيانات على الحيطة (أرقام حقيقية بتتحدّث) ---------- */
const boardCv = document.createElement('canvas');
boardCv.width = 640; boardCv.height = 360;
const boardTex = new THREE.CanvasTexture(boardCv);
boardTex.colorSpace = THREE.SRGBColorSpace;
const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.02), new THREE.MeshBasicMaterial({map:boardTex, toneMapped:false}));
boardMesh.position.set(4.9, 2.30, LAY.backZ + 0.12);
scene.add(boardMesh);
function arNum(n){ return String(n).replace(/[0-9]/g, d=>'٠١٢٣٤٥٦٧٨٩'[+d]); }
let boardLast = 0;
function drawBoard(){
  const g = boardCv.getContext('2d');
  const w = boardCv.width, h = boardCv.height;
  g.fillStyle = '#08131c'; g.fillRect(0,0,w,h);
  g.strokeStyle = '#1e7fa8'; g.lineWidth = 4; g.strokeRect(6,6,w-12,h-12);
  g.fillStyle = '#8fd8ff'; g.font = '600 26px sans-serif'; g.textAlign = 'right';
  g.fillText('متابعة الفريق', w-24, 46);
  const list = chars.length ? chars : [];
  const maxN = Math.max(1, ...list.map(c=>c.done||0));
  list.forEach((c, i)=>{
    const y = 84 + i*38;
    g.fillStyle = '#9fb6c9'; g.font = '500 20px sans-serif';
    g.fillText(c.info.person, w-24, y+6);
    const bw = (w-260) * ((c.done||0)/maxN);
    g.fillStyle = '#12313f'; g.fillRect(150, y-14, w-260, 20);
    g.fillStyle = c.sit ? '#2ec4ff' : '#57e39b'; g.fillRect(150, y-14, Math.max(6,bw), 20);
    g.fillStyle = '#cfe8ff'; g.font = '500 18px sans-serif';
    g.fillText(arNum(c.done||0), 140, y+2);
  });
  g.fillStyle = '#57e39b'; g.beginPath(); g.arc(34, 40, 7, 0, Math.PI*2); g.fill();
  g.fillStyle = '#7fe3b0'; g.font = '500 18px sans-serif'; g.textAlign = 'left';
  g.fillText('حي', 48, 47);
  boardTex.needsUpdate = true;
}


/* ---------- الشخصيات ---------- */
const MODEL_FILES = {
  suit:'models/cast/opt_merriden-office-worker.glb',
  shirt:'models/cast/opt_merriden-open-shirt-man.glb',
  older:'models/cast/opt_merriden-older-man.glb',
  woman:'models/cast/opt_merriden-denim-jacket-woman.glb',
  scarf:'models/cast/opt_merriden-headscarf-parent.glb'
};
const LOOK = {
  serag:{m:'suit'},
  adham:{m:'shirt'},
  moaz:{m:'older'},
  noha:{m:'woman'},
  mai:{m:'scarf'}
};
const loader = new GLTFLoader();
const cache = {};
const loading = [];
let SIT = null;
function buildClip(name, data){
  const tracks = [], fps = data.fps;
  for(const [bone, v] of Object.entries(data.bones)){
    const n = v.q.length, times = new Float32Array(n);
    for(let i=0;i<n;i++) times[i] = i/fps;
    tracks.push(new THREE.QuaternionKeyframeTrack(bone+'.quaternion', times, Float32Array.from(v.q.flat())));
    if(v.p) tracks.push(new THREE.VectorKeyframeTrack(bone+'.position', times.slice(), Float32Array.from(v.p.flat())));
  }
  return new THREE.AnimationClip(name, data.duration, tracks);
}
loading.push(fetch('models/anims/sit.json').then(r=>r.json()).then(d=>{ SIT = buildClip('sit', d); }).catch(e=>console.warn('sit clip fail', e)));
for(const [k,url] of Object.entries(MODEL_FILES)){
  loading.push(new Promise(res=>loader.load(url, g=>{cache[k]=g; res();}, undefined, e=>{console.warn('model fail',k,e); res();})));
}

const chars = [];
const labels = [];
const fileMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22,0.03,0.3), new THREE.MeshStandardMaterial({color:0xf4f9ff, roughness:0.75, emissive:0x223344, emissiveIntensity:0.2}));
fileMesh.visible = false; fileMesh.castShadow = true; scene.add(fileMesh);

function findBone(root, names){
  let found=null;
  root.traverse(o=>{ if(found) return; const n=(o.name||'').toLowerCase(); if(names.some(x=>n.endsWith(x.toLowerCase()))) found=o; });
  return found;
}
function makeChar(desk, i, gltf, tint, info){
  const root = skeletonClone(gltf.scene);
  const bb = new THREE.Box3().setFromObject(root);
  const h = Math.max(0.5, bb.max.y - bb.min.y);
  const s = 1.72/h;
  root.scale.setScalar(s);
  root.traverse(o=>{
    if(o.isMesh){
      o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false;
      if(tint && o.material){
        o.material = o.material.clone();
        if(o.material.color) o.material.color.lerp(new THREE.Color(tint), 0.55);
      }
    }
  });
  const holder = new THREE.Group(); holder.add(root); scene.add(holder);
  const mixer = new THREE.AnimationMixer(root);
  const clips = {};
  gltf.animations.forEach(c=>{ clips[c.name]=c; });
  const A = {
    idle: clips['Idle'] || gltf.animations[0],
    walk: clips['Walk'] || clips['Run'] || gltf.animations[0],
    sit: clips['Sit'] || null,
    type: clips['Talk'] || clips['Idle'] || gltf.animations[0],
    carry: clips['Carry'] || clips['Walk'] || gltf.animations[0]
  };
  // الآن القعدة من الموديل نفسه (clip Sit)
  const actions = {};
  for(const [k,clip] of Object.entries(A)){ if(clip){ const a=mixer.clipAction(clip); a.loop=THREE.LoopRepeat; a.enabled=true; a.setEffectiveWeight(k==='idle'?1:0); a.play(); actions[k]=a; } }
  const bones = {
    hips: findBone(root,['Hips']),
    lUp: findBone(root,['LeftUpLeg','LeftUpperLeg']),
    lLo: findBone(root,['LeftLeg','LeftLowerLeg']),
    lFt: findBone(root,['LeftFoot']),
    rUp: findBone(root,['RightUpLeg','RightUpperLeg']),
    rLo: findBone(root,['RightLeg','RightLowerLeg']),
    rFt: findBone(root,['RightFoot']),
    rHand: findBone(root,['RightHand']),
    spine: findBone(root,['Spine'])
  };
  const seat = desk.seat;
  const ch = {
    info, root, holder, mixer, actions, bones, sit:true, state:'sit', wait:2+i*1.4,
    pos:new THREE.Vector3(seat.x,0,seat.z), path:[], dir:new THREE.Vector2(0,1), idx:i,
    seat, stand:{x:seat.x+0.95, z:seat.z+0.32}, seatFace:-0.28, carrying:false, after:null, actT:0, actDur:0.8, label:null, cur:'idle'
  };
  holder.position.copy(ch.pos);
  const el = document.createElement('div');
  el.className='tag';
  el.innerHTML = '<i></i><b>'+info.person+'</b><span class="role">'+info.role+'</span>';
  el.title = info.person+' · '+info.role;
  roomEl.appendChild(el); ch.label = el; labels.push(ch);
  chars.push(ch);
  return ch;
}

function setAnim(ch, name){
  if(!ch.actions[name]) name = 'idle';
  if(ch.cur===name) return;
  for(const k of Object.keys(ch.actions)){
    const a = ch.actions[k];
    if(k===name){ a.enabled = true; a.setEffectiveWeight(1); a.play(); }
    else { a.setEffectiveWeight(0); }
  }
  ch.cur = name;
}

/* ---------- حركة ---------- */
const DBG2 = new URLSearchParams(location.search).has('dbg');
window.__chars = chars;
let walkers = 0;
const MAXWALK = 2;
let lastWalkT = 0;
const SIT_Y = -0.02;
function routeTo(ch, tx, tz){
  const lane = (ch.idx%3-1)*0.5;
  const a = LAY.aisle + lane, pts = [];
  const fromBack = ch.pos.z < a, toBack = tz < a;
  if(fromBack !== toBack){
    pts.push({x:ch.pos.x, z:a});
    pts.push({x:tx, z:a});
  } else if(Math.abs(ch.pos.z - tz) < 1.6){
    pts.push({x:tx, z:tz});
  } else {
    pts.push({x:ch.pos.x, z:a});
    pts.push({x:tx, z:a});
  }
  pts.push({x:tx, z:tz});
  if(ch.state!=='walk'){ walkers++; lastWalkT = performance.now(); }
  ch.path = pts; ch.state = 'walk';
}
function shelfFront(){ return {x:LAY.shelf[0], z:LAY.shelf[1]+1.15}; }
function cabFront(){ return {x:LAY.cab[0], z:LAY.cab[1]+1.15}; }

function goHome(ch, then){
  routeTo(ch, ch.stand.x, ch.stand.z);
  ch.after = ()=>{ ch.sit = true; ch.wait = 3.4 + Math.random()*3.2; if(then) then(); };
}
const spots = { shelf:new Set(), cab:new Set(), desk:new Set() };
function bump(ch){ ch.done = (ch.done||0)+1; }
function takeSpot(kind, n){
  for(let i=0;i<(n||3);i++){ if(!spots[kind].has(i)){ spots[kind].add(i); return {kind, i}; } }
  return null;
}
function freeSpot(k){ if(k) spots[k.kind].delete(k.i); }

/* نقطة وقوف على الأرض جنب رف الأرشيف */
function shelfSpot(slot){
  return {x: LAY.shelf[0] - 0.9 + slot*0.9, z: LAY.shelf[1] + 1.25};
}
function cabSpot(slot){
  return {x: LAY.cab[0] - 0.5 + slot*0.5, z: LAY.cab[1] + 1.2};
}

/* تسليم ورقة: يمشي لحد مكتب زميله، يسلّمه، يرجع يقعد */
function doHandoff(ch, i){
  const others = chars.filter(c=>c!==ch && (c.sit || c.state==='sit'));
  if(!others.length) return false;
  const to = others[(i+3)%others.length];
  ch.carrying = true;
  routeTo(ch, to.seat.x + 1.15, to.seat.z + 0.45);
  ch.after = ()=>{
    ch.actDur = 1.3; ch.state='act'; ch.actT=1.3;
    ch.after = ()=>{
      bump(ch); bump(to);
      ch.carrying = false; to.carrying = true;   // الورقة بقت في إيده
      ch.actDur = 0.5; ch.state='act'; ch.actT=0.5;
      ch.after = ()=>{
        to.carrying = false;
        to.wait = Math.min(to.wait, 1.2);          // اللي استلم يمشي بمهمته
        goHome(ch);
      };
    };
  };
  return true;
}

function nextTask(ch, i){
  ch.wait = 3.4 + Math.random()*3.2;
  if(walkers >= MAXWALK){ ch.wait = 0.8; return; }
  const working = ON.includes(ch.info.status);
  const r = Math.random();

  if(r < 0.34 && doHandoff(ch, i)) return;

  if(r < 0.56){
    const key = takeSpot('shelf');
    if(!key){ ch.wait = 0.9; return; }
    const p = shelfSpot(key.i);
    routeTo(ch, p.x, p.z);
    ch.after = ()=>{
      ch.carrying = true; ch.actDur = 1.0; ch.state='act'; ch.actT=1.0;
      ch.after = ()=>{ bump(ch); freeSpot(key); goHome(ch); };
    };
    return;
  }
  if(r < 0.76){
    const key = takeSpot('cab');
    if(!key){ ch.wait = 0.9; return; }
    const p = cabSpot(key.i);
    routeTo(ch, p.x, p.z);
    ch.after = ()=>{
      ch.actDur = 1.0; ch.state='act'; ch.actT=1.0;
      ch.after = ()=>{ bump(ch); ch.carrying = true; freeSpot(key); goHome(ch); };
    };
    return;
  }
  // جولة على الغرفة: يمر على مكاتب الفريق
  const target = chars[(i+2)%chars.length];
  if(!target){ ch.wait = 1; return; }
  routeTo(ch, target.seat.x - 1.2, target.seat.z + 0.6);
  ch.after = ()=>{
    ch.actDur = 0.8; ch.state='act'; ch.actT=0.8;
    ch.after = ()=>{ goHome(ch); };
  };
}

const clock = new THREE.Clock();
const tmpV = new THREE.Vector3();

function updateChar(ch, i, dt){
  if(ch.state==='walk'){
    ch.sit = false;
    if(!ch.path.length){ ch.state='act'; ch.actT = ch.actDur; }
    else {
      const t = ch.path[0];
      const dx = t.x-ch.pos.x, dz = t.z-ch.pos.z;
      const d = Math.hypot(dx,dz);
      const sp = 1.25*dt;
      if(d < sp){ ch.pos.x=t.x; ch.pos.z=t.z; ch.path.shift(); if(!ch.path.length) walkers = Math.max(0, walkers-1); }
      else { ch.pos.x += dx/d*sp; ch.pos.z += dz/d*sp; }
      if(d>0.001){ ch.dir.set(dx/d, dz/d); }
      ch.holder.rotation.y = Math.atan2(ch.dir.x, ch.dir.y);
      setAnim(ch, ch.carrying && ch.actions.carry ? 'carry' : 'walk');
    }
  } else if(ch.state==='act'){
    ch.sit = false;
    ch.actT -= dt;
    setAnim(ch,'idle');
    if(ch.actT<=0){ ch.state='idle'; const f=ch.after; ch.after=null; if(f) f(); }
  } else if(ch.sit){
    ch.wait -= dt;
    setAnim(ch, ch.actions.sit ? 'sit' : (ON.includes(ch.info.status) ? 'type' : 'idle'));
    if(ch.wait<=0){
      // يقوم من الكرسي ويقف جنبه قبل ما يمشي
      ch.pos.x = ch.stand.x; ch.pos.z = ch.stand.z;
      nextTask(ch, i);
    }
  } else {
    setAnim(ch,'idle');
    if(!ch.sit && !ch.path.length && !ch.after){ goHome(ch); }
    ch.wait -= dt;
    if(ch.wait<=0) nextTask(ch, i);
  }
  ch.holder.position.set(ch.pos.x, ch.sit? SIT_Y : 0, ch.pos.z);
  if(ch.sit) ch.holder.rotation.y = ch.seatFace;
  ch.mixer.update(dt);
  if(ch.sit && ON.includes(ch.info.status) && ch.bones.rLo && ch.bones.lLo){
    const t = performance.now()*0.012 + i;
    ch.bones.rLo.rotation.x += Math.sin(t)*0.05;
    ch.bones.lLo.rotation.x += Math.sin(t+1.7)*0.05;
    ch.bones.rHand && (ch.bones.rHand.rotation.x += Math.sin(t*1.3)*0.08);
    ch.bones.lHand && (ch.bones.lHand.rotation.x += Math.sin(t*1.1+0.9)*0.08);
  }
}

const scrPos = new Map();
function updateLabel(ch){
  tmpV.set(ch.seat.x, 1.62, ch.seat.z);
  tmpV.project(camera);
  const w = cv.clientWidth, h = cv.clientHeight;
  const x = (tmpV.x*0.5+0.5)*w, y = (-tmpV.y*0.5+0.5)*h;
  scrPos.set(ch, {x,y});
  ch.label.style.transform = 'translate(-50%,-100%) translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)';
  ch.label.style.opacity = (tmpV.z>1||tmpV.z<-1)?0:1;
}
let hoverCh = null;
function pointerMove(ev){
  const r = cv.getBoundingClientRect();
  const px = ev.clientX-r.left, py = ev.clientY-r.top;
  let best=null, bd=1e9;
  scrPos.forEach((p,ch)=>{ const d=Math.hypot(p.x-px,p.y-py); if(d<bd){bd=d;best=ch;} });
  const next = bd < 90 ? best : null;
  if(next!==hoverCh){
    if(hoverCh) hoverCh.label.classList.remove('hi');
    hoverCh = next;
    if(hoverCh) hoverCh.label.classList.add('hi');
  }
}
cv.addEventListener('pointermove', pointerMove);
cv.addEventListener('pointerdown', pointerMove);

/* ---------- بيانات ---------- */
function AR(n){return String(n).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[+d]);}
function mkKey(d){const p=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit'}).formatToParts(d);const g=t=>p.find(x=>x.type===t).value;return g('year')+'-'+g('month');}
function fmt(iso){if(!iso)return'';const d=new Date(iso);if(isNaN(d))return'';return new Intl.DateTimeFormat('ar-EG',{timeZone:TZ,day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}).format(d);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
let PREV_NEWEST=null;
function paintSide(data){
  const mk=mkKey(new Date());let on=0,wait=0,total=0;
  const work=document.getElementById('work');
  work.innerHTML=(data.desks||[]).map(d=>{
    const st=String(d.status||'waiting').toLowerCase();
    if(ON.includes(st))on++;else if(st!=='done')wait++;
    total+=(d.deliveries||[]).filter(x=>x&&x.at&&mkKey(new Date(x.at))===mk).length;
    const last=[...(d.deliveries||[])].filter(Boolean).sort((a,b)=>new Date(b.at||0)-new Date(a.at||0))[0];
    return '<li><span class="nm">'+esc(d.person)+'</span><span class="tx'+(last?'':' none')+'">'+esc(last?last.title:'مستني أول مهمة')+'</span></li>';
  }).join('');
  const cOn=document.getElementById('c-on');
  if(on>0){cOn.className='chip on';cOn.innerHTML='<b>'+AR(on)+'</b> شغالين';}
  else{cOn.className='chip calm';cOn.textContent='المكتب هادي — محدش شغال';}
  document.getElementById('c-wait').innerHTML='<b>'+AR(wait)+'</b> مستنيين';
  document.getElementById('c-all').innerHTML='<b>'+AR(total)+'</b> تسليمات الشهر';
  const tl=(data.timeline||[]).filter(Boolean).sort((a,b)=>new Date(b.at||0)-new Date(a.at||0)).slice(0,10);
  const ul=document.getElementById('tl');
  if(!tl.length){ul.innerHTML='<li class="empty">التايم لاين فاضي — أول حدث حقيقي هيظهر هنا.</li>';PREV_NEWEST=null;}
  else{
    const newest=tl[0].at;
    ul.innerHTML=tl.map((e,i)=>'<li'+(i===0&&newest!==PREV_NEWEST?' class="new"':'')+'><span class="when">'+fmt(e.at)+'</span><span>'+esc(e.text)+(e.who?'<span class="who">'+esc(e.who)+'</span>':'')+'</span></li>').join('');
    PREV_NEWEST=newest;
  }
}
function paintScreens(){
  desks.forEach((d,i)=>{
    const ch = chars[i]; if(!ch) return;
    const on = ON.includes(ch.info.status), done = ch.info.status==='done';
    const base = on?0.95:(done?0.7:0.22);
    d.screen.emissiveIntensity = base + (on?Math.sin(performance.now()*0.0016+i)*0.12:0);
    d.screen.emissive.setHex(on?0x2ec4ff:(done?0x22e0a0:0x2b6b86));
  });
}
function tickClock(){
  document.getElementById('clock').textContent = new Intl.DateTimeFormat('ar-EG',{timeZone:TZ,hour:'2-digit',minute:'2-digit',second:'2-digit'}).format(new Date());
  const now=new Date();
  const parts=new Intl.DateTimeFormat('en-GB',{timeZone:TZ,hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).formatToParts(now);
  const gv=t=>+parts.find(x=>x.type===t).value;
  const h=gv('hour')%12, m=gv('minute'), s=gv('second');
  hHand.rotation.z = -((h+m/60)/12)*Math.PI*2;
  mHand.rotation.z = -(m/60)*Math.PI*2;
}
tickClock(); setInterval(tickClock,1000);

/* ---------- تحميل البيانات ---------- */
async function boot(){
  let data;
  try{
    const res = await fetch('data.json?v='+Date.now(),{cache:'no-store'});
    data = await res.json();
  }catch(e){
    const b=document.getElementById('err'); b.style.display='block';
    b.textContent='مش قادر أقرا data.json — الصفحة شغالة والبيانات مش واصلة.';
    data = {desks:[],timeline:[]};
  }
  await Promise.all(loading);
  (data.desks||[]).forEach((d,i)=>{
    const key = String(d.id).split('-')[0];
    const look = LOOK[key] || LOOK[String(d.id)] || {m:'girl',tint:null};
    const gltf = cache[look.m] || cache.girl;
    if(!gltf) return;
    makeChar(desks[i%desks.length], i, gltf, look.tint, {id:d.id, person:d.person, role:d.role, status:String(d.status||'waiting').toLowerCase(), deliveries:(d.deliveries||[]).filter(Boolean)});
  });
  paintSide(data);
  document.getElementById('load').classList.add('gone');
  window.__ready = true;
}

/* ---------- حلقة ---------- */
function resize(){
  const w = roomEl.clientWidth || 900;
  const h = MOBILE ? Math.round(w*1.28) : Math.round(w*0.64);
  renderer.setSize(w,h,false);
  cv.style.width='100%'; cv.style.height=h+'px';
  const aspect = w/h;
  const fh = VIEW.h, fw = fh*aspect;
  camera.left=-fw/2; camera.right=fw/2; camera.top=fh/2; camera.bottom=-fh/2;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize',()=>{ if((window.innerWidth<900)!==MOBILE){ location.reload(); } else resize(); });
resize();

let acc=0;
function loop(){
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, clock.getDelta()) * (new URLSearchParams(location.search).has('fast') ? 6 : 1);
  acc += dt;
  chars.forEach((ch,i)=>{ if(window.__ready) updateChar(ch,i,dt); });
  if(walkers>0 && performance.now()-lastWalkT > 4000){ walkers = 0; }
  if(window.__ready && walkers === 0 && performance.now()-lastWalkT > 8000){
    const seated = chars.filter(c=>c.sit && c.state==='sit');
    if(seated.length){ const pick = seated[Math.floor(Math.random()*seated.length)]; pick.wait = 0; }
  }
  if(DBG2 && (performance.now()|0)%1000 < 20){
    document.title = chars.map(c=>c.info.person+':'+c.state).join(' | ');
  }
  if(window.__ready) updateFlyers(dt);
  if(performance.now() - boardLast > 900){ boardLast = performance.now(); drawBoard(); }
  if(REC && window.__ready && !window.__recStarted){
    window.__recStarted = true;
    setTimeout(()=>{
      try{
        const stream = cv.captureStream(30);
        const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
        const rec = new MediaRecorder(stream, {mimeType:mime, videoBitsPerSecond: 8000000});
        const chunks = [];
        rec.ondataavailable = e=>{ if(e.data.size) chunks.push(e.data); };
        rec.onstop = async ()=>{
          const blob = new Blob(chunks, {type:'video/webm'});
          const r = cv.getBoundingClientRect();
          try{
            await fetch('/upload', {method:'POST', body: blob});
            await fetch('/rect', {method:'POST', body: JSON.stringify({x:r.x, y:r.y, w:r.width, h:r.height, cw:cv.width, ch:cv.height, win:[innerWidth, innerHeight]})});
          }catch(e){ document.title = 'UPLOAD_FAIL '+e; }
          setTimeout(()=>{ window.close(); }, 500);
        };
        rec.start();
        setTimeout(()=>rec.stop(), 24000);
      }catch(e){ document.title = 'REC_FAIL '+e; }
    }, 3000);
  }
  // الملف في إيد اللي شايله
  const carrier = chars.find(c=>c.carrying && c.bones.rHand);
  if(carrier){
    carrier.bones.rHand.getWorldPosition(tmpV);
    fileMesh.visible = true;
    fileMesh.position.copy(tmpV).add(new THREE.Vector3(0,0.06,0.02));
    fileMesh.rotation.y = carrier.holder.rotation.y;
  } else fileMesh.visible = false;
  leds.forEach((l,i)=>{ l.material.emissiveIntensity = 1.2 + Math.sin(performance.now()*0.004 + i)*1.1; });
  chars.forEach(updateLabel);
  paintScreens();
  renderer.render(scene, camera);
}
loop();
boot();
