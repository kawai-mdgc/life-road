/* ===== 村人：島の道・広場を歩いたり、立ち話をしたり、コースに手をふったりして、街をにぎやかにする =====
   動きは決まった順路だけ（ランダムには動かない）。建物・木などをよけられる区間だけを歩く。 */
const VILLAGERS=[];
const VIL_COL=[0xe86a6a,0x4a8fe0,0xf0b440,0x58b868,0xa070d8,0xf08ab0,0x3aa7a0,0xe0884a,0x7a9ae8,0xd86aa0];
const VIL_HAIR=[0x4a3426,0x2a2018,0x8a5a35,0xb07a3a,0x1a1a22,0xd4a060];
const VIL_STYLE=['short','long','bob','pony','bun','twin','tuft','spiky'];
const VIL_TALK=['♪','！','…','？','♡'];
const VIL_BUB={};
function villagerBubbleMat(k){
  return VIL_BUB[k]||(VIL_BUB[k]=new THREE.SpriteMaterial({map:canvasTex(96,80,(c,w,h)=>{c.fillStyle='rgba(255,255,255,.97)';rr(c,4,4,w-8,h-26,22);c.fill();c.beginPath();c.moveTo(w/2-9,h-24);c.lineTo(w/2-2,h-6);c.lineTo(w/2+9,h-24);c.fill();
    c.strokeStyle='#d9cfe8';c.lineWidth=3;rr(c,4,4,w-8,h-26,22);c.stroke();c.fillStyle='#e0598a';c.font=`900 38px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText(k,w/2,(h-22)/2+2)}),transparent:true,depthWrite:false}));
}
function villagerBubble(k){const s=new THREE.Sprite(villagerBubbleMat(k));s.scale.set(.95,.8,1);s.renderOrder=6;return s}
function villagerBlocked(x,z,m=.9){                         // 建物・施設・家・まるい置き物にぶつかる場所か
  for(const q of placed){
    if(q.deco||q.kind==='zone'||q.kind==='lot'||q.kind==='field'||q.kind==='play')continue;
    if(q.hw){if(Math.abs(x-q.x)<q.hw+m&&Math.abs(z-q.z)<q.hd+m)return true}
    else if(Math.hypot(x-q.x,z-q.z)<q.r+m)return true;
  }
  return false;
}
const VIL_K=1.8;                                            // 島を歩く人の大きさ（コマのアバターと見た目をそろえる）
function villagerMake(i,o={}){
  const male=i%2===0,d=makeDoll({color:VIL_COL[i%VIL_COL.length],gender:male?'m':'f',hair:VIL_HAIR[(i*3)%VIL_HAIR.length],style:VIL_STYLE[(i*5)%VIL_STYLE.length],pose:o.wave?'wave':undefined,scale:1});
  const g=new THREE.Group();d.scale.setScalar(VIL_K);d.rotation.y=-Math.PI/2;g.add(d);scene.add(g);return{g,d,i};
}
function safeSpan(pts,off,side,loop){                      // 道の上で、ぶつからずに歩ける一番ながい区間 [t0,t1] を返す
  let L=0;const seg=[];for(let i=1;i<pts.length;i++){const l=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(l);L+=l}
  const at=t=>{let acc=0;for(let i=0;i<seg.length;i++){if(t<=acc+seg[i]||i===seg.length-1){const a=pts[i],b=pts[i+1],k=seg[i]?(t-acc)/seg[i]:0,ux=(b[0]-a[0])/(seg[i]||1),uz=(b[1]-a[1])/(seg[i]||1);return{x:a[0]+(b[0]-a[0])*k-uz*off*side,z:a[1]+(b[1]-a[1])*k+ux*off*side,ux,uz}}acc+=seg[i]}};
  if(loop){for(let t=0;t<L;t+=.6){const p=at(t);if(villagerBlocked(p.x,p.z,.6))return null}return{t0:0,t1:L,L,at,loop:true}}
  let best=null,s0=null;
  for(let t=0;t<=L+.01;t+=.6){const p=at(Math.min(t,L)),bad=villagerBlocked(p.x,p.z)||!islOk(p.x,p.z);
    if(!bad&&s0===null)s0=t;
    if((bad||t>=L)&&s0!==null){const e=bad?t-.6:Math.min(t,L);if(e-s0>6&&(!best||e-s0>best.t1-best.t0))best={t0:s0+.6,t1:e-.6};s0=null}}
  return best?{...best,L,at,loop:false}:null;
}
const islOk=(x,z)=>islM(x,z)>2.5&&riverDist(x,z)>RIVER.w/2+.6;
function buildVillagers(){
  let n=0;const routes=[];
  const roads=DESIGN.roads.filter(r=>{let L=0;for(let i=1;i<r.pts.length;i++)L+=Math.hypot(r.pts[i][0]-r.pts[i-1][0],r.pts[i][1]-r.pts[i-1][1]);r.L=L;return L>=18});
  // 1) 道を歩く人：道の長さにあわせて、両がわの歩道に1〜3人
  roads.forEach((r,ri)=>{const per=Math.min(3,1+Math.floor(r.L/45));for(let k=0;k<per;k++){const side=k%2?1:-1,sp=safeSpan(r.pts,r.w/2+.55,side,false);if(sp)routes.push({sp,side,k,ri})}});
  for(const z of decorZones())if(z.kind!=='orchard'){const pts=[];for(let i=0;i<=28;i++){const a=i/28*6.2832;pts.push([z.x+Math.cos(a)*z.r*.84,z.z+Math.sin(a)*z.r*.84])}const sp=safeSpan(pts,0,1,true);if(sp)routes.push({sp,side:1,k:0,ri:99})}
  routes.slice(0,30).forEach((rt,j)=>{const v=villagerMake(n++);Object.assign(v,{kind:'walk',rt,t:rt.sp.t0+((j*.37)%1)*(rt.sp.t1-rt.sp.t0),dir:j%2?-1:1,sp:.85+(j%4)*.17,ph:j*1.7,wait:0});VILLAGERS.push(v)});
  // 2) 立ち話をする2人組：歩道のあき地で向かいあって、かわりばんこに話す
  let pairs=0;
  for(const r of roads){if(pairs>=7)break;const mid=r.L*(.3+.4*((pairs*.37)%1));
    const sp=safeSpan(r.pts,r.w/2+.55,1,false);if(!sp)continue;const t=Math.max(sp.t0+1,Math.min(sp.t1-1,mid));
    const a=sp.at(t-.55),b=sp.at(t+.55);if(villagerBlocked(a.x,a.z,.6)||villagerBlocked(b.x,b.z,.6))continue;
    const A=villagerMake(n++),B=villagerMake(n++);
    Object.assign(A,{kind:'talk',x:a.x,z:a.z,face:Math.atan2(b.x-a.x,b.z-a.z),ph:pairs*2.1,turn:0});Object.assign(B,{kind:'talk',x:b.x,z:b.z,face:Math.atan2(a.x-b.x,a.z-b.z),ph:pairs*2.1,turn:1});
    [A,B].forEach(v=>{v.g.position.set(v.x,worldY(v.x,v.z),v.z);v.g.rotation.y=v.face-Math.PI/2*0;const bub=villagerBubble(VIL_TALK[(pairs+v.turn)%5]);bub.position.y=2.45*VIL_K/2.7;bub.visible=false;v.g.add(bub);v.bub=bub;VILLAGERS.push(v)});pairs++}
  // 3) コースを見て手をふる人：コースのすぐ外がわに立って、通る人に手をふる
  const chains={};Object.values(DESIGN.tiles).forEach(t=>{if(t.chain==='main')(chains.main=chains.main||[]).push(t)});
  const main=(chains.main||[]).sort((a,b)=>a.n-b.n);let waved=0;
  for(let i=6;i<main.length-3&&waved<12;i+=13){const t=main[i],p=main[i-1],q=main[i+1];let dx=q.x-p.x,dz=q.z-p.z;const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;
    let ok=null;for(const off of [5.2,6.4])for(const sd of [1,-1]){const x=t.x-dz*sd*off,z=t.z+dx*sd*off;if(!villagerBlocked(x,z,1.2)&&islOk(x,z)&&flatOk(x,z,.6)&&placed.every(e=>!e.deco||Math.hypot(e.x-x,e.z-z)>e.r+.7)){ok={x,z};break}if(ok)break}
    if(!ok)continue;const v=villagerMake(n++,{wave:true});Object.assign(v,{kind:'wave',x:ok.x,z:ok.z,face:Math.atan2(t.x-ok.x,t.z-ok.z),ph:waved*1.3});
    v.g.position.set(v.x,worldY(v.x,v.z),v.z);v.g.rotation.y=v.face;VILLAGERS.push(v);waved++}
  window.__villagers={total:VILLAGERS.length,walk:VILLAGERS.filter(v=>v.kind==='walk').length,talk:VILLAGERS.filter(v=>v.kind==='talk').length,wave:waved};
}
function villagerTick(dt,tAcc){
  const cp=camP.position;
  for(const v of VILLAGERS){
    const far=Math.hypot(v.g.position.x-cp.x,v.g.position.z-cp.z)>130;v.g.visible=!Cam.is2D&&!far;if(!v.g.visible&&v.kind!=='walk')continue;
    if(v.kind==='walk'){
      const sp=v.rt.sp;
      if(v.wait>0){v.wait-=dt;v.d.position.y=0;v.d.rotation.z=0;continue}
      v.t+=v.dir*v.sp*dt;
      if(sp.loop)v.t=(v.t+sp.L)%sp.L;
      else if(v.t<sp.t0||v.t>sp.t1){v.t=Math.max(sp.t0,Math.min(sp.t1,v.t));v.dir*=-1;v.wait=1.5+(v.ph%2)}
      const p=sp.at(v.t);v.g.position.set(p.x,worldY(p.x,p.z),p.z);v.g.rotation.y=Math.atan2(p.ux*v.dir,p.uz*v.dir);
      v.d.position.y=Math.abs(Math.sin(tAcc*7+v.ph))*.05;v.d.rotation.z=Math.sin(tAcc*7+v.ph)*.07;
    }else if(v.kind==='talk'){
      v.g.position.y=worldY(v.x,v.z);
      const ph=(tAcc*.42+v.ph/6.2832)%1,speaking=(Math.floor(tAcc/2.4+v.ph/3.14159)%2)===v.turn;      // 2.4秒ごとに話す人がかわる
      v.bub.visible=speaking;if(speaking){v.d.position.y=Math.abs(Math.sin(tAcc*9))*.035;v.d.rotation.z=Math.sin(tAcc*5)*.05}else{v.d.position.y=0;v.d.rotation.z=Math.sin(tAcc*1.3+v.ph)*.03}
      if(speaking&&Math.floor(tAcc*1.6)%3===0)v.bub.material=villagerBubbleMat(VIL_TALK[(Math.floor(tAcc*1.6/3)+v.turn)%5]);
    }else if(v.kind==='wave'){
      v.g.position.y=worldY(v.x,v.z);
      const w=v.d.userData.wave;if(w)w.rotation.x=Math.sin(tAcc*6+v.ph)*.55;
      v.d.position.y=Math.abs(Math.sin(tAcc*3+v.ph))*.02;
    }
  }
}
