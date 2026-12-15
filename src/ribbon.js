/* ===== 帯状のコース（リボン）=====
   ・本線：なめらかな曲線（ガイド）に沿って、同じ間隔で150枚のマスを並べる
   ・マス＝進行方向に少し長い、角丸のブロック。となりのマスと辺を共有して、1本の帯になる
   ・分岐：本線の2枚（a→b）のあいだから横へ出て、決まった枚数のマスでぐるっと回って合流する「輪」。
     輪の形（幅・高さ・向き）は、ほかのマスと重ならない・交差しない・8の字にならないものを検索して決める
   ・曲がりの半径はマスの幅の半分より十分に大きく保つ（内側が詰まって重ならない）*/
const LAT={s:3.1,T:1.35,bev:.42,edge:.2,W:3.0};               // s=マスの間隔、W=幅、T=厚み
let LATCONN=[];
let LATINFO={s:3.1};
const RIB={chains:{},quad:{},ds:3.1,bad:[]};
const _pv=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

const RIB_BAKE={U:{side:1,lean:0,dyf:2.6,e:.8,rx0:3.6},W:{side:-1,lean:0,dyf:1.8,e:1.1,rx0:2.4},S:{side:1,lean:0,dyf:2.6,e:1.1,rx0:2.4},R:{side:-1,lean:0,dyf:2.6,e:1.1,rx0:2.4},D:{side:1,lean:0,dyf:.5,e:.8,rx0:0},G:{side:-1,lean:0,dyf:.5,e:.8,rx0:0}};
let RIB_TIP=-6;                                                  // 折り返しの先端を東西にずらす（調整用）
function ribHair(){const d=RIB_TIP;return ribHairPts(50+d,-11,10)}
function ribHairPts(cx,cz,R){const o=[];for(let k=0;k<=6;k++){const t=Math.PI-k/6*Math.PI;o.push([cx-R*Math.sin(t),cz-R*Math.cos(t)])}return o}
function ribGuidePoints(){
  if(window.__GUIDE)return window.__GUIDE.map(p=>new V3(p[0],0,p[1]));       // 設計データ（design/island.json）から差しかえるとき                                    // 設計図の通り。急な折り返しは、半径がとれるよう広げてある
  return [[-66,46],[-73,38],[-73,25],[-65,14],[-50,13],[-38,16],[-24,14],[-8,16],[8,14],[24,16],[40,14],[53,17],
    [66,17],[77,9],[75,1],[69,-3.5],[62,-2],...ribHair(),[62,-21.5],[68,-22],[72.5,-25],[73.5,-30],[70,-35.5],[64,-40.5],[58,-46],[44,-48],
    [26,-46],[8,-41],[-10,-43],[-26,-38],[-39,-42],[-51,-40],[-61,-33],[-61,-26],[-56,-20],[-50,-20],[-46,-25],[-46,-30]].map(p=>new V3(p[0],0,p[1]));
}
function ribResample(curve,n){                                // 曲線を等間隔の点列にする（先頭と末尾を含む n 点）
  const out=[];for(let i=0;i<n;i++)out.push(curve.getPointAt(n>1?i/(n-1):0));return out;
}
function ribPolyline(pts){                                    // 折れ線を曲線オブジェクトのように使う
  const acc=[0];for(let i=1;i<pts.length;i++)acc.push(acc[i-1]+pts[i].distanceTo(pts[i-1]));const L=acc[acc.length-1];
  const at=t=>{const d=Math.max(0,Math.min(1,t))*L;let k=1;while(k<acc.length-1&&acc[k]<d)k++;return {k,u:(d-acc[k-1])/Math.max(1e-6,acc[k]-acc[k-1])}};
  return{getLength:()=>L,pts,getPointAt:t=>{const {k,u}=at(t);return pts[k-1].clone().lerp(pts[k],u)},getTangentAt:t=>{const {k}=at(t);return pts[k].clone().sub(pts[k-1]).normalize()}};
}
function ribMinRadius(P){                                      // 点列の最小の曲がり半径
  let m=1e9;for(let i=1;i<P.length-1;i++){const a=P[i-1],b=P[i],d=P[i+1],ab=_pv(a,b),bc=_pv(b,d),ac=_pv(a,d),s=(ab+bc+ac)/2,ar=Math.sqrt(Math.max(0,s*(s-ab)*(s-bc)*(s-ac)));m=Math.min(m,ab*bc*ac/(4*ar+1e-9))}return m;
}
function ribLoop(pa,pb,side,hs,rx,ry,count,ds,dyf=1.7,lean=0){                // a→b を結ぶ輪の中心線（ローカル座標→世界座標）
  const ex=pb.clone().sub(pa),c=ex.length(),u=ex.clone().normalize(),v=new V3(-u.z,0,u.x).multiplyScalar(side);
  const mid=pa.clone().add(pb).multiplyScalar(.5);
  const W=(x,y)=>mid.clone().addScaledVector(u,x+lean*y).addScaledVector(v,y);
  const dx=Math.max(0,rx-c/2),dy=dx*dyf+(dx>0?1.2:0),hc=hs+dy,ctl=[W(-c/2,0),W(-c/2,hs*.5)];
  if(dx>0){for(let k=0;k<=4;k++){const t=k/4,sm=t*t*(3-2*t);ctl.push(W(-c/2-dx*sm,hs+dy*t))}}else ctl.push(W(-c/2,hs));
  for(let k=1;k<=11;k++){const th=Math.PI-k/12*Math.PI;ctl.push(W(rx*Math.cos(th),hc+ry*Math.sin(th)))}
  if(dx>0){for(let k=4;k>=0;k--){const t=k/4,sm=t*t*(3-2*t);ctl.push(W(c/2+dx*sm,hs+dy*t))}}else ctl.push(W(c/2,hs));
  ctl.push(W(c/2,hs*.5),W(c/2,0));
  const cur=new THREE.CatmullRomCurve3(ctl,false,'centripetal');cur.arcLengthDivisions=400;return cur;
}

