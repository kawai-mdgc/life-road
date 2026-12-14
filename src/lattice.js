/* ===== コースの格子：すべてのマスは同じ大きさの「正方形の立体ブロック」 =====
   ・マス同士は辺をぴったり接して、1本の連続したコースになる（すきま・重なりなし）
   ・カーブは直角に曲がる（階段状）。台形・扇形のマスは作らない
   ・もとの滑らかな道（設計図の曲線）を「ガイド」にして、ブロックが近くを通るように格子の上を歩かせて決める
   ・分岐は本線のとなりの格子に、決まった数のマスでぐるっと回って合流する。
     本線の間隔と分岐の枚数の偶奇が合わないときだけ、番号の付かない接続パーツ（ジョイント）を1つ入れる */
const LAT={s:3.0,T:.6,bev:.1,edge:.14};                    // s=一辺、T=厚み（一辺の約20%）
const LATCELLS={};                                           // 格子の使用状況 key→{id,conn}
let LATCONN=[];                                              // 接続パーツ（マスとして数えない）
let LATINFO={s:3};
const cKey=(i,j)=>(i+800)*2000+(j+800);
const D4=[[1,0],[0,1],[-1,0],[0,-1]];

function latTerrPen(x,z,s){                                  // ブロックの敷地が段のさかい（擁壁・階段）にまたがっていないか
  let mx=0;const q=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)q.push(designH(x+a*s/2,z+b*s/2));
  for(let a=0;a<3;a++)for(let b=0;b<3;b++){const h=q[a*3+b];if(a<2)mx=Math.max(mx,Math.abs(q[(a+1)*3+b]-h));if(b<2)mx=Math.max(mx,Math.abs(q[a*3+b+1]-h))}
  return mx>.7?9:0;
}
function latWalk(guide,s,N,bridgeLo,bridgeHi){
  const G=guide.G,GL=guide.L,x0=G[0].x,z0=G[0].z,W=(i,j)=>({x:x0+i*s,z:z0+j*s});
  const cache=new Map();
  const near=(i,j)=>{const k=cKey(i,j);let v=cache.get(k);if(v)return v;const p=W(i,j);let bd=1e9,bi=0;
    for(let t=0;t<G.length;t++){const d=(G[t].x-p.x)**2+(G[t].z-p.z)**2;if(d<bd){bd=d;bi=t}}
    v={d:Math.sqrt(bd),u:bi/(G.length-1),pen:latTerrPen(p.x,p.z,s)};cache.set(k,v);return v};
  const t0=guide.curve.getTangentAt(0);let d0=0,bd=-9;D4.forEach((d,k)=>{const v=d[0]*t0.x+d[1]*t0.z;if(v>bd){bd=v;d0=k}});
  let beam=[{i:0,j:0,dir:d0,run:1,prev:null,cost:0,u:0}];
  const B=500;
  for(let n=2;n<=N;n++){
    const cand=new Map();
    for(const st of beam){
      for(const turn of [0,1,3]){
        const dir=(st.dir+turn)%4;
        if(n>=bridgeLo&&n<=bridgeHi&&turn)continue;                  // 橋の前後はまっすぐ
        const ci=st.i+D4[dir][0],cj=st.j+D4[dir][1];
        // 通った格子と重なる／辺で接する（となりあう別のマス）を調べる
        let hit=false,kiss=0;const nb=[[ci+1,cj],[ci-1,cj],[ci,cj+1],[ci,cj-1]];
        for(let p=st;p;p=p.prev){
          if(p.i===ci&&p.j===cj){hit=true;break}
          if(p!==st){for(const q of nb)if(q[0]===p.i&&q[1]===p.j)kiss++}
        }
        if(hit)continue;
        const nr=near(ci,cj);
        let cost=st.cost+2.2*(nr.d/s)**2+nr.pen+kiss*7;
        if(turn){cost+=1.0;if(st.run<2)cost+=3.0}                     // ジグザグにならず、2枚以上まっすぐ進んでから曲がる
        const dp=(nr.u-(n-1)/(N-1))*GL/s;cost+=.04*dp*dp;
        if(nr.u<st.u-.004)cost+=5;
        const key=ci+','+cj+','+dir+','+(turn?1:Math.min(st.run+1,3));
        const ns={i:ci,j:cj,dir,run:turn?1:st.run+1,prev:st,cost,u:Math.max(st.u,nr.u)};
        const o=cand.get(key);if(!o||o.cost>cost)cand.set(key,ns);
      }
    }
    beam=[...cand.values()].sort((a,b)=>a.cost-b.cost).slice(0,B);
    if(!beam.length)return null;
  }
  const e=G[G.length-1];
  const out=beam.map(st=>{const p=W(st.i,st.j);return {st,score:st.cost+6*(Math.hypot(p.x-e.x,p.z-e.z)/s)**2}}).sort((a,b)=>a.score-b.score).slice(0,12);
  return out.map(o=>{const cells=[];for(let p=o.st;p;p=p.prev)cells.push([p.i,p.j]);cells.reverse();return {cells,score:o.score,x0,z0,s}});
}

