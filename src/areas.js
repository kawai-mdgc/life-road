/* ===== 街のエリア設計：建物とそのまわりの空間を、ひとまとまりで置く =====
   ランダムなばらまきはやめて、「どこに・なぜ置くか」が決まっている配置だけにする。 */
const R_=(a,b)=>a+Math.random()*(b-a);
function sideSpot(n,sd,r,o={}){                          // マスnの横（道ぞい）に、建物を置ける場所を探す
  const p=POS[n],h=HEAD[n],gap=o.gap??ROAD_GAP;
  for(const extra of [0,1.3,2.6,4,6]){for(const s of [sd,-sd]){const d=r+gap+.3+extra,x=p.x-h.z*s*d,z=p.z+h.x*s*d;if(canPlace(x,z,r,o))return{x,z,s,n}}}
  return null;
}
function okProp(x,z,r,ign=[]){                           // 小物を置いてよい場所か（道・川・島の外・ほかの物をさける）
  if(islM(x,z)<r+3.5||!zoneOk(x,z,r,'land'))return false;
  for(const q of allPts)if((q.x-x)**2+(q.z-z)**2<(r+1.95)**2)return false;
  if(riverDist(x,z)<r+RIVER.w/2+.5)return false;
  for(const q of placed){if(ign.includes(q))continue;if((q.x-x)**2+(q.z-z)**2<(q.r+r)**2)return false}
  return true;
}
function prop(kind,x,z,r,mk,ign=[]){                       // 小物をひとつ置く（置けなければ何もしない）
  if(!okProp(x,z,r,ign))return null;const e=reg(kind,x,z,r,{gap:0,deco:true});e.g=mk();return e;
}
function padAt(x,z,r,col=0xe6d8b8,h=.14){                  // 地面にしく丸い舗装（石畳・校庭など）
  const P=new Parts();P.cyl(r,r+.15,h,28,col,0,h/2,0);const g=P.build(worldG);g.position.set(x,0,z);g.traverse(o=>{if(o.isMesh)o.userData.flat=1});return g;
}
const awayAngle=(x,z)=>{const q=nearestTile(x,z);return q?Math.atan2(z-q.z,x-q.x):0};   // 道から遠ざかる向き
function grove(kind,cx,cz,n,rad,sc0=.9,sc1=1.25){          // 木をまとめて、小さな林にする
  let k=0;for(let t=0;t<n*14&&k<n;t++){
    const a=Math.random()*6.283,d=Math.sqrt(Math.random())*rad,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d,sc=R_(sc0,sc1),r=(kind==='palm'?3.2:kind==='pine'?2.45:2.85)*sc;
    if(canPlace(x,z,r,{gap:3.4,far:true}))reg('tree',x,z,r,{gap:3.4}).g=tree(x,z,kind,sc),k++;
  }
  return k;
}
function lampsAlong(n0,n1,step,every){                      // 街灯：コースに沿って、必要な間隔でだけ
  for(let n=n0,i=0;n<=n1;n+=step,i++){const p=POS[n],h=HEAD[n],s=i%2?1:-1;
    for(const sd of [s,-s]){const x=p.x-h.z*sd*3.1,z=p.z+h.x*sd*3.1;if(prop('lamp',x,z,.45,()=>propLamp(x,z)))break}}
}
function buildAreas(){
  const cols=[0x9cc3ea,0xb3d1ee,0xc4b6ee,0xa5dfd0,0xf3c394];
  // ── 学校エリア：校舎・校庭・桜 ──
  {const s=sideSpot(11,1,7.4,{gap:5.5,rim:1.5})||sideSpot(9,-1,7.4,{gap:5.5,rim:1.5})||sideSpot(13,1,7.4,{gap:5.5,rim:1.5});if(s){const e=reg('school',s.x,s.z,7.4);e.g=school(s.x,s.z,Math.PI*.1);
     const q=nearestTile(s.x,s.z),tx=q.x-s.x,tz=q.z-s.z,l=Math.hypot(tx,tz)||1,fx=tx/l,fz=tz/l;
     padAt(s.x+fx*1.5,s.z+fz*1.5,8.6,0xe9d9b0);                                                  // 校庭
     const a0=awayAngle(s.x,s.z);for(const da of [-1.15,-.6,0,.6,1.15]){const a=a0+da,x=s.x+Math.cos(a)*(7.4+2.6),z=s.z+Math.sin(a)*(7.4+2.6);
       if(okProp(x,z,2.2,[e])){const sc=R_(.95,1.2);reg('tree',x,z,2.6*sc,{gap:0,deco:true}).g=tree(x,z,'sakura',sc)}}
     [-1,1].forEach(sd=>{const x=s.x+fx*(7.4+1.6)-fz*sd*4.6,z=s.z+fz*(7.4+1.6)+fx*sd*4.6;prop('bed',x,z,.9,()=>propFlowerbed(x,z,2.4,Math.atan2(-fz,fx)+Math.PI/2),[e])});   // 校門のわきの花壇
   }}
  // ── 公園：噴水・ベンチ・花壇・木 ──
  {const s=sideSpot(17,-1,5.4)||sideSpot(18,1,5.4);if(s){const e=reg('park',s.x,s.z,5.4);padAt(s.x,s.z,5.6,0xe2d6bd);e.g=propFountain(s.x,s.z);
     for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,x=s.x+Math.cos(a)*4.2,z=s.z+Math.sin(a)*4.2;prop('bench',x,z,.9,()=>propBench(x,z,Math.atan2(s.x-x,s.z-z)),[e])}
     [[2.2,0],[-2.2,0]].forEach(([dx,dz],i)=>{const x=s.x+Math.cos(awayAngle(s.x,s.z)+1.5708)*(i?-5.6:5.6),z=s.z+Math.sin(awayAngle(s.x,s.z)+1.5708)*(i?-5.6:5.6);prop('bed',x,z,.9,()=>propFlowerbed(x,z,2.2,0),[e])});
     {const a=awayAngle(s.x,s.z)+Math.PI,x=s.x+Math.cos(a)*5.9,z=s.z+Math.sin(a)*5.9;prop('bin',x,z,.45,()=>propBin(x,z),[e])}
     {const r=4.2;let ok=false;for(const da of [1.5708,-1.5708,.9,-.9,2.3,-2.3,0])for(const dd of [13,15,17,20]){if(ok)break;const a=awayAngle(s.x,s.z)+da,x=s.x+Math.cos(a)*dd,z=s.z+Math.sin(a)*dd;
       if(okProp(x,z,r+3.4,[e])){const q=reg('pond',x,z,r+3.4,{gap:0,deco:true});q.g=new THREE.Group();let wy=1e9;for(let k=0;k<8;k++)wy=Math.min(wy,Hpre(x+Math.cos(k*.785)*(r+2.5),z+Math.sin(k*.785)*(r+2.5),1));PONDS.push({x,z,r,wy:wy-1.0});ok=true}}}      // 公園の池
     const a0=awayAngle(s.x,s.z);grove('round',s.x+Math.cos(a0)*9,s.z+Math.sin(a0)*9,4,4,.9,1.15);
     {const x=s.x+Math.cos(a0+.9)*8,z=s.z+Math.sin(a0+.9)*8;if(canPlace(x,z,2.8,{gap:2.8,far:true}))reg('tree',x,z,2.8,{gap:2.8}).g=tree(x,z,'sakura',1.1)}
   }}
  // ── 遊び場：ブランコとすべり台（学校のとなり） ──
  {const a=sideSpot(14,-1,3.6,{gap:2.4});if(a){reg('slide',a.x,a.z,3.6);const sl=slide(a.x,a.z,1);const b=sideSpot(15,a.s,2.6,{gap:2.4});if(b){reg('swings',b.x,b.z,2.6);swings(b.x,b.z,.5)}}}
  // ── レジャーエリア：遊園地・観覧車（まとめて） ──
  {let am=null;for(const n of [5,7,9,3,11,13,10])for(const sd of [-1,1]){if(!am)am=sideSpot(n,sd,6,{gap:5.2,rim:3})}
   if(am){const e=reg('leisure',am.x,am.z,6),g=new THREE.Group();g.position.set(am.x,0,am.z);worldG.add(g);e.g=g;occ.push({g});glbSwap(g,'amusement_park',{r:6,face:true});
     for(let t=0;t<80;t++){const a=awayAngle(am.x,am.z)+(t%2?1:-1)*(.4+t*.08),d=11.5+Math.floor(t/20)*2,x=am.x+Math.cos(a)*d,z=am.z+Math.sin(a)*d;if(canPlace(x,z,5,{gap:3,rim:3})){const e2=reg('leisure',x,z,5),g2=new THREE.Group();g2.position.set(x,0,z);worldG.add(g2);e2.g=g2;occ.push({g:g2});glbSwap(g2,'ferris_wheel',{r:5,face:true});break}}
     [-1,1].forEach(sd=>{const q=nearestTile(am.x,am.z),dx=q.x-am.x,dz=q.z-am.z,l=Math.hypot(dx,dz)||1,x=am.x+dx/l*7.6-dz/l*sd*2.8,z=am.z+dz/l*7.6+dx/l*sd*2.8;prop('planter',x,z,.55,()=>propPlanter(x,z,[0xe8564b,0xffc933][sd>0?0:1]),[e])})}}
  // ── 病院：入口に植え込み ──
  {const h=sideSpot(24,1,5.4,{gap:4.8});if(h){const e=reg('hospital',h.x,h.z,5.4);e.g=hospital(h.x,h.z,faceRoad(h.x,h.z));
     const q=nearestTile(h.x,h.z),dx=q.x-h.x,dz=q.z-h.z,l=Math.hypot(dx,dz)||1;
     [-1,1].forEach(sd=>{const x=h.x+dx/l*6.7-dz/l*sd*2.4,z=h.z+dz/l*6.7+dx/l*sd*2.4;prop('planter',x,z,.55,()=>propPlanter(x,z,0x4f86e0),[e])})}}
  // ── 商業エリア：カフェ・石畳・街灯・ベンチ ──
  {const c=sideSpot(31,-1,3.9,{gap:4.8});if(c){const e=reg('cafe',c.x,c.z,3.9),q=nearestTile(c.x,c.z),rot=Math.round(Math.atan2(q.x-c.x,q.z-c.z)/(Math.PI/2))*Math.PI/2;
     const dx=q.x-c.x,dz=q.z-c.z,l=Math.hypot(dx,dz)||1;padAt(c.x+dx/l*2,c.z+dz/l*2,6.2,0xd9cdb6);          // 石畳のテラス
     e.g=cafe(c.x,c.z,rot);
     [-1,1].forEach(sd=>{const x=c.x+dx/l*5.2-dz/l*sd*2.6,z=c.z+dz/l*5.2+dx/l*sd*2.6;prop('planter',x,z,.55,()=>propPlanter(x,z,[0xe8733f,0x5cc94c][sd>0?0:1]),[e])});
     {const x=c.x+dx/l*5.4+dz/l*4,z=c.z+dz/l*5.4-dx/l*4;prop('bench',x,z,.9,()=>propBench(x,z,Math.atan2(c.x-x,c.z-z)),[e])}}}
  // ── オフィス街：ビルを道ぞいに並べる（歩道は街灯でそろえる） ──
  {[36,39,42,45,48].forEach((n,i)=>{const w=R_(4,7),d=R_(4,6),r=Math.max(w,d)/2+.45,s=sideSpot(n,i%2?1:-1,r);if(!s)return;
     reg('building',s.x,s.z,r).g=building(s.x,s.z,w,R_(11,26),d,cols[i%5],i)});
   [[34,1],[50,-1]].forEach(([n,sd],i)=>{const s=sideSpot(n,sd,3.5);if(s)reg('house',s.x,s.z,3.5).g=houseSmall(s.x,s.z,0xffe9c2,0xf08a7e,.9,Math.random()*3)})}
  // ── 住宅街：家・庭・柵・植栽（道ぞいに2列） ──
  {const w=[0xfff3d6,0xffe0e0,0xe0f3ff,0xeaffe0],rf=[0xf08a7e,0x7fb2f0,0xb08a6a,0x7fcf9a];
   [53,56,59,62,65,68,71,74].forEach((n,i)=>{const s=sideSpot(n,i%2?1:-1,3.85,{gap:5});if(!s)return;const e=reg('house',s.x,s.z,3.85);e.g=houseSmall(s.x,s.z,w[i%4],rf[(i*3)%4],1,0);
     const q=nearestTile(s.x,s.z),dx=q.x-s.x,dz=q.z-s.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l;
     const fx=s.x+ux*(3.85+1.7),fz=s.z+uz*(3.85+1.7);prop('fence',fx,fz,.5,()=>propFence(fx,fz,4.4,Math.atan2(-uz,ux)+Math.PI/2),[e]);     // 前庭の柵
     const bx=s.x-uz*(3.85+.5)*.6+ux*1.6,bz=s.z+ux*(3.85+.5)*.6+uz*1.6;prop('bush',bx,bz,.8,()=>propBush(bx,bz,.8),[e]);
     if(i%2===0){const mx=s.x+ux*(3.85+2.5)+uz*2.4,mz=s.z+uz*(3.85+2.5)-ux*2.4;prop('mail',mx,mz,.4,()=>propMailbox(mx,mz,Math.atan2(ux,uz)),[e])}
   })}
  // ── 山と川のエリア：山は島のふち寄りに数個だけ（背景） ──
  {let n=0;for(let t=0;t<600&&n<4;t++){const rad=R_(3.6,5),r=rad*1.92,x=R_(-110,130),z=R_(-80,50);if(canPlace(x,z,r,{gap:9,kind:'mountain',rim:3})&&islM(x,z)<r+11){reg('mountain',x,z,r,{gap:9}).g=mountain(x,z,rad,R_(8,13));n++}}}
  // ── 紅葉の台地（高台）：家と、紅葉の林 ──
  {const w=[0xe6cba8,0xf0d8b8];[116,121,126,131].forEach((n,i)=>{const s=sideSpot(n,i%2?1:-1,4.05,{gap:5});if(!s)return;const e=reg('house',s.x,s.z,4.05);e.g=houseSmall(s.x,s.z,w[i%2],0x8a6a5a,1.05,0);
     const q=nearestTile(s.x,s.z),dx=q.x-s.x,dz=q.z-s.z,l=Math.hypot(dx,dz)||1,fx=s.x+dx/l*5.8,fz=s.z+dz/l*5.8;prop('fence',fx,fz,.5,()=>propFence(fx,fz,4.6,Math.atan2(-dz/l,dx/l)+Math.PI/2),[e])})}
  // ── 温泉：滝のそば（岩と一緒に） ──
  {const sp=freeSpot(3,0,5.5,7,26,160);if(sp){const g=new THREE.Group();g.position.set(sp.x,0,sp.z);worldG.add(g);sp.e.g=g;occ.push({g});glbSwap(g,'hot_spring',{r:5.5,face:true});
     for(let i=0;i<3;i++){const a=awayAngle(sp.x,sp.z)+(i-1)*.7,x=sp.x+Math.cos(a)*(5.5+1.2),z=sp.z+Math.sin(a)*(5.5+1.2);prop('rock',x,z,1.1,()=>propRock(x,z,1+i*.15),[sp.e])}}}
}