/* コースにそった地面：コースの高さを、前後に平均してなだらかにし、まわりの地面をそこへなじませる。
   → 段（低地・中段・高台）のさかいをコースがまたぐ所は、擁壁ではなく坂になる */
function carveBuild(){
  CARVE=null;const SM=7,ST=1.0,ys={},smooth=(ids,fix)=>{
    const pts=ids.map(id=>POS[id]),seg=[0];for(let i=1;i<pts.length;i++)seg.push(seg[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].z-pts[i-1].z));
    const L=seg[seg.length-1],n=Math.max(2,Math.ceil(L/ST)),S=[];let k=0;
    for(let i=0;i<=n;i++){const s=L*i/n;while(k<seg.length-2&&seg[k+1]<s)k++;const t=(s-seg[k])/((seg[k+1]-seg[k])||1),a=pts[k],b=pts[k+1];const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;S.push({x,z,y:designH0(x,z),s})}
    const sm=S.map((q,i)=>{let sum=0,c=0;for(const o of S)if(Math.abs(o.s-q.s)<=SM){sum+=o.y;c++}return{x:q.x,z:q.z,y:sum/c}});
    if(fix){const da=fix.a-sm[0].y,db=fix.b-sm[sm.length-1].y;sm.forEach((q,i)=>{const t=i/(sm.length-1);q.y+=da*(1-t)+db*t})}
    return{sm,seg,pts,S};};
  const all=[],mainIds=RIB.chains.main,m=smooth(mainIds);m.sm.forEach(q=>all.push(q));
  const yAt=(res,id)=>{let bi=0,bd=1e9;res.sm.forEach((q,i)=>{const d=Math.hypot(q.x-POS[id].x,q.z-POS[id].z);if(d<bd){bd=d;bi=i}});return res.sm[bi].y};
  for(const pre in RIB.chains){if(pre==='main')continue;const ch=RIB.chains[pre];const r=smooth(ch,{a:yAt(m,ch[0]),b:yAt(m,ch[ch.length-1])});r.sm.forEach(q=>all.push(q))}
  const cell=4,map=new Map();all.forEach(q=>{const k=Math.floor(q.x/cell)+'_'+Math.floor(q.z/cell);(map.get(k)||map.set(k,[]).get(k)).push(q)});
  CARVE={cell,map,in:LAT.W/2+1.4,R:LAT.W/2+1.4+6};
}
function ribDesign(){                                         // 2D設計図(design_data.js)から、マスの位置と分岐をそのまま読みこむ
  const T=DESIGN.tiles;RIB.bad=[];RIB.chains={};RIB.ds=LAT.s=3.1;
  for(const id in T)POS[id]=new V3(T[id].x,0,T[id].z);
  RIB.chains.main=[...Array(150)].map((_,i)=>String(i+1));
  for(const pre in DESIGN.loops){const c=DESIGN.loops[pre];RIB.chains[pre]=[String(c.a),...[...Array(c.cnt)].map((_,k)=>pre+(k+1)),String(c.b)]}
  const hd=(a,b)=>b.clone().sub(a).setY(0).normalize();
  for(const id of RIB.chains.main){const n=+id,pv=POS[String(Math.max(1,n-1))],nx=POS[String(Math.min(150,n+1))];HEAD[id]=hd(pv,nx)}
  HEAD['20']=hd(POS['19'],POS['W1']);HEAD['21']=hd(POS['W8'],POS['22']);HEAD['80']=hd(POS['79'],POS['S1']);HEAD['81']=hd(POS['S10'],POS['82']);
  for(const pre in DESIGN.loops){const ch=RIB.chains[pre];for(let k=1;k<ch.length-1;k++)HEAD[ch[k]]=hd(POS[ch[k-1]],POS[ch[k+1]])}
  BRIDGE_N=DESIGN.bridgeTile;
  buildRiverPath();
  LATINFO={s:3.1,BRC:{},main:null};
  curveMain=ribPolyline(RIB.chains.main.map(id=>POS[id]));
  for(const pre in DESIGN.loops)branchCurves[pre]=ribPolyline(RIB.chains[pre].map(id=>POS[id]));
  carveBuild();ribQuads();return true;
}
function ribBuild(){
  if(DM)return ribDesign();
  if(!IFLD)islandField();
  const ds=LAT.s=RIB.ds,N=150,guide=new THREE.CatmullRomCurve3(ribGuidePoints(),false,'catmullrom',.5);guide.arcLengthDivisions=3000;
  const L=guide.getLength(),spacing=L/(N-1);RIB.ds=LAT.s=spacing;
  const main=ribResample(guide,N),dense=[];for(let i=0;i<=Math.round(L/.5);i++)dense.push({p:guide.getPointAt(i/Math.round(L/.5)),t:i*.5});
  RIB.bad=[];
  const mr=ribMinRadius(ribResample(guide,Math.round(L/.4)));if(mr<2.7)RIB.bad.push('本線の最小半径 '+mr.toFixed(1));
  for(let i=0;i<N;i++){const id=String(i+1),p=main[i].clone();POS[id]=p;const nx=main[Math.min(N-1,i+1)],pv=main[Math.max(0,i-1)];HEAD[id]=nx.clone().sub(pv).setY(0).normalize()}
  RIB.chains.main=[...Array(N)].map((_,i)=>String(i+1));
  try{buildRiverPath()}catch(e){}                              // 川の通り道（橋のマス98から北へ）。分岐の輪がよけるため、先に決める
  // 分岐：[記号,枚数,a,b]
  const defs=[['U',12,20,21,1],['W',8,20,21,-1],['S',10,80,81,1],['R',10,80,81,-1],['D',8,86,90,1],['C',8,86,90,-1],['G',8,120,124,-1]];
  const tiles=[];for(let i=0;i<N;i++)tiles.push({id:String(i+1),p:main[i]});
  const sideDense=[];
  const taken=[];                                             // 確定した輪の点（密）
  const BRC={};
  for(const [pre,cnt,a,b,pref] of defs){
    const pa=main[a-1],pb=main[b-1],target=(cnt+1)*spacing;let best=null;const why={len:0,rad:0,main:0,taken:0,self:0,land:0};RIB.why=RIB.why||{};RIB.why[pre]=why;
    const bk=RIB_BAKE[pre];   // 探索ずみの形（見つかっていれば、それだけを検証して使う。形を変えたときは RIB_BAKE を空にして再探索）
    for(const side of bk?[bk.side]:[pref,-pref])for(const lean of bk?[bk.lean]:[0,-.4,.4])for(const dyf of bk?[bk.dyf]:[.5,.8,1.2,1.8,2.6])for(const e of bk?[bk.e]:[.6,.8,1.1,1.6])for(const rx0 of bk?[bk.rx0]:[0,1.3,2.4,3.6,5.5,7]){
      const c=_pv(pa,pb),rx=c/2+rx0,ry=Math.max(1.2,rx*e);
      // 長さが target になる 軸の長さ hs を二分探索（かたちは「軸＋丸い頭」）
      let lo=.3,hi=30,cur=null;
      for(let it=0;it<26;it++){const hs=(lo+hi)/2;cur=ribLoop(pa,pb,side,hs,rx,ry,cnt,spacing,dyf,lean);if(cur.getLength()<target)lo=hs;else hi=hs}
      const hs=(lo+hi)/2;cur=ribLoop(pa,pb,side,hs,rx,ry,cnt,spacing,dyf,lean);if(Math.abs(cur.getLength()-target)>.4){why.len++;continue}
      // 等間隔の点（輪の上）
      const Ln=cur.getLength(),pts=[];for(let k=1;k<=cnt;k++)pts.push(cur.getPointAt(k*spacing/Ln));
      const dn=[];for(let i=0;i<=Math.round(Ln/.4);i++)dn.push({p:cur.getPointAt(i/Math.round(Ln/.4)),s:i*.4});
      if(ribMinRadius(dn.map(q=>q.p))<2.6){why.rad++;continue}
      let ok=true;
      // 本線との距離（出入り口の近くは除く）
      for(const q of dn){for(const m of dense){const near=(m.t>(a-1)*spacing-4.5&&m.t<(b-1)*spacing+4.5)&&(q.s<7||q.s>Ln-7);if(near)continue;if(_pv(q.p,m.p)<LAT.W+.02){ok=false;break}}if(!ok)break}
      if(!ok){why.main++;continue}
      // すでに決まった輪、自分自身（離れた部分）との距離
      for(const q of dn){for(const o of taken){if(o.a===a&&(q.s<7||q.s>Ln-7)&&(o.s<7||o.s>o.L-7))continue;if(_pv(q.p,o.p)<LAT.W+.02){ok=false;break}}if(!ok)break;
        for(const r of dn){if(Math.abs(r.s-q.s)>spacing*2.2&&_pv(q.p,r.p)<LAT.W+.02){ok=false;break}}if(!ok)break}
      if(!ok){why.self++;continue}
      // 陸・川
      for(const q of pts){if(islM(q.x,q.z)<3.5||(riverDist(q.x,q.z)<RIVER.w/2+2.2)||(RIVER.src&&Math.hypot(q.x-RIVER.src.x,q.z-RIVER.src.z)<5.4+2.6)){ok=false;break}}
      if(!ok){why.land++;continue}
      const score=hs+ry+rx0*.3+(side===pref?0:3)+Math.abs(lean)*2;
      if(!best||score<best.score)best={score,cur,pts,dn,side,prm:{side,lean,dyf,e,rx0}};
    }
    if(!best){RIB.bad.push('分岐 '+pre+' を置けません');continue}
    best.dn.forEach(q=>taken.push({p:q.p,s:q.s,L:best.cur.getLength(),a}));
    const ids=[];best.pts.forEach((p,k)=>{const id=pre+(k+1);ids.push(id);POS[id]=p;});
    best.pts.forEach((p,k)=>{const nx=best.pts[k+1]||pb,pv=best.pts[k-1]||pa;HEAD[ids[k]]=nx.clone().sub(pv).setY(0).normalize()});
    RIB.chains[pre]=[String(a),...ids,String(b)];BRC[pre]={ids,a,b,cur:best.cur};RIB.prm=RIB.prm||{};RIB.prm[pre]=best.prm;
  }
  // 本線の点も「取られた点」に含める（あとから置く物の判定用）
  LATINFO={s:spacing,BRC,main:null};
  curveMain=ribPolyline(main);
  for(const pre in BRC){const ch=RIB.chains[pre].map(id=>POS[id]);branchCurves[pre]=ribPolyline(ch)}
  carveBuild();
  ribQuads();
  if(RIB.bad.length)console.error('[LIFE ROAD] コース生成の問題：'+RIB.bad.join(' / '));
  return true;
}
let JN=1.0;
function ribQuads(){                                          // 各マスの四角（となりと辺を共有）
  const hw=LAT.W/2;RIB.quad={};
  const mk=(chain)=>{
    const pts=chain.map(id=>POS[id]);
    const bnd=(i)=>{                                          // i と i+1 のさかい：中点・向き
      const A=pts[i],B=pts[i+1],t=B.clone().sub(A).setY(0).normalize(),m=A.clone().add(B).multiplyScalar(.5);return{m,t}};
    chain.forEach((id,i)=>{
      if(RIB.chains.main.includes(id)===false&&(i===0||i===chain.length-1))return;   // 分岐の両端は本線のマス
      if(RIB.quad[id]&&chain!==RIB.chains.main)return;
      const c=pts[i];
      let b0,b1;
      const gapP=i>0&&_pv(pts[i],pts[i-1])>5,gapN=i<pts.length-1&&_pv(pts[i],pts[i+1])>5;
      if(i>0&&!gapP)b0=bnd(i-1);else if(i>0){const f=bnd(i-1);b0={m:c.clone().addScaledVector(f.t,-LAT.s/2),t:f.t}}else{const f=bnd(0);b0={m:c.clone().addScaledVector(f.t,-(_pv(c,pts[1])/2)),t:f.t}}
      if(i<pts.length-1&&!gapN)b1=bnd(i);else if(i<pts.length-1){const f=bnd(i);b1={m:c.clone().addScaledVector(f.t,LAT.s/2),t:f.t}}else{const f=bnd(pts.length-2);b1={m:c.clone().addScaledVector(f.t,_pv(c,pts[pts.length-2])/2),t:f.t}}
      if(chain!==RIB.chains.main){                       // 分岐の出入口のマス：本線のマスと角がぶつからないよう、根元をすこし縮める
        if(i===1)b0={m:b0.m.clone().addScaledVector(b0.t,JN),t:b0.t};
        if(i===chain.length-2)b1={m:b1.m.clone().addScaledVector(b1.t,-JN),t:b1.t}}
      const r0=new V3(-b0.t.z,0,b0.t.x),r1=new V3(-b1.t.z,0,b1.t.x);
      RIB.quad[id]=[b0.m.clone().addScaledVector(r0,-hw),b0.m.clone().addScaledVector(r0,hw),b1.m.clone().addScaledVector(r1,hw),b1.m.clone().addScaledVector(r1,-hw)];   // BL,BR,FR,FL
    })};
  mk(RIB.chains.main);for(const pre in RIB.chains)if(pre!=='main')mk(RIB.chains[pre]);
}