function latBranch(prefix,count,aId,bId,conn,mainCells,occ,loose){
  const sA=mainCells[aId],sB=mainCells[bId],K=count+(conn?1:0);
  const nbr=(c)=>D4.map(d=>[c[0]+d[0],c[1]+d[1]]);
  const isAdj=(c,e)=>Math.abs(c[0]-e[0])+Math.abs(c[1]-e[1])===1;
  const world=c=>({x:LATINFO.x0+c[0]*LATINFO.s,z:LATINFO.z0+c[1]*LATINFO.s});
  let best=null,bs=1e9,nodes=0;
  const path=[];
  const pen=new Map();const terr=c=>{const k=cKey(c[0],c[1]);let v=pen.get(k);if(v===undefined){const w=world(c);v=latTerrPen(w.x,w.z,LATINFO.s);pen.set(k,v)}return v};
  const dfs=(cur,depth)=>{
    if(++nodes>600000)return;
    if(depth===K){if(!isAdj(cur,sB))return;
      let sc=0;path.forEach((c,idx)=>{sc+=terr(c)*3+.25*(Math.abs(c[0]-sA[0])+Math.abs(c[1]-sA[1]));
        nbr(c).forEach(q=>{const o=occ.get(cKey(q[0],q[1]));if(o&&!o.branch)sc+=1.2})});
      if(sc<bs){bs=sc;best=path.map(c=>c.slice())}return}
    const rem=K-depth,mB=Math.abs(cur[0]-sB[0])+Math.abs(cur[1]-sB[1])-1;
    if(mB>rem||((rem-mB)&1))return;
    for(const q of nbr(cur)){
      if(occ.has(cKey(q[0],q[1])))continue;
      if(Math.abs(q[0]-sA[0])+Math.abs(q[1]-sA[1])>16)continue;
      if(terr(q)&&!loose)continue;
      if(depth>=1&&isAdj(q,sA))continue;
      if(depth+1<K&&isAdj(q,sB))continue;
      let bad=false;for(let k=0;k<path.length-1;k++){const p=path[k];if(p[0]===q[0]&&p[1]===q[1]){bad=true;break}if(isAdj(p,q)&&!(k===0&&depth+1===K)){bad=true;break}}
      if(bad)continue;
      const lst=path[path.length-1];if(lst&&q[0]===lst[0]&&q[1]===lst[1])continue;
      // 出口のとなりの本線以外の枝・本線タイルには、始点Aと終点Bの両どなり以外で触れてよい（コストで減らす）
      path.push(q);dfs(q,depth+1);path.pop();
    }
  };
  nbr(sA).forEach(q=>{if(occ.has(cKey(q[0],q[1]))||(terr(q)&&!loose))return;path.push(q);dfs(q,1);path.pop()});
  return best;
}

