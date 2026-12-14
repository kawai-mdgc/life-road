/* ===== 街のエリア設計：建物とそのまわりの空間を、ひとまとまりで置く =====
   ランダムなばらまきはやめて、「どこに・なぜ置くか」が決まっている配置だけにする。 */
const R_=(a,b)=>a+Math.random()*(b-a);
function sideSpot(n,sd,r,o={}){                          // マスnの横（道ぞい）に、建物を置ける場所を探す
  const p=POS[n],h=HEAD[n],gap=o.gap??ROAD_GAP;
  for(const extra of [0,1.3,2.6,4,6]){for(const s of [sd,-sd]){const d=r+gap+.3+extra,x=p.x-h.z*s*d,z=p.z+h.x*s*d;if(canPlace(x,z,r,o))return{x,z,s,n}}}
  return null;
}
function okProp(x,z,r,ign=[],loose=false){                           // 小物を置いてよい場所か（道・川・島の外・ほかの物をさける）
  if(islM(x,z)<r+3.5||!zoneOk(x,z,r,'land')||(!loose&&!flatOk(x,z,r)))return false;
  for(const q of allPts)if((q.x-x)**2+(q.z-z)**2<(r+1.95)**2)return false;
  if(riverDist(x,z)<r+RIVER.w/2+.5)return false;
  for(const q of placed){if(ign.includes(q))continue;if((q.x-x)**2+(q.z-z)**2<(q.r+r)**2)return false}
  return true;
}
function prop(kind,x,z,r,mk,ign=[],loose=false){                       // 小物をひとつ置く（置けなければ何もしない）
  if(!okProp(x,z,r,ign,loose))return null;const e=reg(kind,x,z,r,{gap:0,deco:true});e.g=mk();return e;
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
/* ===== 新マップ：街区ごとの配置（設計図の通り）。建物は同じ通り・広場に向かって、まとまって並べる ===== */
const face90=(x,z)=>Math.round(faceTile(x,z)/(Math.PI/2))*Math.PI/2;
function glbBldg(kind,name,x,z,r,o={}){                        // GLBの建物をひとつ置く（設計図の位置のいちばん近く）
  const s=nearSpot(x,z,r,{kind,...o},o.maxd||10);if(!s)return null;
  const g=new THREE.Group();g.position.set(s.x,0,s.z);worldG.add(g);s.e.g=g;s.e.asset=name;occ.push({g});glbSwap(g,name,{r,face:true});return s;
}
/* GLBを縮尺1.0のまま、四角い敷地で置く。正面はいちばん近いマス（通り）に向ける */
const GLB_FP={merry_go_round:[9.2,9.2],kindergarten:[13.5,9.5],university:[20.2,11.5],library:[11,8.6],station:[13.5,7.8],lookout:[9.6,9.6],lighthouse:[4.8,4.8],school:[14.1,15],wedding_standard:[8.7,12],wedding_luxury:[12.5,15.6],police_station:[10.8,9.3],fountain:[6.5,6.5],bench:[2,.9],flower_bed:[3.5,1.5],amusement_park:[12,9],ferris_wheel:[10.8,4.2],castle_house:[8.6,8.1],hot_spring:[13.4,8.5],beach_house:[11.8,11.8],city_hall:[12.1,10.2],office:[9.9,10.4],tower_apartment:[9.8,8.4],studio_apartment:[8.0,7.1],cafe:[8.6,9.2],convenience_store:[11.2,9.6],hospital:[11.3,9.5],bank:[9.9,9.2],standard_house:[9.4,9.2],family_house:[10.6,9.6],log_house:[11.3,9.5],single_story_house:[11.9,9.5]};
function glbRect(kind,name,cx,cz,o={}){
  const fp=GLB_FP[name],sc=o.s||1;if(!fp)return null;
  const s=nearRect(cx,cz,{kind,w:fp[0]*sc,d:fp[1]*sc,gap:o.gap??1.2,mg:o.mg,rim:o.rim},o.maxd||6);if(!s)return null;
  const g=new THREE.Group();g.position.set(s.x,0,s.z);g.rotation.y=Math.atan2(s.fx,s.fz);worldG.add(g);s.e.g=g;s.e.asset=name;occ.push({g});
  glbSwap(g,name,{s:sc});return s;
}
function buildAreas(){
  reg('plaza',0,-8,9.6,{res:true});                          // 中央のルーレット広場（まわりに何も置かない）
  const cols=[0x9cc3ea,0xb3d1ee,0xc4b6ee,0xa5dfd0,0xf3c394,0xf0b8c8];
  // ── 学校街区（南西）：校舎は北（本通り）向き。校庭は地面の絵で描く。桜は校庭ぞいに一列だけ ──
  {const s=(nearSpot(-34,28,7.4,{kind:'school',rim:1.5,gap:1.2},6)||nearSpot(-34,28,7.4,{kind:'school',rim:1,gap:.8},45));if(s){s.e.g=school(s.x,s.z,Math.PI);
     for(let x=-46;x<=-24;x+=4.5)prop('tree',x,19.6,2.2,()=>tree(x,19.6,'sakura',1.05));
     const a=nearSpot(-45,32,3.6,{kind:'slide',gap:2.4},6);if(a){a.e.g=slide(a.x,a.z,1)}
     const b=nearSpot(-45,40,2.6,{kind:'swings',gap:2.4},6);if(b){swings(b.x,b.z,.5)}}}
  // ── 都市エリア：GLBを縮尺1.0のまま、四角い敷地で通りに面して詰めて置く。高さ（9.6／21／30）の差でスカイラインをつくる ──
  // 北帯（中段の台地・本通りの北がわ）：階段（x=0）をはさんで、左右に高層。玄関は南（通り）向き
  [['tower_apartment',-9.6],['office',-20.4],['studio_apartment',-30],['tower_apartment',9.6],['office',20.4]].forEach(([n,x])=>glbRect('building',n,x*1.25,6.0,{gap:4.2,maxd:5}));
  glbRect('hospital','hospital',32.5,6.0,{gap:1.2,maxd:3});
  // 公共エリア：市役所（中央広場のわき・低地の広場に面して）
  {const c=glbRect('cityhall','city_hall',34,-10,{gap:1.2,maxd:5,rim:3});if(!c)console.error('市役所の置き場所がありません')}                                  // 病院（北帯の東はし）
  // 南帯（低地・本通りの南がわ）：商店街。コンビニ・カフェ・商業ビルを壁のように連ねる（2列目はその奥）
  {let cx=-19;[['studio_apartment','building'],['cafe','cafe'],['convenience_store','shop'],['office','building'],['tower_apartment','building'],['studio_apartment','building']].forEach(([n,k],i)=>{
     const fp=GLB_FP[n],tall=n==='office'||n==='tower_apartment',s=glbRect(k,n,cx+fp[0]/2,22.2,{gap:tall?4.2:1.2,maxd:3});cx+=fp[0]+(tall?4:.6);if(s)cx=Math.max(cx,s.x+(s.e.hw||fp[0]/2)+.6)});}
  [['office',10],['office',-6],['studio_apartment',24],['tower_apartment',-22]].forEach(([n,x])=>glbRect('building',n,x*1.2,34,{gap:4.2,maxd:7}));            // 2列目（奥）

  // ── 住宅街（中段・東）：二列の家が、それぞれ前の通り（コース）に玄関を向けて並ぶ。前に柵・門まわり、うらに庭 ──
  // ── 遊園地・観覧車・温泉（北東）：ひとまとまりの街区 ──
  {glbRect('leisure','ferris_wheel',58,24,{s:1.6,gap:2,maxd:14,rim:3});                 // 観覧車：島のランドマーク（1.6倍）
   glbRect('leisure','amusement_park',58,36,{gap:2,maxd:12,rim:3});
   const hs=glbRect('hotspring','hot_spring',12,34,{gap:2,maxd:6,rim:2});
   if(hs){for(let i=0;i<3;i++){const a=-1.2+i*.7,x=hs.x+Math.cos(a)*9,z=hs.z+Math.sin(a)*9;prop('rock',x,z,1.1,()=>propRock(x,z,1+i*.15),[hs.e])}}}
  // 縮尺1.0のGLBを四角い敷地で、通りに面して連ねる（2列。間に庭のすき間）
  [[43,'single_story_house'],[54,'family_house'],[65,'log_house'],[76,'standard_house']].forEach(([x,n])=>glbRect('house',n,x,-1.5,{gap:1.2,maxd:12,rim:2}));
  [[43,'standard_house'],[54,'family_house'],[65,'single_story_house'],[76,'log_house']].forEach(([x,n])=>glbRect(/apartment/.test(n)?'building':'house',n,x,13,{gap:1.2,maxd:12,rim:2}));
  {
   // 住宅の裏の共同の庭（芝生は庭・公園だけ）
   }
  glbRect('seaside','beach_house',-56,41,{gap:.8,maxd:12,rim:.6,mg:.1});                         // 海辺の家（南の海ぞい）
  // 西の住宅（公園のとなり・学校のそば）に、のこりの家
  [['standard_house',-62,0],['standard_house',34,34]].forEach(([n,x,z])=>glbRect('house',n,x,z,{gap:1.2,maxd:4,rim:2}));
  glbRect('house','log_house',45,34,{gap:.8,maxd:3,rim:.8,mg:.2});
  // ── 公園（西）：池・噴水・ベンチ・花壇・桜 ──
  {const f=nearSpot(-50,-6,3.4,{kind:'park',gap:2.4},6);if(f){padAt(f.x,f.z,3.6,0xe2d6bd);f.e.g=propFountain(f.x,f.z);
     for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,x=f.x+Math.cos(a)*4.6,z=f.z+Math.sin(a)*4.6;prop('bench',x,z,.9,()=>propBench(x,z,Math.atan2(f.x-x,f.z-z)),[f.e])}
     grove('sakura',-72,-6,3,2.6,1,1.2);grove('round',-54,5,3,2.6,.9,1.15)}}
  // ── 高級住宅街（北の高台）：豪邸・式場が石畳の庭に面して並ぶ。庭木は式場のまわりだけ ──
  // ── 城の丘（ゴール）：道がらせんにのぼる輪の中にお城 ──
  {const c=glbRect('castle','castle_house',-54,-27,{gap:1,rim:1,mg:.6,maxd:14});if(c){for(const a of [0.6,2.2,3.8,5.4]){const x=c.x+Math.cos(a)*9,z=c.z+Math.sin(a)*9;prop('tree',x,z,2.4,()=>tree(x,z,'round',1.05))}}}
  ensureRequired();
  try{buildTown()}catch(e){console.error('town',e)}                // 年代ごとの街（必須施設を置いたあと、残った土地に）
  contactShadows();
  setTimeout(facilityReport,0);
}