/* ---- 見た目：角丸の四角いブロック。側面アイボリー、上面は鮮やかなパステル＋白い枠、角は面取り ---- */
function ribOutline(q,r,seg){                                  // 四角形の角を丸めた輪郭（反時計まわり）
  const out=[],n=q.length;
  for(let i=0;i<n;i++){const p=q[i],a=q[(i+n-1)%n],b=q[(i+1)%n];
    const da=a.clone().sub(p).setY(0),db=b.clone().sub(p).setY(0),la=da.length(),lb=db.length();da.normalize();db.normalize();
    const rr=Math.min(r,la*.4,lb*.4),pa=p.clone().addScaledVector(da,rr),pb=p.clone().addScaledVector(db,rr);
    for(let k=0;k<=seg;k++){const t=k/seg,u=1-t;out.push(new V3(u*u*pa.x+2*u*t*p.x+t*t*pb.x,0,u*u*pa.z+2*u*t*p.z+t*t*pb.z))}}
  return out;
}
function ribBlock(g,p0,id,plateTex,opts={}){
  const q=RIB.quad[id],T=LAT.T,c=LAT.edge,bv=LAT.bev;
  const cen=q.reduce((a,p)=>a.add(p),new V3()).multiplyScalar(.25);
  // 向きをそろえる（上から見て反時計まわり）
  let area=0;for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4];area+=a.x*b.z-b.x*a.z}
  const Q=area>0?q:q.slice().reverse();
  const out=ribOutline(Q,.45,4);
  // 各マスの上面は「ひとつの傾いた平面」にする（場所ごとに地面の高さをひろうと、角がでこぼこして上面が割れて見える）
  const hd=HEAD[id]||new V3(1,0,0),yc=designH(p0.x,p0.z),sl=(designH(p0.x+hd.x*1.5,p0.z+hd.z*1.5)-designH(p0.x-hd.x*1.5,p0.z-hd.z*1.5))/3;
  const top=(x,z)=>yc+sl*((x-p0.x)*hd.x+(z-p0.z)*hd.z)+T,bot=(x,z)=>opts.bridge?designH(x,z)-.35-.2:Math.min(designH(x,z)-.35,Hfull(x,z)-.1);   // 橋のマスは足をのばさない（アーチの下をぬく）
  const pos=[],col=[],nor=[];const IVO=new THREE.Color(0xfff1d4),CHA=new THREE.Color(0xfffaf0),UND=new THREE.Color(0xffffff);
  const P=(x,z,y)=>[x-p0.x,y-p0.y,z-p0.z];
  const tri=(A,B,C,color,nn)=>{for(const p of [A,B,C]){pos.push(...p);const k=Array.isArray(color)?color[[A,B,C].indexOf(p)]:color;col.push(k.r,k.g,k.b);nor.push(...nn)}};
  const SBOT=new THREE.Color(0xa6a4a2),STOP=new THREE.Color(0xe9e6e1);
  const n=out.length,nrm2=(a,b)=>{const t=b.clone().sub(a).setY(0).normalize();return new V3(t.z,0,-t.x)};
  // 外向きの法線（xz）：輪郭の向きに合わせて、重心から外へ向くほうを採る
  const outN=(a,b)=>{let v=nrm2(a,b);const m=a.clone().add(b).multiplyScalar(.5).sub(cen);return v.dot(m)<0?v.negate():v};
  const inn=out.map((p,i)=>{const a=out[(i+n-1)%n],b=out[(i+1)%n],v=outN(a,b).add(outN(p,b)).normalize();return p.clone().addScaledVector(v,-c)});
  for(let i=0;i<n;i++){const j=(i+1)%n,a=out[i],b=out[j],ai=inn[i],bi=inn[j],nv=outN(a,b);
    const A=P(a.x,a.z,bot(a.x,a.z)),B=P(b.x,b.z,bot(b.x,b.z)),C=P(b.x,b.z,top(b.x,b.z)-bv),D=P(a.x,a.z,top(a.x,a.z)-bv);
    const sh=.62+.38*Math.max(0,nv.x*-.45+nv.z*.89),sb=SBOT.clone().multiplyScalar(sh*.9),st=STOP.clone().multiplyScalar(sh);   // 向きごとに、ブロックの面に影をつける
    tri(A,B,C,[sb,sb,st],[nv.x,0,nv.z]);tri(A,C,D,[sb,st,st],[nv.x,0,nv.z]);   // 側面：下ほど濃く（立体感）
    const E=P(ai.x,ai.z,top(ai.x,ai.z)),F=P(bi.x,bi.z,top(bi.x,bi.z)),cn=[nv.x*.7,.7,nv.z*.7];
    tri(D,C,F,CHA,cn);tri(D,F,E,CHA,cn);
  }
  const ctr=P(cen.x,cen.z,top(cen.x,cen.z));
  for(let i=0;i<n;i++){const j=(i+1)%n;tri(ctr,P(inn[i].x,inn[i].z,top(inn[i].x,inn[i].z)),P(inn[j].x,inn[j].z,top(inn[j].x,inn[j].z)),UND,[0,1,0])}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
  const body=new THREE.Mesh(geo,LATMAT());body.userData.noLift=1;body.castShadow=true;body.receiveShadow=true;g.add(body);
  let plate=null;
  if(plateTex){                                                // 番号・アイコン：上面のプレート。四隅をそのまま結び、向きは進行方向が「上」
    const inset=(p,k)=>{const o=Q[k],dir=cen.clone().sub(p).setY(0).normalize();return p.clone().addScaledVector(dir,c*1.25)};
    const order=q;                                             // BL,BR,FR,FL（テクスチャの下左・下右・上右・上左）
    const pp=[],uv=[[0,0],[1,0],[1,1],[0,1]];
    order.forEach((p,k)=>{const r=inset(p,k);pp.push(...P(r.x,r.z,top(r.x,r.z)+.012))});
    const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));pg.setAttribute('uv',new THREE.Float32BufferAttribute(uv.flat(),2));pg.setIndex([0,1,2,0,2,3]);pg.computeVertexNormals();
    const nrm=pg.getAttribute('normal');if(nrm.getY(0)<0){pg.setIndex([0,2,1,0,3,2]);pg.computeVertexNormals()}
    plate=new THREE.Mesh(pg,new THREE.MeshLambertMaterial({map:plateTex,alphaTest:.5,emissive:0x0c0a08}));plate.userData.noLift=1;plate.receiveShadow=true;g.add(plate);
  }
  return {body,plate};
}
let _latMat=null;const LATMAT=()=>_latMat||(_latMat=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));
function buildTiles(){
  SQDATA.forEach(sq=>{
    const p=POS[sq.id],g=new THREE.Group();g.position.copy(p);
    if(sq.c==='gold'){
      const s=LAT.s;
      mesh(G_('pole',()=>new THREE.CylinderGeometry(.05,.05,2.2,8)),mat(0xffffff),s*.33,1.4,-s*.33,g);
      const fl=mesh(G_('flag',()=>new THREE.PlaneGeometry(.9,.55)),new THREE.MeshPhongMaterial({color:0xf5b800,side:THREE.DoubleSide,shininess:60}),s*.33+.45,2.1,-s*.33,g);fl.userData.flag=1;
    }
    worldG.add(g);g.userData.lifted=1;TILE[sq.id]={g,base:null,top:null,sq};
  });
}
/* 縁石：コースぜんたいを、白〜クリーム色の太い帯でぐるっと囲む（マスの下に敷く。マスのまわりと、輪の内側・外側にはみ出して見える） */
function buildCurb(){
  const mat=new THREE.MeshLambertMaterial({color:0xfff3dc}),hw=LAT.W/2+.55;
  for(const pre in RIB.chains){
    const ch=RIB.chains[pre].map(id=>POS[id]);const pts=[];
    for(let i=0;i<ch.length-1;i++){const a=ch[i],b=ch[i+1],n=Math.max(1,Math.round(_pv(a,b)/.7));for(let k=0;k<n;k++)pts.push(a.clone().lerp(b,k/n))}
    pts.push(ch[ch.length-1].clone());
    if(pre==='main'&&typeof HEAD!=='undefined'&&HEAD[1]){const p1=POS[1],h=HEAD[1];for(let d=.7;d<=4.3;d+=.7)pts.unshift(new V3(p1.x-h.x*d,p1.y,p1.z-h.z*d))}   // スタート：1マス目の手前にも同じ帯をのばし、門の床と継ぎ目なくつなぐ
    const pos=[],idx=[];
    pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],t=b.clone().sub(a).setY(0).normalize(),nx=-t.z,nz=t.x;
      for(const s of [-1,1]){const x=p.x+nx*hw*s,z=p.z+nz*hw*s,y=designH(x,z)+LAT.T*.58,yb=designH(x,z)-.25;pos.push(x,y,z,x,yb,z)}});
    for(let i=0;i<pts.length-1;i++){const a=i*4,b=a+4;
      idx.push(a,b,a+2, a+2,b,b+2);                    // 上面
      idx.push(a,a+1,b, b,a+1,b+1);                    // 左の側面
      idx.push(a+2,b+2,a+3, a+3,b+2,b+3)}              // 右の側面
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0xfff3dc,side:THREE.DoubleSide}));m.userData.noLift=1;m.receiveShadow=true;worldG.add(m);
  }
}
function buildCourseCells(){
  buildCurb();
  SQDATA.forEach(sq=>{
    const id=sq.id,T=TILE[id],p0=POS[id],bridge=RIVER.bridge&&RIVER.bridge.includes(id);
    if(!RIB.quad[id])return;
    const r=ribBlock(T.g,p0,id,tileTexture(sq),{bridge});
    T.base=r.body;T.top=r.plate;
  });
}