function latBuild(){
  const guide={curve:curveMain,L:curveMain.getLength(),G:[]};
  {const N=Math.ceil(guide.L/.5);for(let i=0;i<=N;i++){const p=curveMain.getPointAt(i/N);guide.G.push({x:p.x,z:p.z})}}
  const bLo=BRIDGE_N-4,bHi=BRIDGE_N+3;
  let cands=[];
  for(const s of [2.9,3.0,3.1,3.2,3.3]){const r=latWalk(guide,s,150,bLo,bHi);if(r)cands.push(...r)}
  cands.sort((a,b)=>a.score-b.score);
  for(const cd of cands){if(latAssemble(cd,guide))return}
  throw new Error('lattice failed');
}
function latAssemble(best,guide){
  const s=best.s;LATINFO={s,x0:best.x0,z0:best.z0};LAT.s=s;
  const W=c=>new V3(best.x0+c[0]*s,0,best.z0+c[1]*s);
  const main={},occ=new Map(),cellOf={};
  best.cells.forEach((c,k)=>{const id=String(k+1);main[id]=c;cellOf[id]=c;occ.set(cKey(c[0],c[1]),{id})});
  // 本線
  const chain=(ids,cells)=>{ids.forEach((id,k)=>{const c=cells[k],nx=cells[k+1]||null,pv=cells[k-1]||null;POS[id]=W(c);
    let d=nx?[nx[0]-c[0],nx[1]-c[1]]:pv?[c[0]-pv[0],c[1]-pv[1]]:[1,0];HEAD[id]=new V3(d[0],0,d[1])})};
  const mids=[];for(let n=1;n<=150;n++)mids.push(String(n));
  chain(mids,mids.map(id=>main[id]));
  LATINFO.main=main;LATINFO.occ=occ;
  // 分岐
  LATCONN=[];const BRC={};
  const defs=[['U',12,20,21],['W',8,20,21],['S',10,80,81],['R',10,80,81],['D',8,86,90],['C',8,86,90],['G',8,120,124]];
  for(const [pre,cnt,a,b] of defs){
    const conn=((Math.abs(main[String(a)][0]-main[String(b)][0])+Math.abs(main[String(a)][1]-main[String(b)][1]))&1)===0?true:false;
    // 主線のあいだの「歩数」の偶奇：歩数が偶数のときは、分岐の枚数+接続パーツ(1)で奇数歩にそろえる
    let steps=b-a,needConn=(steps%2===0);
    let r=latBranch(pre,cnt,String(a),String(b),needConn,main,occ,false)||latBranch(pre,cnt,String(a),String(b),needConn,main,occ,true);
    if(!r)return null;
    const cells=[];
    r.forEach((c,k)=>{occ.set(cKey(c[0],c[1]),{id:pre+'?',branch:1});cells.push(c)});
    let ids=[];let ci=0;
    cells.forEach((c,k)=>{if(needConn&&k===0){LATCONN.push({cell:c,pos:W(c),pre});}else{ci++;ids.push(pre+ci)}});
    const tc=needConn?cells.slice(1):cells;
    const aC=main[String(a)],bC=main[String(b)];
    ids.forEach((id,k)=>{const c=tc[k],nx=tc[k+1]||bC,c0=c;POS[id]=W(c);HEAD[id]=new V3(nx[0]-c[0],0,nx[1]-c[1]);cellOf[id]=c});
    BRC[pre]={cells:[aC,...cells,bC],a,b,conn:needConn};
  }
  // 曲線の代わり：中心を結んだ折れ線（地形の用途（章の色・歩道）で使う）
  const poly=(cells)=>{const pts=cells.map(c=>W(c));let acc=[0];for(let i=1;i<pts.length;i++)acc.push(acc[i-1]+pts[i].distanceTo(pts[i-1]));
    const L=acc[acc.length-1];return{getLength:()=>L,getPointAt:t=>{const d=Math.max(0,Math.min(1,t))*L;let k=1;while(k<acc.length-1&&acc[k]<d)k++;const u=(d-acc[k-1])/Math.max(1e-6,acc[k]-acc[k-1]);return pts[k-1].clone().lerp(pts[k],Math.max(0,Math.min(1,u)))},
      getTangentAt:t=>{const d=Math.max(0,Math.min(1,t))*L;let k=1;while(k<acc.length-1&&acc[k]<d)k++;return pts[k].clone().sub(pts[k-1]).normalize()},pts}};
  curveMain=poly(mids.map(id=>main[id]));
  for(const pre in BRC)branchCurves[pre]=poly(BRC[pre].cells);
  LATINFO.cellOf=cellOf;LATINFO.main=main;LATINFO.BRC=BRC;return true;
}