/* ===== 必須施設の管理：マップを作り直しても、これらが勝手に消えないようにする（なければ、置ける場所を広く探して置く） ===== */
const REQUIRED_ASSETS=[['amusement_park','leisure',58.5,34,6],['ferris_wheel','leisure',67,25,5],['hot_spring','hotspring',46.5,31,5.5],['castle_house','castle',-54,-27,4.2],['beach_house','seaside',-24,36,4.6],['log_house','house',59,1.3,3.4],['studio_apartment','building',51.5,8.6,3.9],['tower_apartment','building',59,8.6,4.2]];
/* 接地影：建物の足もとにやわらかい影を敷いて、地面にどっしり乗って見えるようにする（光の向きに関係なく、まわりをうっすら暗くする） */
let _csTex=null;
function contactShadows(){
  if(!_csTex)_csTex=canvasTex(128,128,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,w*.18,w/2,h/2,w/2);g.addColorStop(0,'rgba(60,50,40,.55)');g.addColorStop(.6,'rgba(60,50,40,.28)');g.addColorStop(1,'rgba(60,50,40,0)');c.fillStyle=g;c.fillRect(0,0,w,h)});
  const mat=new THREE.MeshBasicMaterial({map:_csTex,transparent:true,depthWrite:false,fog:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  placed.forEach(e=>{if(!e.hw||!e.g)return;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),mat),sw=(e.fx!==undefined?1:1);
    m.rotation.x=-Math.PI/2;m.scale.set(e.hw*2+3.2,e.hd*2+3.2,1);m.position.set(e.x,designH(e.x,e.z)+.05,e.z);m.userData.noLift=1;m.userData.flat=1;m.renderOrder=2;worldG.add(m)});
}
/* 四角い敷地の必須品：足りなければ、島ぜんたいを順に探して、条件をだんだんゆるめて置く */
const REQ_RECT=[['cafe','cafe',1,-5,24],['seaside','beach_house',1,-24,36],['castle','castle_house',1,-60,-34],['hospital','hospital',1,32.5,6],['cityhall','city_hall',1,34,-10],['building','office',3,-20,6],['house','single_story_house',1,45,3],['building','tower_apartment',3,-10,6],['house','standard_house',1,-62,0],['house','family_house',1,57,4],['house','log_house',1,45,34]];
function ensureRects(){
  for(const [kind,name,n,ax,az] of REQ_RECT){
    let have=placed.filter(e=>e.asset===name&&e.g).length;
    for(const o of [{gap:1.2,rim:2},{gap:.8,rim:1.2,mg:.2},{gap:.5,rim:.8,mg:.1}]){
      while(have<n&&glbRect(kind,name,ax,az,{...o,maxd:70}))have++;
      if(have>=n)break;
    }
  }
}
function ensureRequired(){
  ensureRects();
  const miss=[];
  REQUIRED_ASSETS.forEach(([name,kind,x,z,r])=>{
    if(placed.some(e=>e.asset===name&&e.g))return;
    const s=glbBldg(kind,name,x,z,r,{gap:1.2,rim:2,maxd:60});if(!s)miss.push(name);
  });
  window.__missingAssets=miss;
  console.log('[LIFE ROAD] 必須施設チェック：'+(miss.length?'置けなかった → '+miss.join(', '):'すべて配置済み'));
}
/* ---- 施設の完全マニフェスト：マップに「実際に表示されているか」を数えて報告する（消えたら赤字で警告）----
   [表示名, 判定, 最低数]。判定は placed の kind / asset と、モデル(g)の有無で行う */
