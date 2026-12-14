/* ===== 景観の飾り（設計図の通りに置く）=====
   design/decor.js が「ルール」で決めた配置（木・花壇・ベンチ・街灯・柵・岩・小道）を、そのまま3Dに置く。
   ランダムなばらまきはしない。建物・購入用地・玄関前・道・川・段差に当たるものは置かない。 */
const DECOR_GLB={fountain:'fountain',bush:'bush',bed:'flower_bed',bench:'bench',lamp:'street_lamp',fence:'fence',rock:'rock'};
const DECOR_R={tree:1.4,sakura:1.6,palm:1.2,bush:.9,bed:1.0,bench:.9,lamp:.35,fence:1.0,rock:.9,pot:.45,fountain:3.1};
let DECOR_SKIPPED=0,DECOR_PLACED=0,DECOR_ZONES=null;
function decorZones(){                                   // 広場・花畑・池・果樹園：建物が実際に建った場所とぶつかるものは作らない
  if(DECOR_ZONES)return DECOR_ZONES;
  return DECOR_ZONES=DESIGN.decor.filter(z=>z.t==='zone').filter(z=>!placed.some(q=>{if(q.deco||q.kind==='zone')return false;
    if(q.hw){const cx=Math.max(q.x-q.hw,Math.min(z.x,q.x+q.hw)),cz=Math.max(q.z-q.hd,Math.min(z.z,q.z+q.hd));return Math.hypot(z.x-cx,z.z-cz)<z.r+.3}
    return Math.hypot(q.x-z.x,q.z-z.z)<q.r+z.r}));
}
function decorOk(x,z,r){
  if(islM(x,z)<1.4||!zoneOk(x,z,r,'land')||!flatOk(x,z,r*.6))return false;
  if(riverDist(x,z)<RIVER.w/2+r*.5)return false;
  for(const q of allPts)if((q.x-x)**2+(q.z-z)**2<(r+2.1)**2)return false;
  for(const q of placed){
    if(q.hw){if(Math.abs(x-q.x)<q.hw+r*.55&&Math.abs(z-q.z)<q.hd+r*.55)return false}
    else if((q.x-x)**2+(q.z-z)**2<(q.r+r*(q.deco?1:.5))**2*(q.deco?.67:1))return false;
  }
  return true;
}
function decorPot(x,z){
  const P=new Parts();P.cyl(.26,.2,.42,10,0xd0704a,0,.21,0);P.sph(.3,0x4fae55,0,.62,0);P.sph(.12,0xff9ec0,.14,.82,.06);P.sph(.12,0xffe27a,-.12,.78,-.08);
  const g=P.build(worldG);g.position.set(x,0,z);return g;
}
function decorPath(it){
  const g=new THREE.Group();g.position.set(it.x,0,it.z);g.rotation.y=it.rot;
  const m=mesh(new THREE.BoxGeometry(it.w,.1,it.len),mat(0xe4d5b4,20),0,.05,0,g);m.userData.flat=1;
  const e=mesh(new THREE.BoxGeometry(it.w+.3,.06,it.len+.3),mat(0xc9b78f,20),0,.03,0,g);e.userData.flat=1;
  worldG.add(g);return g;
}
function buildDecorDM(){
  DECOR_SKIPPED=0;DECOR_PLACED=0;
  for(const it of DESIGN.decor){
    if(it.t==='zone')continue;
    if(it.t==='path'){decorPath(it);continue}
    const r=DECOR_R[it.t];if(!decorOk(it.x,it.z,r)){DECOR_SKIPPED++;continue}
    const e=reg('deco',it.x,it.z,r*.8,{gap:0,deco:true});DECOR_PLACED++;
    if(it.t==='tree'||it.t==='sakura'||it.t==='palm'){e.g=tree(it.x,it.z,it.t==='tree'?'round':it.t,it.s/.8*.95);continue}
    if(it.t==='pot'){e.g=decorPot(it.x,it.z);continue}
    if(it.t==='lamp'){e.g=propLamp(it.x,it.z);continue}
    const g=new THREE.Group();g.position.set(it.x,0,it.z);g.rotation.y=it.rot;worldG.add(g);e.g=g;occ.push({g});
    glbSwap(g,DECOR_GLB[it.t],{s:it.s});
  }
  for(const z of decorZones())reg('zone',z.x,z.z,z.r,{gap:0,res:true});
  window.__decor={placed:DECOR_PLACED,skipped:DECOR_SKIPPED};
}
/* ---- サッカーコート（校庭）：芝のしま模様・白線・ゴール＋ネット・フェンス ---- */
function buildSoccer(o){
  const g=new THREE.Group();g.position.set(o.x,0,o.z);worldG.add(g);
  const W=o.w-1.2,H=o.d-1.2;
  const tex=canvasTex(1024,Math.round(1024*H/W),(c,w,h)=>{
    const n=10;for(let i=0;i<n;i++){c.fillStyle=i%2?'#6bb94a':'#8cd066';c.fillRect(i*w/n,0,w/n+1,h)}
    const m=w*.03,L=w/W;c.strokeStyle='#fff';c.lineWidth=Math.max(5,w*.011);c.lineJoin='round';
    c.strokeRect(m,m,w-2*m,h-2*m);c.beginPath();c.moveTo(w/2,m);c.lineTo(w/2,h-m);c.stroke();
    c.beginPath();c.arc(w/2,h/2,h*.17,0,6.2832);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(w/2,h/2,5,0,6.2832);c.fill();
    const pw=w*.16,ph=h*.58,gw=w*.055,gh=h*.28;
    c.strokeRect(m,(h-ph)/2,pw,ph);c.strokeRect(w-m-pw,(h-ph)/2,pw,ph);c.strokeRect(m,(h-gh)/2,gw,gh);c.strokeRect(w-m-gw,(h-gh)/2,gw,gh);
    c.beginPath();c.arc(m+pw*.78,h/2,h*.1,-1,1);c.stroke();c.beginPath();c.arc(w-m-pw*.78,h/2,h*.1,Math.PI-1,Math.PI+1);c.stroke();
    [[m,m],[w-m,m],[m,h-m],[w-m,h-m]].forEach(([x,y],i)=>{c.beginPath();c.arc(x,y,w*.012,i%2?Math.PI/2:0,i%2?Math.PI:Math.PI/2);c.stroke()});
  });
  tex.anisotropy=8;
  const pitch=mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshLambertMaterial({map:tex}),0,.12,0,g);pitch.rotation.x=-Math.PI/2;pitch.userData.flat=1;
  const post=mat(0xffffff,80),netMat=new THREE.MeshBasicMaterial({map:canvasTex(128,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2;for(let i=0;i<=8;i++){c.beginPath();c.moveTo(i*w/8,0);c.lineTo(i*w/8,h);c.stroke();c.beginPath();c.moveTo(0,i*h/8);c.lineTo(w,i*h/8);c.stroke()}}),transparent:true,side:THREE.DoubleSide,depthWrite:false,opacity:.75});
  [-1,1].forEach(sd=>{const gx=sd*(W/2-.15),gw=2.8,gh=1.45,gd=.95,gg=new THREE.Group();gg.position.set(gx,.12,0);g.add(gg);
    [-1,1].forEach(z=>mesh(new THREE.CylinderGeometry(.06,.06,gh,8),post,0,gh/2,z*gw/2,gg));
    const bar=mesh(new THREE.CylinderGeometry(.06,.06,gw,8),post,0,gh,0,gg);bar.rotation.x=Math.PI/2;
    [-1,1].forEach(z=>{const b=mesh(new THREE.CylinderGeometry(.04,.04,gd*1.1,6),post,sd*gd*.5,gh*.5,z*gw/2,gg);b.rotation.z=sd*.0;b.scale.set(1,1,1);b.rotation.x=0;b.rotation.z=Math.PI/2});
    const back=mesh(new THREE.PlaneGeometry(gw,gh),netMat,sd*gd,gh/2,0,gg);back.rotation.y=Math.PI/2;
    [-1,1].forEach(z=>{const s=mesh(new THREE.PlaneGeometry(gd,gh),netMat,sd*gd/2,gh/2,z*gw/2,gg)});
    const top=mesh(new THREE.PlaneGeometry(gd,gw),netMat,sd*gd/2,gh,0,gg);top.rotation.x=Math.PI/2});
  // コーナーフラッグ
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{const f=new THREE.Group();f.position.set(a*(W/2-.1),.12,b*(H/2-.1));g.add(f);mesh(new THREE.CylinderGeometry(.03,.03,.9,6),mat(0xffffff),0,.45,0,f);mesh(new THREE.BoxGeometry(.3,.2,.02),mat(0xff5a5a),.15,.8,0,f)});
  const e=reg('field',o.x,o.z,0,{w:o.w+2,d:o.d+2,gap:0,res:true});e.g=g;
  return g;
}
/* ---- 住宅購入用地：買われるまでは自然な草地のまま（座標だけ内部データとして持つ）。買われたら、その用地に家と庭を建てる ---- */
function lotFor(h){
  const pref=h.n==='海辺の豪邸'?['seaside']:h.n==='お城風の家'?['luxury','nature']:h.n==='ログハウス'?['nature','general']:['general','urban','nature','seaside','luxury'];
  for(const d of pref){
    const i=placed.findIndex(q=>q.kind==='lot'&&q.lot&&q.lot.district===d);if(i<0)continue;
    const L=placed[i];placed.splice(i,1);
    let bd=1e9,bx=0,bz=0;for(const r of DESIGN.roads)for(let k=1;k<r.pts.length;k++){const a=r.pts[k-1],b=r.pts[k],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((L.x-a[0])*dx+(L.z-a[1])*dz)/(dx*dx+dz*dz||1))),px=a[0]+dx*t,pz=a[1]+dz*t,dd=Math.hypot(px-L.x,pz-L.z);if(dd<bd){bd=dd;bx=px;bz=pz}}
    const rot=Math.round(Math.atan2(bx-L.x,bz-L.z)/(Math.PI/2))*Math.PI/2,sw=Math.abs(Math.sin(rot))>.5;
    const e=reg('house',L.x,L.z,0,{w:sw?L.lot.d:L.lot.w,d:sw?L.lot.w:L.lot.d,gap:0});
    return{x:L.x,z:L.z,rot,e,lot:L.lot};
  }
  return null;
}
function houseYard(g,size,sp){                               // 買った家の敷地：芝の庭・玄関への小道・生け垣・花壇・木の柵（用地の中に収める）
  const L=sp.lot,sw=Math.abs(Math.sin(sp.rot))>.5,LX=sw?L.d:L.w,LZ=sw?L.w:L.d;
  const hx=size.x/2,hz=size.z/2,YW=Math.min(size.x+3.2,LX),YD=Math.min(size.z+5.0,LZ),oz=Math.max(-LZ/2+YD/2,Math.min(LZ/2-YD/2,(YD-size.z)/2-.6));
  const yard=new THREE.Group();g.add(yard);
  const rim=mesh(new THREE.BoxGeometry(YW+.4,.1,YD+.4),mat(0xd9ccaa,20),0,.05,oz,yard);rim.userData.flat=1;
  const lawn=mesh(new THREE.BoxGeometry(YW,.14,YD),mat(0x9fd67a,20),0,.07,oz,yard);lawn.userData.flat=1;
  const fz=oz+YD/2,pl=Math.max(1.5,fz-hz);
  const path=mesh(new THREE.BoxGeometry(1.3,.18,pl),mat(0xe9dcc0,20),0,.09,hz+pl/2-.2,yard);path.userData.flat=1;
  const put=(name,x,z,ry,s)=>{const q=new THREE.Group();q.position.set(x,.12,z);q.rotation.y=ry;yard.add(q);glbSwap(q,name,{s})};
  const ex=YW/2-.5;
  for(const sd of [-1,1]){
    put('flower_bed',sd*Math.min(hx-1,2.4),hz+.9,0,.7);
    for(let z=-hz+1.2;z<=hz-.6;z+=3)put('bush',sd*Math.min(ex,hx+1),z,0,.62);
    put('fence',sd*Math.min(ex-.9,3.2),fz-.7,0,.7);put('fence',sd*Math.min(ex+.9,5.2),fz-.7,0,.7);
  }
  for(let x=-hx+1.4;x<=hx-1.2;x+=3)put('bush',x,Math.max(-hz-1.0,oz-YD/2+.5),0,.62);
  return yard;
}