/* ---- 見た目：正方形ブロック。側面アイボリー、上面は鮮やかなパステル＋白い枠、角は少し面取り ---- */
function latBlock(g,p0,x,z,fillCol,plateTex,heading,opts={}){
  const s=LAT.s,T=LAT.T,c=LAT.edge,bv=LAT.bev,hs=s/2;
  const top=(px,pz)=>designH(px,pz)+T,bot=(px,pz)=>Math.min(designH(px,pz)-.35,Hfull(px,pz)-.1)-(opts.bridge?1.1:0);   // 地形のほうが低い所は、足を地面まで伸ばして浮かせない
  const pos=[],col=[],nor=[];const IVO=new THREE.Color(0xfff1d4),CHA=new THREE.Color(0xfffaf0),UND=new THREE.Color(0xffffff);
  const P=(px,pz,y)=>[px-p0.x,y-p0.y,pz-p0.z];
  const cx=x-p0.x,cz=z-p0.z;
  const face=(pts,color)=>{                                   // 4頂点の面を、外向きの法線で追加（折り目をはっきり）
    const a=pts[0],b=pts[1],cc=pts[2],d=pts[3];
    let u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];
    let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const m=[(a[0]+cc[0])/2-cx,(a[1]+cc[1])/2-(top(x,z)-p0.y)+LAT.T/2,(a[2]+cc[2])/2-cz];
    if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0){n=[-n[0],-n[1],-n[2]];pts=[a,d,cc,b]}
    const l=Math.hypot(n[0],n[1],n[2])||1;n=[n[0]/l,n[1]/l,n[2]/l];
    // 三角形2枚（法線が外向きになる順）
    [[0,1,2],[0,2,3]].forEach(t=>t.forEach(k=>{pos.push(...pts[k]);col.push(color.r,color.g,color.b);nor.push(...n)}));
    // 三角形の向き：法線と同じ向きの巻き方にそろえる
    const L=pos.length/3;
    for(const base of [L-6,L-3]){
      const A=pos.slice(base*3,base*3+3),B=pos.slice(base*3+3,base*3+6),C=pos.slice(base*3+6,base*3+9);
      const e1=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],e2=[C[0]-A[0],C[1]-A[1],C[2]-A[2]];
      const cr=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];
      if(cr[0]*n[0]+cr[1]*n[1]+cr[2]*n[2]<0){for(let k=0;k<3;k++){const t=pos[(base+1)*3+k];pos[(base+1)*3+k]=pos[(base+2)*3+k];pos[(base+2)*3+k]=t}}
    }
  };
  const xs=[x-hs,x+hs],zs=[z-hs,z+hs];
  // 側面
  for(const [ax,az,bx,bz] of [[xs[0],zs[0],xs[1],zs[0]],[xs[1],zs[0],xs[1],zs[1]],[xs[1],zs[1],xs[0],zs[1]],[xs[0],zs[1],xs[0],zs[0]]]){
    face([P(ax,az,bot(ax,az)),P(bx,bz,bot(bx,bz)),P(bx,bz,top(bx,bz)-bv),P(ax,az,top(ax,az)-bv)],IVO)}
  // 面取り
  const oc=[[xs[0],zs[0]],[xs[1],zs[0]],[xs[1],zs[1]],[xs[0],zs[1]]],ic=[[xs[0]+c,zs[0]+c],[xs[1]-c,zs[0]+c],[xs[1]-c,zs[1]-c],[xs[0]+c,zs[1]-c]];
  for(let k=0;k<4;k++){const k2=(k+1)%4;face([P(oc[k][0],oc[k][1],top(oc[k][0],oc[k][1])-bv),P(oc[k2][0],oc[k2][1],top(oc[k2][0],oc[k2][1])-bv),P(ic[k2][0],ic[k2][1],top(ic[k2][0],ic[k2][1])),P(ic[k][0],ic[k][1],top(ic[k][0],ic[k][1]))],CHA)}
  face(ic.map(q=>P(q[0],q[1],top(q[0],q[1]))),UND);          // 上面（プレートの下地：白）
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
  const body=new THREE.Mesh(geo,LATMAT());body.userData.noLift=1;body.castShadow=true;body.receiveShadow=true;g.add(body);
  let plate=null;
  if(plateTex){                                                // 番号・アイコン：上面にぴったり貼ったプレート（向きは進行方向が「上」）
    const fw=heading,rt=new V3(-heading.z,0,heading.x),iw=s-2*c,pp=[],uv=[],ix=[0,1,2,0,2,3];
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([sx,sz])=>{const px=x+sx*(hs-c),pz=z+sz*(hs-c);pp.push(...P(px,pz,top(px,pz)+.012));
      const dx=sx*(hs-c),dz=sz*(hs-c);uv.push(.5+(dx*rt.x+dz*rt.z)/iw,.5+(dx*fw.x+dz*fw.z)/iw)});
    const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));pg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));pg.setIndex(ix);pg.computeVertexNormals();
    // 向きをそろえる（上向き）
    const nrm=pg.getAttribute('normal');if(nrm.getY(0)<0){pg.setIndex([0,2,1,0,3,2]);pg.computeVertexNormals()}
    plate=new THREE.Mesh(pg,new THREE.MeshLambertMaterial({map:plateTex}));plate.userData.noLift=1;plate.receiveShadow=true;g.add(plate);
  }
  return {body,plate};
}
let _latMat=null;const LATMAT=()=>_latMat||(_latMat=new THREE.MeshLambertMaterial({vertexColors:true}));