const FACILITY_MANIFEST=[
  ['学校',e=>e.kind==='school',1],['病院',e=>e.kind==='hospital',1],['銀行',e=>e.kind==='bank',1],['警察署',e=>e.kind==='police',1],
  ['結婚式場',e=>e.kind==='wedding',2],['スタート/ゴールゲート',e=>e.kind==='gate',2],['ルーレット広場',e=>e.kind==='roulette',1],
  ['カフェ',e=>e.asset==='cafe',1],['コンビニ',e=>e.asset==='convenience_store',1],['オフィス',e=>e.asset==='office',3],
  ['タワーマンション',e=>e.asset==='tower_apartment',3],['ワンルームマンション',e=>e.asset==='studio_apartment',2],
  ['一軒家',e=>e.asset==='standard_house',1],['ファミリーハウス',e=>e.asset==='family_house',1],['ログハウス',e=>e.asset==='log_house',1],['平屋',e=>e.asset==='single_story_house',1],
  ['お城風の家',e=>e.asset==='castle_house',1],['海辺の家',e=>e.asset==='beach_house',1],['観覧車',e=>e.asset==='ferris_wheel',1],['遊園地',e=>e.asset==='amusement_park',1],['温泉',e=>e.asset==='hot_spring',1],
  ['公園・噴水',e=>e.kind==='park',1],['豪邸',e=>e.kind==='mansion',2]
  ,['市役所',e=>e.asset==='city_hall',1]
];
/* ---- 縮尺の基準表（P0では測るだけ。挙動は変えない）：GLBの元の高さ(m)と、目標の縮尺。目標1.0に統一するのは P1 以降 ---- */
const GLB_NATIVE_H={office:21.2,tower_apartment:29.6,studio_apartment:9.6,cafe:7.7,hospital:8.4,standard_house:5.1,family_house:7.7,log_house:6.8,single_story_house:5.4,beach_house:6.3,castle_house:12.1,convenience_store:5.5,ferris_wheel:10,amusement_park:8.5,hot_spring:7.6};
const SCALE_TARGET={default:1.0,ferris_wheel:1.6};          // ランドマークの観覧車だけ1.6倍
function scaleReport(){
  const out=[];placed.forEach(e=>{const H=GLB_NATIVE_H[e.asset];if(!H||!e.g)return;e.g.updateMatrixWorld(true);const h=new THREE.Box3().setFromObject(e.g).getSize(new THREE.Vector3()).y;
    out.push({asset:e.asset,x:Math.round(e.x),z:Math.round(e.z),k:+(h/H).toFixed(2),target:SCALE_TARGET[e.asset]||SCALE_TARGET.default})});
  window.__scales=out;const ks=out.map(o=>o.k);console.log('[LIFE ROAD] 縮尺レポート：'+out.length+'棟 ／ 実測 '+Math.min(...ks)+'〜'+Math.max(...ks)+'（目標 1.0）');return out;
}
if(typeof location!=='undefined'&&/test=1/.test(location.search))setTimeout(()=>{try{scaleReport()}catch(e){console.error('scale',e)}},9500);
function facilityReport(){
  const rows=FACILITY_MANIFEST.map(([name,f,min])=>{const n=placed.filter(e=>f(e)&&(e.g||e.kind==='bank'||e.kind==='police'||e.kind==='roulette'||e.kind==='gate'||e.kind==='wedding'||e.kind==='park'||e.kind==='mansion')).length;return {name,n,min,ok:n>=min}});
  window.__facilities=rows;const bad=rows.filter(r=>!r.ok);
  if(bad.length)console.error('[LIFE ROAD] 施設が足りません → '+bad.map(r=>r.name+' '+r.n+'/'+r.min).join(', '));
  else console.log('[LIFE ROAD] 施設マニフェスト：'+rows.length+'項目すべてOK');
  return rows;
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
/* コースぞいの飾り：芝生の街区だけ。コースの外側（輪の外・本線の両側）に、木・花壇・植え込みを間をあけて置く。
   置けない所（建物・川・舗装の上）は okProp がはじくので、何も起きない */
const DECOR_SKIP=new Set(['shop','plaza','ridge','leisure']);
function ribbonDecor(){
  const kinds=['round','sakura','round','pine','autumn'];let n=0,k=0;
  for(const pre in RIB.chains){const ch=RIB.chains[pre].slice(1,-1).filter(id=>POS[id]);
    ch.forEach((id,i)=>{
      if(i%2!==(pre==='main'?1:0))return;
      const p=POS[id],h=HEAD[id];if(!h||DECOR_SKIP.has(districtAt(p.x,p.z).id))return;
      k++;const t=k%5,first=k%2?1:-1;
      for(const d of [3.9,4.6,5.4])for(const sd of [first,-first]){
        const x=p.x-h.z*sd*d,z=p.z+h.x*sd*d;let e=null;
        if(t===0||t===3)e=prop('tree',x,z,1.5,()=>tree(x,z,kinds[(k>>1)%kinds.length],.75+.05*(k%4)),[],true);
        else if(t===1)e=prop('bed',x,z,1.3,()=>propFlowerbed(x,z,2.2,Math.atan2(h.x,h.z)+1.5708),[],true);
        else e=prop('bush',x,z,.9,()=>propBush(x,z,.9+.1*(k%3)),[],true);
        if(e){n++;return}
      }
    })}
  // 輪の内側（コースにかこまれた芝生）：真ん中に木、まわりに花壇と植え込み
  for(const pre in RIB.chains){if(pre==='main')continue;
    const poly=RIB.chains[pre].map(id=>[POS[id].x,POS[id].z]);if(DECOR_SKIP.has(districtAt(poly[4][0],poly[4][1]).id))continue;
    let cx=0,cz=0;poly.forEach(q=>{cx+=q[0];cz+=q[1]});cx/=poly.length;cz/=poly.length;
    const inside=(x,z)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
    let m=0;
    for(const [dx,dz,t] of [[0,0,0],[2.6,0,1],[-2.6,0,2],[0,2.6,1],[0,-2.6,2],[1.8,1.8,2],[-1.8,-1.8,1],[3.6,0,2],[-3.6,0,1]]){
      const x=cx+dx,z=cz+dz;if(!inside(x,z)||m>=5)continue;let e=null;
      if(t===0)e=prop('tree',x,z,1.5,()=>tree(x,z,kinds[(m+k)%kinds.length],.85),[],true);
      else if(t===1)e=prop('bed',x,z,1.2,()=>propFlowerbed(x,z,1.8,m*.9),[],true);
      else e=prop('bush',x,z,.8,()=>propBush(x,z,1,[0xff9ec4,0xffd36b,0xb69cff][m%3]),[],true);
      if(e){m++;n++}
    }
  }
  window.__decorCount=n;
}
function buildProps(){
  if(DM){paintLandUse();buildDecorDM();buildVillagers();return}                  // 設計図モード：飾りは design/decor.js のルール配置だけ（ばらまき・ランダムな林はなし）
  paintLandUse();                                            // まず地面の絵（街区の舗装・広場・芝生）を描く
  lampsAlong(4,148,9,1);                                     // 街灯：コースに沿って決まった間隔でだけ
  ribbonDecor();                                             // コースぞいの木・花壇・植え込み（画像のような、かわいい帯の縁どり）
  // 木は意味のある場所だけ：高級住宅街の庭・温泉の森・川ぞい・丘のふもと（ランダムなばらまきはしない）
  grove('pine',-45,-47,4,4.5,1,1.3);grove('round',20,-52,4,5,.95,1.2);grove('autumn',2,-52,4,5,.95,1.2);
  grove('autumn',77,-34,3,3,.9,1.1);grove('sakura',48,-40,3,3.5,.9,1.15);
  grove('round',-72,9,3,3,.95,1.2);grove('sakura',-40,-12,3,3,.95,1.2);
}

/* ===== ?design=1：2D設計図の通りに置く（設計図の位置・GLB。GLBの無い施設は未配置のまま一覧に残す）===== */
const DESIGN_MISSING=[],DESIGN_SKIP=new Set(['plaza','bank1','police','police_p','start','goal','tower1','studio1','cityhall','wedding','hospital_x']);
function reserveLots(){for(const l of DESIGN.lots){const e=reg('lot',l.x,l.z,0,{w:l.w,d:l.d,gap:0,res:true});e.lot=l}}   // 購入用地：見た目は草地のまま、場所だけ確保しておく
function buildDesign(){
  // 校庭・園庭は先に場所を確保（校舎・幼稚園がよける）
  for(const o of DESIGN.facilities){if(o.id==='field')buildSoccer(o);if(o.id==='play'){slide(o.x-2.4,o.z,0);swings(o.x+2.6,o.z+.4,0);reg('play',o.x,o.z,0,{w:o.w,d:o.d,gap:0,res:true})}}
  for(const o of [...DESIGN.facilities,...DESIGN.houses]){
    if(DESIGN_SKIP.has(o.id))continue;                      // 中心の施設・マンション・式場は、専用の処理（buildCenter/buildMansions/buildWeddingSites）が設計図の位置に建てる
    if(o.id==='field'||o.id==='play')continue;
    if(o.kind==='ground'||o.kind==='parking'||o.kind==='park'||o.kind==='plaza')continue;          // 校庭・園庭・駐車場などは、地面の絵（landuse.js）で描く
    if(!o.glb){DESIGN_MISSING.push(o.name);continue}
    const fp=GLB_FP[o.glb];if(!fp){DESIGN_MISSING.push(o.name+'（寸法なし）');continue}
    const sc=Math.max(.55,Math.min(1,Math.min(o.w/fp[0],o.d/fp[1])));          // 設計図の敷地に収まるよう、同じ比率で縮める（引きのばしはしない）
    const kd=o.kind==='house'?'house':o.kind;let s=null;
    for(const [md,gp,rm,k] of [[3,.5,1.2,1],[7,.4,.8,1],[12,.3,.6,.85],[16,.2,.4,.7]]){s=glbRect(kd,o.glb,o.x,o.z,{maxd:md,gap:gp,rim:rm,s:Math.max(.5,sc*k)});if(s)break}
    if(!s)DESIGN_MISSING.push(o.name+'（置けず）');
  }
  window.__designMissing=DESIGN_MISSING;
}
