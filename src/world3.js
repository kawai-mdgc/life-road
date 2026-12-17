// ===== 3D ワールド（仕上げ）：カメラ・操作・描画ループ =====
const Cam={az:.6,el:.95,dist:130,tgt:new V3(),userAz:.6,userEl:.95,userDist:24,rouletteView:false,introUntil:0,followObj:null,followDist:null,followEl:null,shake:0,is2D:false,H:80,zoom2:1,pan:new V3(),title:true,focus:null};
const QLOW=Math.min(innerWidth,innerHeight)<700||(navigator.hardwareConcurrency||8)<=4;   // スマホなど：品質を落とす
const FOG_N=360,FOG_F=1150,linCol=h=>new THREE.Color(h).convertSRGBToLinear();
let last=performance.now(),tAcc=0,skyCol=new THREE.Color(SKY[0]);

function initWorld(){
  const el=$('#stage');
  renderer=new THREE.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,QLOW?1.5:2));              // 端末に応じて解像度を落とす
  renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.98;
  renderer.setSize(innerWidth,innerHeight);el.appendChild(renderer.domElement);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=QLOW?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;          // やわらかい影
  scene=new THREE.Scene();scene.background=linCol(SKY[0]);scene.fog=new THREE.Fog(linCol(SKY[0]),FOG_N,FOG_F);skyCol.copy(scene.background);
  camP=new THREE.PerspectiveCamera(45,innerWidth/innerHeight,.5,2200);
  camO=new THREE.OrthographicCamera(-1,1,1,-1,1,800);
  hemi=new THREE.HemisphereLight(0xf4f8ff,0x9cc27c,.5);scene.add(hemi);
  sun=new THREE.DirectionalLight(0xfff1d6,1.12);sun.position.set(70,90,38);scene.add(sun);scene.add(sun.target);
  {const dusk=new THREE.PointLight(0xff8a3c,3.2,60,1.2);dusk.position.set(-62,12,-32);scene.add(dusk);window.__dusk=dusk}   // 老後エリアだけ、夕焼けのあたたかい光

  sun.castShadow=true;const sm=QLOW?1024:2048;sun.shadow.mapSize.set(sm,sm);
  const sc=sun.shadow.camera;sc.left=-46;sc.right=46;sc.top=46;sc.bottom=-46;sc.near=1;sc.far=220;sc.updateProjectionMatrix();sun.shadow.bias=-.0012;sun.shadow.normalBias=.04;
  scene.add(new THREE.AmbientLight(0xffffff,.06));
  buildSky();
  glbPreload();
  withSeed(WORLD_SEED,()=>{buildPath();islandInit();buildTiles();buildScenery();buildCenter();buildIsland()});scene.add(worldG);   // 固定シード：毎回同じマップ
  roundify(worldG);worldG.updateMatrixWorld(true);window.__worldCheck=checkWorld();
  worldG.updateMatrixWorld(true);occ.forEach(o=>{o.box=new THREE.Box3().setFromObject(o.g).expandByScalar(.5);o.hid=false});
  fitOrtho();
  addEventListener('resize',onResize);
  bindInput(renderer.domElement);
  setInterval(update,16);setInterval(markShadows,700);markShadows();
  let lastF=performance.now();const fts=[];
  const loop=()=>{
    const now=performance.now();
    if(Shadow.on&&!Shadow.checked&&!Cam.title&&!document.hidden){                             // 重い端末では影を自動でオフにする
      fts.push(now-lastF);
      if(fts.length>=150){const a=fts.slice(30).sort((x,y)=>x-y),med=a[Math.floor(a.length/2)];Shadow.checked=true;if(med>36)setShadows(false)}
    }
    lastF=now;
    renderer.render(scene,Cam.is2D?camO:camP);requestAnimationFrame(loop)};loop();
}
function aspect(){return innerWidth/Math.max(1,innerHeight)}
function fitOrtho(){
  const a=aspect(),H=Cam.H/Cam.zoom2;
  camO.left=-H*a;camO.right=H*a;camO.top=H;camO.bottom=-H;camO.updateProjectionMatrix();
}
function fitH(){return Math.max(64,118/aspect())}
function onResize(){
  renderer.setSize(innerWidth,innerHeight);camP.aspect=aspect();camP.updateProjectionMatrix();Cam.H=fitH();fitOrtho();
}
Cam.set2D=on=>{scene.fog.near=on?9e4:FOG_N;scene.fog.far=on?1e5:FOG_F;if(skyDome)skyDome.visible=!on;      // 2D表示では霧とかすみを切る
  Cam.is2D=on;Cam.H=fitH();Cam.zoom2=1;Cam.pan.set(0,0,0);fitOrtho()};