/* ---- 監査：重なり／すきま／浮き・埋まり／擁壁・階段との干渉／建物との干渉 を数える（0がのぞましい）---- */
function ribPoly(id){return RIB.quad[id].map(p=>[p.x,p.z])}
function polyHit(A,B,tol=.2){                                  // 凸な四角形どうしの重なり（分離軸）。めり込みが tol 以下のものは「接している」とみなす
  for(const P of [A,B])for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],nx=b[1]-a[1],nz=-(b[0]-a[0]);
    let mA=1e9,MA=-1e9,mB=1e9,MB=-1e9;A.forEach(p=>{const d=p[0]*nx+p[1]*nz;mA=Math.min(mA,d);MA=Math.max(MA,d)});B.forEach(p=>{const d=p[0]*nx+p[1]*nz;mB=Math.min(mB,d);MB=Math.max(MB,d)});
    const l=Math.hypot(nx,nz);if(MA<=mB+tol*l||MB<=mA+tol*l)return false}
  return true;
}
function courseAuditFull(){
  const ids=SQDATA.map(q=>q.id),R={overlap:[],gap:[],bury:[],wall:[],stair:[],bldg:[],deadStair:[],lonelyWall:[],curve:[]},INFO={skirt:[]};
  const sp=RIB.ds,nb=new Set();
  for(const k in RIB.chains){const ch=RIB.chains[k];for(let i=0;i<ch.length-1;i++){nb.add(ch[i]+'|'+ch[i+1]);nb.add(ch[i+1]+'|'+ch[i])}}
  const poly={};ids.forEach(id=>{if(RIB.quad[id])poly[id]=ribPoly(id)});
  for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const a=ids[i],b=ids[j];if(!poly[a]||!poly[b])continue;if(_pv(POS[a],POS[b])>sp*2.6)continue;
    if(nb.has(a+'|'+b))continue;
    // 同じ輪の入口（a/b の本線マス）の隣は許す：分岐の最初・最後のマスと a,b は辺が接する
    const endT=id=>{for(const k in RIB.chains){if(k==='main')continue;const c=RIB.chains[k];if(c[1]===id||c[c.length-2]===id)return true}return false};
    if(polyHit(poly[a],poly[b],(endT(a)||endT(b))?.2:.2))R.overlap.push(a+'×'+b)}
  for(const k in RIB.chains){const ch=RIB.chains[k];for(let i=0;i<ch.length-1;i++){const d=_pv(POS[ch[i]],POS[ch[i+1]]);if(d>sp*1.45||d<sp*.6)R.gap.push(ch[i]+'-'+ch[i+1]+':'+d.toFixed(1))}}
  for(const k in RIB.chains){const P=RIB.chains[k].map(id=>POS[id]);if(P.length>3){const m=ribMinRadius(P);if(m<2.6)R.curve.push(k+':半径'+m.toFixed(1))}}
  ids.forEach(id=>{const p=POS[id];if(!poly[id])return;poly[id].concat([[p.x,p.z]]).forEach(([x,z])=>{const d=Hfull(x,z)-designH(x,z);if(d>.25)R.bury.push(id+':'+d.toFixed(2));else if(d<-.25&&!(RIVER.bridge||[]).includes(id))INFO.skirt.push(id)})});
  const inP=(x,z,id,m)=>{const q=poly[id];if(!q)return false;const cx=q.reduce((a,p)=>a+p[0],0)/4,cz=q.reduce((a,p)=>a+p[1],0)/4;return Math.hypot(x-cx,z-cz)<LAT.W/2+m};
  ids.forEach(id=>{
    WALLSEGS.forEach(q=>{if(inP(q.x,q.z,id,.5))R.wall.push(id)});
    STAIR_LINKS.forEach(L=>{const w=L.w/2+.3,D=L.D+.5,x0=Math.min(L.x,L.x+L.dx*D)-(L.dz?w:0),x1=Math.max(L.x,L.x+L.dx*D)+(L.dz?w:0),z0=Math.min(L.z,L.z+L.dz*D)-(L.dx?w:0),z1=Math.max(L.z,L.z+L.dz*D)+(L.dx?w:0);
      if(POS[id].x+1.5>x0&&POS[id].x-1.5<x1&&POS[id].z+1.5>z0&&POS[id].z-1.5<z1)R.stair.push(id)})});
  STAIR_LINKS.forEach((L,k)=>{const lo={x:L.x-L.dx*1.6,z:L.z-L.dz*1.6},hi={x:L.x+L.dx*(L.D+1.6),z:L.z+L.dz*(L.D+1.6)};
    const a=districtAt(lo.x,lo.z),b=districtAt(hi.x,hi.z);
    if(a===b||!a.built||!b.built)R.deadStair.push('階段'+(k+1)+':街区が同じ/空き地');
    else if(isGrass(lo.x,lo.z,1.0)||isGrass(hi.x,hi.z,1.0))R.deadStair.push('階段'+(k+1)+':上下どちらかが歩道に続かない('+a.id+'→'+b.id+')')});
  WALLSEGS.forEach(q=>{let n=0;for(const o of WALLSEGS)if(o!==q&&Math.hypot(o.x-q.x,o.z-q.z)<TG.s*1.6)n++;if(n<1&&!STAIR_LINKS.some(L=>Math.hypot(L.x-q.x,L.z-q.z)<L.w+4))R.lonelyWall.push(Math.round(q.x)+','+Math.round(q.z))});
  placed.forEach(e=>{if(!e.g||e.deco||['lamp','boat','tree','bench','bed','mail','fence','gate','pond'].includes(e.kind))return;
    e.g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(e.g),B=[[b.min.x,b.min.z],[b.max.x,b.min.z],[b.max.x,b.max.z],[b.min.x,b.max.z]];
    ids.forEach(id=>{if(poly[id]&&polyHit(poly[id],B))R.bldg.push((e.asset||e.kind)+'×'+id)})});
  const total=Object.values(R).reduce((a,v)=>a+v.length,0);R.total=total;window.__courseAudit=R;R.info='地面が低くて足を伸ばしたマス '+INFO.skirt.length+'個';
  const sum=Object.keys(R).filter(k=>k!=='total'&&k!=='info').map(k=>k+' '+R[k].length).join(' ／ ');
  (total?console.error:console.log)('[LIFE ROAD] コース監査：'+sum+' → 合計 '+total+'件');
  return R;
}
if(typeof location!=='undefined'&&/test=1/.test(location.search))setTimeout(()=>{try{courseAuditFull()}catch(e){console.error('audit',e)}},9000);