// ── 地面の模様：草地だけにせず、石畳・花の草地・砂・畑・グラウンドで変化をつける ──
const GTEX={};
function groundTex(kind){
  if(GTEX[kind])return GTEX[kind];
  const rnd=(a,b)=>a+Math.random()*(b-a);
  const t=canvasTex(128,128,(c,w,h)=>{
    if(kind==='cobble'){c.fillStyle='#e8dcc4';c.fillRect(0,0,w,h);for(let y=0;y<8;y++)for(let x=0;x<8;x++){const ox=y%2?8:0;c.fillStyle=['#f3e6cf','#e2d2b6','#ecd9c0','#f0dcd0','#dccbb0'][(x*3+y*5)%5];c.fillRect(x*16+ox+1,y*16+1,14,14)}}
    else if(kind==='meadow'){c.fillStyle='#58bd24';c.fillRect(0,0,w,h);const cl=['#ff8fb0','#ffe14d','#ffffff','#c89bff','#ff9b5e'];for(let i=0;i<110;i++){c.fillStyle=cl[i%5];c.beginPath();c.arc(rnd(4,w-4),rnd(4,h-4),rnd(3,5.5),0,6.3);c.fill()}}
    else if(kind==='sand'){c.fillStyle='#f4dfa0';c.fillRect(0,0,w,h);c.fillStyle='#e6c987';for(let i=0;i<60;i++)c.fillRect(rnd(0,w),rnd(0,h),2,2)}
    else if(kind==='farm'){c.fillStyle='#b9824a';c.fillRect(0,0,w,h);for(let y=6;y<h;y+=16){c.fillStyle='#9a6a3a';c.fillRect(0,y,w,5);c.fillStyle='#5fc24a';for(let x=6;x<w;x+=14)c.fillRect(x,y-4,6,5)}}
    else if(kind==='field'){c.fillStyle='#6cc83c';c.fillRect(0,0,w,h);c.fillStyle='#78d446';for(let x=0;x<w;x+=32)c.fillRect(x,0,16,h);c.strokeStyle='#fff';c.lineWidth=3;c.strokeRect(6,6,w-12,h-12);c.beginPath();c.moveTo(w/2,6);c.lineTo(w/2,h-6);c.stroke();c.beginPath();c.arc(w/2,h/2,20,0,6.3);c.stroke()}
    else if(kind==='flag'){c.fillStyle='#d8c8b0';c.fillRect(0,0,w,h);for(let i=0;i<14;i++){c.fillStyle=['#e7d8c0','#cdbba0','#efe2cc'][i%3];c.fillRect(rnd(0,w-30),rnd(0,h-22),rnd(18,34),rnd(12,22))}}
  });t.wrapS=t.wrapT=THREE.RepeatWrapping;return GTEX[kind]=t;
}
function decal(kind,x,z,r,o={}){                           // 地面にはる模様（丸 or 四角）。ほかの物をさけて置く
  const w=o.w,d=o.d,rr=o.w?Math.hypot(o.w,o.d)/2:r;
  if(!okProp(x,z,rr,o.ign||[]))return null;
  const e=reg('decal',x,z,rr,{gap:0,deco:true}),H=.6,top=new THREE.MeshLambertMaterial({map:groundTex(kind),color:0xc8c8c8}),side=mat(o.side??0x6fc43a);
  const geo=o.w?new THREE.BoxGeometry(w,H,d):new THREE.CylinderGeometry(r,r+.25,H,28);
  const m=new THREE.Mesh(geo,o.w?[side,side,top,side,side,side]:[side,top,side]);
  m.position.set(x,-.2,z);m.rotation.y=o.ry||0;m.receiveShadow=true;m.userData.flat=1;if(o.w&&o.rot)m.rotation.y=o.rot;
  if(!o.w){const u=top.map;u.repeat.set(1,1)}
  worldG.add(m);e.g=m;return e;
}
function buildProps(){                                       // 仕上げ：街灯・林・崖の岩（理由のある場所だけ）
  lampsAlong(4,148,9,1);
  // 林：コースから離れたすきまに、種類ごとにまとめて
  const kinds=['sakura','round','round','pine','autumn','palm'];
  const cands=[];for(let t=0;t<1400;t++){const x=R_(-130,150),z=R_(-90,70);if(islM(x,z)<7)continue;let m=1e9;for(const q of placed)m=Math.min(m,Math.hypot(q.x-x,q.z-z)-q.r);for(const q of allPts)m=Math.min(m,Math.hypot(q.x-x,q.z-z)-1.8);if(m>5&&zoneOk(x,z,3,'land')&&riverDist(x,z)>7)cands.push({x,z,m})}
  cands.sort((a,b)=>b.m-a.m);const chosen=[];
  for(const c of cands){if(chosen.length>=20)break;if(chosen.every(o=>Math.hypot(o.x-c.x,o.z-c.z)>15))chosen.push(c)}
  chosen.forEach(c=>{const q=nearestTile(c.x,c.z);let ch=0,md=1e9;for(const p of CS){const d=(p.x-c.x)**2+(p.z-c.z)**2;if(d<md){md=d;ch=p.ch}}
    const k=['sakura','round','round','pine','autumn','palm'][ch];grove(k,c.x,c.z,k==='pine'?6:5,4.2)});
  // 道ぞいの低木と花：道のすぐ外がわに、ところどころ小さくまとめて（ゆたかな街なみにする）
  {let n=0;for(let i=6;i<148&&n<36;i+=4+Math.floor(Math.random()*3)){const p=POS[i],h=HEAD[i];if(!p)continue;const sd=Math.random()<.5?1:-1,d=3.9+Math.random()*1.2,x=p.x-h.z*sd*d,z=p.z+h.x*sd*d;
    if(Math.random()<.5){if(prop('bush',x,z,.8,()=>propBush(x,z,.8+Math.random()*.2)))n++}else{if(prop('bed',x,z,.9,()=>propFlowerbed(x,z,2.0,Math.atan2(-h.z,h.x))))n++}}}
  // 崖と川ぞいの岩：島のふちに少しだけ
  for(let t=0,n=0;t<400&&n<5;t++){const x=R_(-120,140),z=R_(-90,60),m=islM(x,z);if(m>4&&m<9&&canPlace(x,z,1.6,{gap:5,rim:4})){reg('rock',x,z,1.6,{gap:5}).g=propRock(x,z,R_(1.2,1.8));n++}}
  // 地面の模様
  {const near=(kind,list)=>{const e=placed.find(q=>q.kind===kind);return e};
   const sc=placed.find(q=>q.kind==='school'),cf=placed.find(q=>q.kind==='cafe'),pk=placed.find(q=>q.kind==='park'),hp=placed.find(q=>q.kind==='hospital');
   if(sc){for(const a of [0,1,2,3,4,5,6,7]){const an=awayAngle(sc.x,sc.z)+a*.8,x=sc.x+Math.cos(an)*12,z=sc.z+Math.sin(an)*12;if(decal('field',x,z,0,{w:10,d:6.4,rot:-an,ign:[sc]}))break}}
   [cf,pk,hp].forEach((e,i)=>{if(!e)return;const q=nearestTile(e.x,e.z),dx=q.x-e.x,dz=q.z-e.z,l=Math.hypot(dx,dz)||1;decal(i===1?'flag':'cobble',e.x+dx/l*(e.r+1.6),e.z+dz/l*(e.r+1.6),3.2,{ign:[e]})});
   const pts=[];for(let t=0;t<1600;t++){const x=R_(-130,150),z=R_(-90,70);if(islM(x,z)<8)continue;pts.push([x,z])}
   const kinds=['farm','sand','farm','sand'];let n=0;
   for(const [x,z] of pts){if(n>=kinds.length)break;const k=kinds[n],r=k==='farm'?3.4:R_(3.2,4.4);let md=1e9;for(const q of allPts)md=Math.min(md,Math.hypot(q.x-x,q.z-z));if(md<5)continue;
     if(k==='farm'){if(decal('farm',x,z,0,{w:7,d:4.6,rot:R_(0,3),side:0xa9743f}))n++}else if(k==='sand'){if(decal('sand',x,z,r,{side:0xe9cf8a}))n++}else if(decal('meadow',x,z,r))n++}}
  // 空いた草地をうめる：いちばん広い空きから順に、林・花・低木をひとまとまりずつ置く（草だけの広場をなくす）
  {const T=['round','flowers','pine','bushes','autumn','flowers','sakura','bushes'],bad=[];let n=0;
   for(let it=0;it<260;it++){let best=null,bm=0;
     for(let t=0;t<260;t++){const x=R_(-130,150),z=R_(-90,70);if(islM(x,z)<7||riverDist(x,z)<6||!zoneOk(x,z,3,'land')||bad.some(q=>Math.hypot(q[0]-x,q[1]-z)<4))continue;let m=1e9;for(const q of placed){if(q.kind==='decal')continue;m=Math.min(m,Math.hypot(q.x-x,q.z-z)-q.r*(q.kind==='wedding'?.62:1))}for(const q of allPts)m=Math.min(m,Math.hypot(q.x-x,q.z-z)-1.6);if(m>bm){bm=m;best={x,z}}}
     if(!best||bm<3.6)break;const {x,z}=best,k=T[n++%T.length],n0=placed.length;
     if(k==='flowers'){for(let i=0;i<3;i++){const a=i*2.1+Math.random(),bx=x+Math.cos(a)*1.5,bz=z+Math.sin(a)*1.5;prop('bed',bx,bz,.9,()=>propFlowerbed(bx,bz,1.9,a))}}
     else if(k==='bushes'){for(let i=0;i<3;i++){const a=i*2.1+Math.random(),bx=x+Math.cos(a)*1.3,bz=z+Math.sin(a)*1.3;prop('bush',bx,bz,.8,()=>propBush(bx,bz,.8+Math.random()*.3))}}
     else grove(k,x,z,3,2.4,.85,1.2);
     if(placed.length===n0)bad.push([x,z])}}
}