/* ---------- 操作：ドラッグ回転・ホイール／ピンチでズーム（タッチ対応） ---------- */
function bindInput(c){
  const ptrs=new Map();let pinch=0;let tap=null;
  c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});tap=ptrs.size===1?{x:e.clientX,y:e.clientY,t:performance.now()}:null;if(ptrs.size===2){const[a,b]=[...ptrs.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y)}Sound.resume()});
  c.addEventListener('pointermove',e=>{
    const p=ptrs.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
    if(ptrs.size===2){
      const[a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)zoomBy(pinch/d);pinch=d;
    }else if(ptrs.size===1){
      if(Cam.is2D){Cam.panGoal=null;const s=2*(Cam.H/Cam.zoom2)/innerHeight;Cam.pan.x-=dx*s;Cam.pan.z-=dy*s}
      else{Cam.userAz-=dx*.006;Cam.userEl=clamp(Cam.userEl+dy*.005,.2,1.45)}
    }
  });
  const up=e=>{
    if(Cam.is2D&&tap&&e.type==='pointerup'&&ptrs.size===1&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<8&&performance.now()-tap.t<500){   // 2Dマップ：タップした地点へ視線をうつす
      const Hh=Cam.H/Cam.zoom2,wx=Cam.pan.x+((e.clientX/innerWidth)*2-1)*Hh*aspect(),wz=Cam.pan.z+((e.clientY/innerHeight)*2-1)*Hh;
      Cam.panGoal=new V3(wx,0,wz)}
    tap=null;ptrs.delete(e.pointerId);pinch=0};
  c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  c.addEventListener('wheel',e=>{e.preventDefault();zoomBy(Math.exp(e.deltaY*.0012))},{passive:false});
}
function zoomBy(f){
  if(Cam.is2D){Cam.zoom2=clamp(Cam.zoom2/f,.5,5);fitOrtho()}
  else Cam.userDist=clamp(Cam.userDist*f,8,280);
}