function buildTiles(){                                         // 各マスのグループ（旗など）。形は buildCourseCells() が作る
  SQDATA.forEach(sq=>{
    const p=POS[sq.id],g=new THREE.Group();g.position.copy(p);
    const gold=sq.c==='gold';
    if(gold){
      const s=LAT.s;
      mesh(G_('pole',()=>new THREE.CylinderGeometry(.05,.05,2.2,8)),mat(0xffffff),s*.33,1.4,-s*.33,g);
      const fl=mesh(G_('flag',()=>new THREE.PlaneGeometry(.9,.55)),new THREE.MeshPhongMaterial({color:0xf5b800,side:THREE.DoubleSide,shininess:60}),s*.33+.45,2.1,-s*.33,g);fl.userData.flag=1;
    }
    worldG.add(g);g.userData.lifted=1;TILE[sq.id]={g,base:null,top:null,sq};
  });
}
function buildCourseCells(){
  SQDATA.forEach(sq=>{
    const id=sq.id,T=TILE[id],p0=POS[id],bridge=RIVER.bridge&&RIVER.bridge.includes(id);
    const r=latBlock(T.g,p0,p0.x,p0.z,null,tileTexture(sq),HEAD[id],{bridge});
    T.base=r.body;T.top=r.plate;
  });
  LATCONN.forEach(cn=>{                                         // 接続パーツ（番号なし）
    const g=new THREE.Group(),p=cn.pos.clone();p.y=designH(p.x,p.z)+LAT.T;g.position.copy(p);
    const tex=canvasTex(128,128,c=>{c.fillStyle='#f4e8cb';c.fillRect(0,0,128,128);c.strokeStyle='#fff';c.lineWidth=10;c.strokeRect(5,5,118,118);c.fillStyle='rgba(180,150,90,.35)';c.beginPath();c.arc(64,64,16,0,6.3);c.fill()});
    latBlock(g,p,p.x,p.z,null,tex,new V3(0,0,-1));g.userData.lifted=1;worldG.add(g);
  });
}

/* 監査：段のさかいにまたがるマス、となりのマスとの高さの差が大きい所を数える（0がのぞましい） */
function courseAudit(){
  const bad=[],s=LAT.s,ids=SQDATA.map(q=>q.id);
  ids.forEach(id=>{const p=POS[id];if(latTerrPen(p.x,p.z,s))bad.push(id+':段にまたがる')});
  const cells={};ids.forEach(id=>cells[id]=LATINFO.cellOf[id]);
  ids.forEach(a=>{ids.forEach(b=>{if(a>=b)return;const ca=cells[a],cb=cells[b];if(Math.abs(ca[0]-cb[0])+Math.abs(ca[1]-cb[1])!==1)return;
    const d=Math.abs(designH(POS[a].x,POS[a].z)-designH(POS[b].x,POS[b].z));if(d>.5)bad.push(a+'-'+b+':段差'+d.toFixed(2))})});
  return bad;
}

/* 完全監査：重なり／すきま／浮き・埋まり／擁壁・階段との干渉／建物との干渉 をまとめて数える（0がのぞましい）*/
function courseAuditFull(){
  const s=LAT.s,hs=s/2,ids=SQDATA.map(q=>q.id),R={overlap:[],gap:[],bury:[],wall:[],stair:[],bldg:[],deadStair:[],lonelyWall:[]},INFO={skirt:[]};
  const seen=new Map();ids.forEach(id=>{const c=LATINFO.cellOf[id],k=cKey(c[0],c[1]);if(seen.has(k))R.overlap.push(id+'='+seen.get(k));else seen.set(k,id)});
  LATCONN.forEach(cn=>{const k=cKey(cn.cell[0],cn.cell[1]);if(seen.has(k))R.overlap.push('joint='+seen.get(k));else seen.set(k,'J')});
  // つながり：本線は n→n+1、分岐は 本線A→1→…→最後→本線B が辺で接しているか
  const adj=(a,b)=>Math.abs(Math.hypot(POS[a].x-POS[b].x,POS[a].z-POS[b].z)-s)<1e-6;
  for(let n=1;n<150;n++)if(!adj(String(n),String(n+1)))R.gap.push(n+'-'+(n+1));
  for(const pre in LATINFO.BRC){const B=LATINFO.BRC[pre],cells=B.cells,tiles=[];let k=0;
    // 分岐の各マス（ジョイントを除く）が、前後のセル（ジョイントを含む）と辺で接しているか
    for(let i=1;i<cells.length-1;i++){const a=cells[i-1],b=cells[i];if(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])!==1)R.gap.push(pre+':'+i)}
    const last=cells[cells.length-2],bb=cells[cells.length-1];if(Math.abs(last[0]-bb[0])+Math.abs(last[1]-bb[1])!==1)R.gap.push(pre+':end')}
  // 浮き・埋まり：ブロックの四隅と中心で、地形の高さと設計高さが合っているか
  ids.forEach(id=>{const p=POS[id];[[0,0],[-hs,-hs],[hs,-hs],[hs,hs],[-hs,hs]].forEach(([dx,dz])=>{const d=Hfull(p.x+dx,p.z+dz)-designH(p.x+dx,p.z+dz);if(d>.25)R.bury.push(id+':'+d.toFixed(2));else if(d<-.25&&!(RIVER.bridge||[]).includes(id))INFO.skirt.push(id)})});
  // 擁壁・階段との干渉（ブロックの四角に、擁壁の線・階段の長方形がかかるか）
  const inSq=(x,z,id,m)=>Math.abs(x-POS[id].x)<hs+m&&Math.abs(z-POS[id].z)<hs+m;
  ids.forEach(id=>{
    WALLSEGS.forEach(q=>{const ex=q.ax==='x'?.2:TG.s/2,ez=q.ax==='x'?TG.s/2:.2;if(Math.abs(q.x-POS[id].x)<hs+ex&&Math.abs(q.z-POS[id].z)<hs+ez)R.wall.push(id)});
    STAIR_LINKS.forEach(L=>{const w=L.w/2+.3,D=L.D+.5,x0=Math.min(L.x,L.x+L.dx*D)-(L.dz?w:0),x1=Math.max(L.x,L.x+L.dx*D)+(L.dz?w:0),z0=Math.min(L.z,L.z+L.dz*D)-(L.dx?w:0),z1=Math.max(L.z,L.z+L.dz*D)+(L.dx?w:0);
      if(POS[id].x+hs>x0&&POS[id].x-hs<x1&&POS[id].z+hs>z0&&POS[id].z-hs<z1)R.stair.push(id)})});
  // 階段：両端が「用途のちがう街区」にあり、上下とも歩道（舗装）で終わっているか（行き止まりの階段・意味のない壁の検出）
  STAIR_LINKS.forEach((L,k)=>{const lo={x:L.x-L.dx*1.6,z:L.z-L.dz*1.6},hi={x:L.x+L.dx*(L.D+1.6),z:L.z+L.dz*(L.D+1.6)};
    const a=districtAt(lo.x,lo.z),b=districtAt(hi.x,hi.z);
    if(a===b||!a.built||!b.built)R.deadStair.push('階段'+(k+1)+':街区が同じ/空き地');
    else if(isGrass(lo.x,lo.z,1.0)||isGrass(hi.x,hi.z,1.0))R.deadStair.push('階段'+(k+1)+':上下どちらかが歩道に続かない('+a.id+'→'+b.id+')')});
  WALLSEGS.forEach(q=>{let n=0;for(const o of WALLSEGS)if(o!==q&&Math.hypot(o.x-q.x,o.z-q.z)<TG.s*1.6)n++;if(n<1&&!STAIR_LINKS.some(L=>Math.hypot(L.x-q.x,L.z-q.z)<L.w+4))R.lonelyWall.push(Math.round(q.x)+','+Math.round(q.z))});   // 孤立した擁壁（となりに続く壁が1枚もない）
  // 建物（実際の外形）とブロックの重なり
  placed.forEach(e=>{if(!e.g||e.deco||e.kind==='lamp'||e.kind==='boat'||e.kind==='tree'||e.kind==='bench'||e.kind==='bed'||e.kind==='mail'||e.kind==='fence'||e.kind==='gate'||e.kind==='pond')return;
    e.g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(e.g);
    ids.forEach(id=>{const p=POS[id];if(b.min.x<p.x+hs&&b.max.x>p.x-hs&&b.min.z<p.z+hs&&b.max.z>p.z-hs)R.bldg.push((e.asset||e.kind)+'×'+id)})});
  const total=Object.values(R).reduce((a,v)=>a+v.length,0);R.total=total;window.__courseAudit=R;R.info='地面が低くて足を伸ばしたマス '+INFO.skirt.length+'個';
  const sum=Object.keys(R).filter(k=>k!=='total'&&k!=='info').map(k=>k+' '+R[k].length).join(' ／ ');
  (total?console.error:console.log)('[LIFE ROAD] コース監査：'+sum+' → 合計 '+total+'件');
  return R;
}
if(typeof location!=='undefined'&&/test=1/.test(location.search))setTimeout(()=>{try{courseAuditFull()}catch(e){console.error('audit',e)}},9000);