/* ---------- 毎フレーム更新（setIntervalで駆動） ---------- */
const angDiff=(a,b)=>((b-a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
function update(){
  const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;tAcc+=dt;
  updateTweens();
  const cur=G.players[G.cur];
  for(const id in cars){
    const c=cars[id];
    if(!c.anim){c.g.position.lerp(c.target,1-Math.exp(-dt*7));c.g.rotation.y+=angDiff(c.g.rotation.y,c.heading)*(1-Math.exp(-dt*6))}
    c.ring.visible=!c.p.finished&&cur===c.p&&!Cam.title;c.ring.scale.setScalar(1+Math.sin(tAcc*5)*.06);
    const s=(c.baseScale||1)*(Cam.is2D?1.9:PIECE_K);c.g.scale.setScalar(s);
    c.seatG.children.forEach(d=>{if(!tweens.length)d.position.y=(d.userData.y0||0)+Math.abs(Math.sin(tAcc*2+(d.userData.ph||0)))*.015});
  }
  if(window.islandTick)islandTick(tAcc);glbTick(dt);if(typeof villagerTick==='function')villagerTick(dt,tAcc);
  sway.forEach(g=>{g.rotation.z=Math.sin(tAcc*1.2+g.userData.ph)*.03});
  birdsTick(dt,performance.now()/1000);clouds.forEach(c=>{c.visible=!Cam.is2D;c.position.x+=c.userData.sp*dt;if(c.position.x>270)c.position.x=-270});
  if(bankCoin)bankCoin.rotation.z+=dt*1.5;
  updateRoulette(dt);updatePolice(dt);updateThugs(dt);updateLottery(dt);
  if(bankDoor)bankDoor.position.y=performance.now()<bankOpenT?4.4:1.9;
  for(const id in TILE){const f=TILE[id];if(f.sq.c==='gold'){const fl=f.g.children.find(o=>o.userData.flag);if(fl)fl.rotation.y=Math.sin(tAcc*3)*.3}}
  for(let i=confetti.length-1;i>=0;i--){
    const f=confetti[i];f.life+=dt;f.v.y-=12*dt;f.m.position.addScaledVector(f.v,dt);f.m.rotation.x+=f.rs.x*dt;f.m.rotation.y+=f.rs.y*dt;
    if(f.life>1.8||f.m.position.y<0){scene.remove(f.m);confetti.splice(i,1)}
  }
  if(Cam.peek&&(Cam.rouletteView||performance.now()<Cam.introUntil||performance.now()>Cam.peek.until||G.over))V.peekEnd();   // ルーレットや番のはじまりでは、自動でもどる
  updateCamera(dt,cur);
  updateOcclusion();
}
let sTgt=new V3(),sAz=.6,sEl=.95,sDist=250;
function updateCamera(dt,cur){
  const k=1-Math.exp(-dt*(Cam.title?2:Cam.followObj?9:4.5));
  let tgt,az,el,dist;
  if(Cam.title){Cam.userAz+=dt*.1;tgt=new V3(0,0,-10);az=Cam.userAz;el=.66;dist=250}
  else if(Cam.is2D){
    if(Cam.panGoal){Cam.pan.lerp(Cam.panGoal,1-Math.exp(-dt*9));if(Cam.pan.distanceTo(Cam.panGoal)<.15)Cam.panGoal=null}
    camO.position.set(Cam.pan.x,300,Cam.pan.z);camO.up.set(0,0,-1);camO.lookAt(Cam.pan.x,0,Cam.pan.z);return;
  }else if(Cam.island){tgt=new V3(0,0,-10);az=Cam.userAz;el=Cam.userEl;dist=Cam.userDist}      // 島ぜんたいを見わたす（ドラッグで回す・ホイールでズーム）
  else if(Cam.peek&&cars[Cam.peek.id]){                                   // とびカメラ：ほかの人（自分も）の表情・現在地をのぞく
    const c=cars[Cam.peek.id],ry=c.g.rotation.y,fx=Math.cos(ry),fz=-Math.sin(ry);
    if(Cam.peek.mode==='face'){tgt=c.g.position.clone().add(new V3(0,c.heaven?1.25:.95,0));az=Math.atan2(fx,fz)+.3;el=.18;dist=c.heaven?6:5}
    else{tgt=c.g.position.clone();az=Cam.userAz;el=1.0;dist=22}
  }else if(Cam.rouletteView){tgt=new V3(ROUL_POS.x,6.2,ROUL_POS.z+1.0);az=0;el=1.42;dist=Math.max(15.5,14/aspect())}   // 真上から見て、針と止まる目がはっきり見える
  else{
    const c=cur&&cars[cur.id];tgt=Cam.followObj?Cam.followObj.position.clone():(c?c.g.position.clone():new V3());
    az=Cam.userAz;el=Cam.userEl;dist=Cam.userDist;
    if(Cam.followObj){dist=Cam.followDist||Math.max(dist,17);if(Cam.followEl)el=Cam.followEl}          // 走る車を追うときは少し引く／動き出す前はぐっと寄る
    if(performance.now()<Cam.introUntil){dist=Math.min(dist,9.5);el=.72}      // ターン開始：その人にぐっとズーム
  }
  sTgt.lerp(tgt,k);sAz+=angDiff(sAz,az)*k;sEl+=(el-sEl)*k;sDist+=(dist-sDist)*k;
  camP.position.set(sTgt.x+Math.sin(sAz)*Math.cos(sEl)*sDist,sTgt.y+Math.sin(sEl)*sDist,sTgt.z+Math.cos(sAz)*Math.cos(sEl)*sDist);
  if(Cam.shake>.01){camP.position.x+=(Math.random()-.5)*Cam.shake*.9;camP.position.y+=(Math.random()-.5)*Cam.shake*.6;camP.position.z+=(Math.random()-.5)*Cam.shake*.9;Cam.shake*=Math.exp(-dt*5)}
  camP.lookAt(sTgt);
  sun.target.position.copy(sTgt);sun.position.set(sTgt.x+34,sTgt.y+70,sTgt.z+22);       // 影は、いま見ている場所のまわりに落とす
  if(skyDome)skyDome.position.copy(camP.position);
  // 章ごとの空と光
  const ch=cur&&!Cam.title?chapterOf(cur.pos):0;
  skyCol.lerp(linCol(SKY[ch]),dt*1.2);scene.background.copy(skyCol);scene.fog.color.copy(skyCol);
  sun.color.lerp(new THREE.Color(ch===5&&heavenK<.4?0xffb27a:ch===4?0xffe2b8:0xffffff),dt*1.2);
  updateHeaven(dt,cur);
}
/* ---------- いまの場面を、4:3の写真にする（画面の形に関係なく同じ比率）。cam=撮影位置、heaven=天界（真っ白）で撮る ---------- */
function shot43(o){
  const sz=renderer.getSize(new THREE.Vector2()),pr=renderer.getPixelRatio();
  const keep={fn:scene.fog.near,ff:scene.fog.far,fc:scene.fog.color.clone(),bg:scene.background.clone(),sd:skyDome?skyDome.material.opacity:1,pos:camP.position.clone(),q:camP.quaternion.clone(),asp:camP.aspect};
  try{
    const W=o.w||800,H=o.h||600;renderer.setPixelRatio(1);renderer.setSize(W,H,false);camP.aspect=W/H;
    if(o.heaven){scene.background.set(0xffffff);scene.fog.color.copy(scene.background);scene.fog.near=16;scene.fog.far=58;if(skyDome)skyDome.material.opacity=0}
    if(o.cam){camP.position.set(...o.cam.pos);camP.lookAt(...o.cam.look)}
    camP.updateProjectionMatrix();renderer.render(scene,camP);
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.getContext('2d').drawImage(renderer.domElement,0,0);
    return cv;
  }finally{
    scene.fog.near=keep.fn;scene.fog.far=keep.ff;scene.fog.color.copy(keep.fc);scene.background.copy(keep.bg);if(skyDome)skyDome.material.opacity=keep.sd;
    camP.position.copy(keep.pos);camP.quaternion.copy(keep.q);camP.aspect=keep.asp;camP.updateProjectionMatrix();
    renderer.setPixelRatio(pr);renderer.setSize(sz.x,sz.y,false);
  }
}
let heavenK=0,sunBall;
function heavenOf(p){                                      // 最後の宝くじ抽選会(132)から霧が出はじめ、GOAL(150)で真っ白
  if(Cam.heaven!=null)return Cam.heaven;
  if(!p||Cam.title)return 0;const n=+p.pos;return n>=132?clamp((n-132)/18,0,1):0;
}
function updateHeaven(dt,cur){
  heavenK+=(heavenOf(Cam.peek&&G.players[Cam.peek.id]?G.players[Cam.peek.id]:cur)-heavenK)*Math.min(1,dt*1.1);
  const k=heavenK,e=k*k*(3-2*k),white=new THREE.Color(1,1,1);
  scene.background.lerp(white,e);scene.fog.color.copy(scene.background);
  scene.fog.near=FOG_N+(16-FOG_N)*Math.pow(k,.6);scene.fog.far=FOG_F+(58-FOG_F)*Math.pow(k,.45);
  if(skyDome)skyDome.material.opacity=1-e;
  if(sunBall===undefined)sunBall=worldG.children.find(o=>o.userData&&o.userData.sun)||null;
  if(sunBall)sunBall.visible=k<.35;
  if(heavenMist)heavenMist.material.opacity=Math.min(1,k*1.25);
  hemi.intensity=.34+.22*e;
}
V.focus=p=>{Cam.focus=p};
V.setCamDefault=()=>{Cam.title=false;Cam.userDist=30;Cam.userEl=.88;sDist=240};

/* ---------- 山・ビル・木などが手前にあって見えないときは、その物体だけ非表示にして貫通して見せる ---------- */
const occRay=new THREE.Ray(),occHit=new V3(),occDir=new V3();
function updateOcclusion(){
  const on=!Cam.title&&!Cam.is2D&&G.players.length>0;
  const from=camP.position,to=sTgt;
  occDir.subVectors(to,from);const len=occDir.length();occDir.normalize();occRay.set(from,occDir);
  for(const o of occ){
    if(!o.box)continue;
    let hit=false;
    if(on&&occRay.intersectBox(o.box,occHit)){hit=from.distanceTo(occHit)<len-.8}
    if(hit!==o.hid){o.hid=hit;o.g.visible=!hit}
  }
}

/* ---------- 影（やわらかい影を、見ている場所のまわりに）と空（地平線のかすみ） ---------- */
const Shadow={on:true,checked:false};
function markShadows(){                                   // 新しく増えた物体にも、影を落とす／受ける設定を付ける
  scene.traverse(o=>{
    if(o.isSprite&&o.material)lin(o.material);
    if(!o.isMesh||o.userData.sm)return;o.userData.sm=1;lin(o.material);linGeo(o.geometry);
    const m=Array.isArray(o.material)?o.material[0]:o.material,ok=m&&(m.isMeshPhongMaterial||m.isMeshLambertMaterial)&&!m.transparent;
    o.castShadow=!!ok&&!o.userData.flat;o.receiveShadow=!!ok;
  });
}
function setShadows(on){
  Shadow.on=on;sun.castShadow=on;renderer.shadowMap.enabled=on;
  scene.traverse(o=>{if(o.isMesh&&o.material){o.material.needsUpdate=true;if(o.userData.blob)o.visible=!on}});
}
let skyDome=null;
function buildSky(){                                      // 空のグラデーション：上は空色のまま、地平線に白いかすみ
  const t=canvasTex(8,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.38,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.75)');g.addColorStop(.62,'rgba(255,255,255,.2)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h)});
  skyDome=new THREE.Mesh(new THREE.SphereGeometry(600,24,16),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,transparent:true,depthWrite:false,fog:false}));
  skyDome.renderOrder=-1;scene.add(skyDome);
}
