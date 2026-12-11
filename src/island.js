/* ===== 島：外周のある地形・断面・海・川/滝/橋・コースの土台 =====
   ゲームの進行データ（POS/HEAD/マスのID・接続）はそのまま。ここは見た目の高さ(y)と地形だけを作る。 */
const SEA_Y=-9,ISL_BOT=-22,SLAB_T=.3,TILE_T=.3;
const ISL={cx:0,cz:-14,rx:200,rz:104,p:3};
const islF=th=>.96+.06*Math.sin(3*th+1)+.045*Math.sin(5*th+.6)+.03*Math.sin(9*th+2)+.018*Math.sin(15*th+.3);
const islN=(u,v)=>Math.pow(Math.pow(Math.abs(u),ISL.p)+Math.pow(Math.abs(v),ISL.p),1/ISL.p);
function islM(x,z){const u=(x-ISL.cx)/ISL.rx,v=(z-ISL.cz)/ISL.rz;return(islF(Math.atan2(v,u))-islN(u,v))*ISL.rz*.75}   // 島の内側がプラス（おおよその距離）
function islSnap(x,z){const u=(x-ISL.cx)/ISL.rx,v=(z-ISL.cz)/ISL.rz,th=Math.atan2(v,u),k=islF(th)/(islN(u,v)||1e-6);return[ISL.cx+u*k*ISL.rx,ISL.cz+v*k*ISL.rz,th]}
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const lerpN=(a,b,k)=>a+(b-a)*k;

/* ---- コースの高さ（マス番号ごとに決める。ゆるやかな上り下り） ---- */
const KEYH=[[1,0],[10,0],[22,.9],[34,.4],[46,1.7],[58,3],[70,3.2],[80,2.3],[90,1.6],[97,1.6],[104,2.1],[114,3.5],[124,5],[134,4.2],[144,1.8],[150,.5]];
function keyH(n){
  if(n<=KEYH[0][0])return KEYH[0][1];
  for(let i=1;i<KEYH.length;i++)if(n<=KEYH[i][0]){const a=KEYH[i-1],b=KEYH[i],k=(n-a[0])/(b[0]-a[0]);return lerpN(a[1],b[1],(1-Math.cos(k*Math.PI))/2)}
  return KEYH[KEYH.length-1][1];
}
const BR_ENDS={U:[20,21],W:[20,21],S:[80,81],R:[80,81],D:[86,90],C:[86,90],G:[120,124]},BR_CH={U:0,W:0,S:2,R:2,D:3,C:3,G:4};
let CS=[],CURVES=[];                                      // コース上の点：{x,z,y(土台の上面),ch}
function islandInit(){                                    // 道ができた直後：マスの高さを決める（POSのyだけ）
  for(let n=1;n<=150;n++)POS[n].y=keyH(n)+SLAB_T;
  for(const pre in BR_ENDS){const [a,b]=BR_ENDS[pre],c=branchCurves[pre],cnt=Object.keys(POS).filter(k=>k.startsWith(pre)).length;
    for(let j=1;j<=cnt;j++)POS[pre+j].y=lerpN(keyH(a),keyH(b),j/(cnt+1))+SLAB_T}
  CS=[];CURVES=[];
  const addC=(curve,N,hAt,chAt)=>{const arr=[];for(let i=0;i<=N;i++){const t=i/N,p=curve.getPointAt(t),q={x:p.x,z:p.z,y:hAt(t)+SLAB_T,ch:chAt(t)};arr.push(q);CS.push(q)}CURVES.push(arr)};
  addC(curveMain,320,t=>keyH(1+149*t),t=>chapterOf(String(Math.round(1+149*t))));
  for(const pre in BR_ENDS){const [a,b]=BR_ENDS[pre];addC(branchCurves[pre],44,t=>lerpN(keyH(a),keyH(b),t),()=>BR_CH[pre])}
}

/* ---- 地形の高さ ---- */
const BUMPS=[[-120,-105,22,3.2],[20,-112,26,4.2],[135,-100,20,3.4],[-185,-20,20,3.2],[185,-10,22,3.6],[-160,55,16,2.4],[165,60,16,2.6],[-55,5,18,1.8],[95,3,20,1.6],[-10,-60,12,1.2]];
function hBase(x,z){let h=.25*Math.sin(x*.05+1)*Math.cos(z*.06);for(const b of BUMPS){const d2=((x-b[0])**2+(z-b[1])**2)/(2*b[2]*b[2]);if(d2<9)h+=b[3]*Math.exp(-d2)}
  if(RIVER.src){const d2=((x-RIVER.src.x)**2+(z-RIVER.src.z)**2)/(2*10*10);if(d2<9)h+=3.6*Math.exp(-d2)}return h}
let RWY=[],RIV_END=0,FALL_I=0,PLAT=[];                    // 川の水面の高さ、川の終わり、滝の位置、ならした土地
function riverCarve(x,z,h){
  let md=1e9,mi=0;const P=RIVER.pts;
  for(let i=0;i<=RIV_END;i++){const d=(P[i].x-x)**2+(P[i].z-z)**2;if(d<md){md=d;mi=i}}
  const d=Math.sqrt(md),hw=RIVER.w/2+.5;
  if(d<hw+3){const bed=RWY[mi]-.9,k=1-sm(hw,hw+2.6,d);h=lerpN(h,bed,k)}
  const sp=RIVER.src,ds=Math.hypot(x-sp.x,z-sp.z);
  if(ds<9){const k=1-sm(4.6,8,ds);h=lerpN(h,RWY[0]-.9,k)}
  return h;
}
function Hpre(x,z,nr){
  let h=hBase(x,z),sw=0,sh=0,md=1e9;
  for(const q of CS){const d2=(q.x-x)**2+(q.z-z)**2;if(d2<md)md=d2;if(d2<300){const w=Math.exp(-d2/50);sw+=w;sh+=w*(q.y-SLAB_T)}}
  if(sw>1e-6)h=lerpN(h,sh/sw,1-sm(5,15,Math.sqrt(md)));
  if(!nr)h=riverCarve(x,z,h);
  const s=z-coastZ(x),bt=sm(-3,1,s),yb=-.3*Math.max(s,0)-.55*Math.max(s-3,0);
  h=lerpN(h,yb,bt);
  return Math.max(h,ISL_BOT+1);
}
function Hfull(x,z){let h=Hpre(x,z);for(const p of PLAT){const d=Math.hypot(x-p.x,z-p.z);if(d<p.r+3.2)h=lerpN(h,p.y,1-sm(p.r,p.r+3.2,d))}return h}
let TG=null;                                              // 地形の高さの格子（実行中の高さ検索はこれを使う）
function terrainY(x,z){
  if(!TG)return 0;
  const fx=(x-TG.x0)/TG.s,fz=(z-TG.z0)/TG.s;let i=Math.floor(fx),j=Math.floor(fz);
  if(i<0||j<0||i>=TG.nx-1||j>=TG.nz-1)return SEA_Y;
  const a=fx-i,b=fz-j,H=TG.h,n=TG.nx;
  return(H[j*n+i]*(1-a)+H[j*n+i+1]*a)*(1-b)+(H[(j+1)*n+i]*(1-a)+H[(j+1)*n+i+1]*a)*b;
}
function courseNear(x,z,r=2.2){let m=r*r,b=null;for(const q of CS){const d=(q.x-x)**2+(q.z-z)**2;if(d<m){m=d;b=q}}return b}
function groundY(x,z){const q=courseNear(x,z);return q?q.y+TILE_T:Math.max(terrainY(x,z),SEA_Y)}
const worldY=(x,z)=>Math.max(terrainY(x,z),SEA_Y);

/* ---- 見た目のテクスチャ ---- */
function strataTex(){                                     // 島の側面：ボクセル風の土と岩の層
  const t=canvasTex(256,256,(c,w,h)=>{
    const dirt=[['#a5703f','#b57e49','#9a6838'],['#97633a','#a8703f','#8a5a34'],['#8c5c36','#9a6840','#a06c40']],rock=[['#8f8d8a','#a09d98','#7e7c78'],['#7d7b78','#8e8a85','#6f6d6a'],['#6c6a68','#7a7774','#5f5d5b']];
    const rows=[['#6cc94a','#78d556']];rows.push(['#5fae3f','#7a9a44','#6cbd49']);
    for(let r=2;r<10;r++)rows.push(dirt[r%3]);for(let r=10;r<16;r++)rows.push(rock[r%3]);
    const B=16;rows.forEach((pal,r)=>{for(let k=0;k<w/B;k++){c.fillStyle=pal[(k*7+r*3)%pal.length];c.fillRect(k*B,r*B,B,B);c.fillStyle='rgba(0,0,0,.12)';c.fillRect(k*B,r*B+B-2,B,2);c.fillRect(k*B+B-2,r*B,2,B);c.fillStyle='rgba(255,255,255,.07)';c.fillRect(k*B,r*B,B,2)}});
  });
  t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;return t;
}
let SEA_TEX=null,WATER_TEX=null,FALL_TEX=null,SEA_M=null,SHORE_M=null,RIV_M=null,FALL_M=null;
function rippleTex(base,line){return canvasTex(256,256,(c,w,h)=>{c.fillStyle=base;c.fillRect(0,0,w,h);c.strokeStyle=line;c.lineWidth=2.4;c.lineCap='round';
  for(let i=0;i<46;i++){const x=Math.random()*w,y=Math.random()*h,l=10+Math.random()*18;[0,-w,w].forEach(o=>{c.globalAlpha=.55;c.beginPath();c.moveTo(x+o,y);c.quadraticCurveTo(x+o+l/2,y-3,x+o+l,y);c.stroke()})}})}

/* ---- 島をつくる（ものを置いたあとで呼ぶ） ---- */
function buildIsland(){
  const R=(a,b)=>a+Math.random()*(b-a);
  // 川の水面の高さ：池 → 滝 → 橋 → 海ぎわ
  const P=RIVER.pts;RIV_END=P.length-1;while(RIV_END>0&&P[RIV_END].z>coastZ(P[RIV_END].x)+1.5)RIV_END--;
  let iB=0,bm=1e9;P.forEach((q,i)=>{const d=q.distanceTo(POS[95]);if(d<bm){bm=d;iB=i}});
  let acc=0;FALL_I=1;for(let i=1;i<=RIV_END;i++){acc+=P[i].distanceTo(P[i-1]);if(acc>16){FALL_I=i;break}}
  const wyB=POS[95].y-SLAB_T-2.3,hn=P.map(q=>Hpre(q.x,q.z,1)-.45);
  RWY=[];hn.forEach((h,i)=>RWY.push(i?Math.min(RWY[i-1],h):h));
  for(let i=FALL_I+2;i<RWY.length;i++)RWY[i]=Math.min(RWY[i],RWY[FALL_I]-2.2);          // 滝：ここで一段おちる
  for(let i=iB;i<RWY.length;i++)RWY[i]=Math.min(RWY[i],wyB);
  for(let i=1;i<RWY.length;i++)RWY[i]=Math.min(RWY[i],RWY[i-1]);
  for(let i=0;i<RWY.length;i++)RWY[i]=Math.max(RWY[i],-1.2);
  RWY[FALL_I+1]=lerpN(RWY[FALL_I],RWY[FALL_I+2],.5);
  // 余白の木・岩（島のへりまで街の外側をうめる）
  const MT=(x,z,k,sc)=>tree(x,z,k,sc);
  for(let t=0,n=0;t<900&&n<70;t++){const x=R(-200,200),z=R(-125,60),sc=R(.9,1.4),r=2.9*sc+.35;if(islM(x,z)>r+4&&canPlace(x,z,r,{far:true,gap:1.5})){const k=['round','pine','sakura','round','pine'][n%5],e=reg('margin',x,z,r,{far:true});e.g=MT(x,z,k,sc);n++}}
  for(let t=0,n=0;t<500&&n<26;t++){const x=R(-200,200),z=R(-125,58),rs=R(1,1.9),r=1.45*rs+.3;if(islM(x,z)>r+3&&canPlace(x,z,r,{far:true,gap:1.5})){const e=reg('margin',x,z,r,{far:true});e.g=propRock(x,z,rs);n++}}
  // ならす土地：建物のまわり
  PLAT=[];placed.forEach(e=>{if(e.res||e.zone!=='land'||!e.g||e.r<1.4||['mountain','farMountain','hill','pond'].includes(e.kind))return;PLAT.push({x:e.x,z:e.z,r:Math.min(e.r,7)*.85,y:Hpre(e.x,e.z)})});
  // ---- 地形メッシュ ----
  const S=2.5,x0=-220,z0=-130,nx=Math.ceil(440/S)+1,nz=Math.ceil(232/S)+1,N=nx*nz;
  const pos=new Float32Array(N*3),col=new Float32Array(N*3),uv=new Float32Array(N*2),type=new Uint8Array(N),hg=new Float32Array(N);
  const grass=new THREE.Color(GROUND_BASE),tmp=new THREE.Color(),sand=new THREE.Color(SAND_COL),bank=new THREE.Color(RIVER_BANK);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const k=j*nx+i,x=x0+i*S,z=z0+j*S,m=islM(x,z);let px=x,pz=z,py,tp=0,u=0,v=0;
    if(m<=0){tp=2;const sn=islSnap(x,z);px=sn[0];pz=sn[1];const rim=Hfull(px,pz);py=ISL_BOT;u=sn[2]*150/32;v=1-Math.min(1.25,(rim-ISL_BOT)/22);hg[k]=SEA_Y-1}
    else if(m<=1.25){tp=1;const sn=islSnap(x,z);px=sn[0];pz=sn[1];py=Hfull(px,pz);u=sn[2]*150/32;v=1;hg[k]=py}
    else{py=Hfull(x,z);hg[k]=py}
    type[k]=tp;pos[k*3]=px;pos[k*3+1]=py;pos[k*3+2]=pz;uv[k*2]=u;uv[k*2+1]=v;
    // 色：芝＋章の色のにじみ＋砂浜・川岸
    const cp=courseNear(px,pz,26);let ch=0;if(cp)ch=cp.ch;else{let md=1e9;for(const q of CS){const d=(q.x-px)**2+(q.z-pz)**2;if(d<md){md=d;ch=q.ch}}}
    tmp.copy(grass).lerp(new THREE.Color(GROUND[ch]),.16);
    const nz_=Math.sin(px*.21)*Math.sin(pz*.17)*.5+Math.sin(px*.07+2)*Math.cos(pz*.09)*.5;tmp.multiplyScalar(1+nz_*.07+Math.max(0,py)*.012);
    const s=pz-coastZ(px);if(s>-1)tmp.lerp(sand,sm(-1,1.5,s));
    if(py<SEA_Y+.6)tmp.lerp(sand,.9);
    col[k*3]=tmp.r;col[k*3+1]=tmp.g;col[k*3+2]=tmp.b;
  }
  const idxT=[],idxW=[];
  for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){
    const a=j*nx+i,b=a+1,c=a+nx,d=c+1,ts=[type[a],type[b],type[c],type[d]];
    if(ts.every(t=>t===2))continue;
    const tgt=ts.some(t=>t===2)?idxW:idxT;tgt.push(a,c,b,b,c,d);
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  geo.setIndex(idxT.concat(idxW));geo.addGroup(0,idxT.length,0);geo.addGroup(idxT.length,idxW.length,1);geo.computeVertexNormals();
  {const nr=geo.attributes.normal;for(let k=0;k<N;k++){if(type[k]!==2)continue;const u=(pos[k*3]-ISL.cx)/ISL.rx,v=(pos[k*3+2]-ISL.cz)/ISL.rz,gx=Math.sign(u)*Math.pow(Math.abs(u),ISL.p-1)/ISL.rx,gz=Math.sign(v)*Math.pow(Math.abs(v),ISL.p-1)/ISL.rz,l=Math.hypot(gx,gz)||1;nr.setXYZ(k,gx/l,0,gz/l)}}
  // 急な斜面は岩の色に
  {const nr=geo.attributes.normal,rock=new THREE.Color(0x9a9a8e);for(let k=0;k<N;k++){if(type[k]===2)continue;const ny=nr.getY(k);if(ny<.82){const t=Math.min(1,(.82-ny)*3.2);tmp.setRGB(col[k*3],col[k*3+1],col[k*3+2]).lerp(rock,t);col[k*3]=tmp.r;col[k*3+1]=tmp.g;col[k*3+2]=tmp.b}}}
  const matTop=new THREE.MeshLambertMaterial({vertexColors:true}),matWall=new THREE.MeshLambertMaterial({map:strataTex(),side:THREE.DoubleSide});
  const land=mesh(geo,[matTop,matWall],0,0,0,worldG);land.userData.noLift=1;land.userData.terrain=1;
  TG={x0,z0,s:S,nx,nz,h:hg};
  // ---- 海（島のまわり）：明るい水色。ゆっくり波うつ ----
  SEA_TEX=rippleTex('#5fcdf2','rgba(255,255,255,.55)');SEA_TEX.wrapS=SEA_TEX.wrapT=THREE.RepeatWrapping;SEA_TEX.repeat.set(70,70);
  SEA_M=new THREE.MeshPhongMaterial({map:SEA_TEX,color:0xffffff,shininess:70,specular:0xcfeeff,transparent:true,opacity:.86});
  const sea=mesh(new THREE.PlaneGeometry(6000,6000),SEA_M,0,SEA_Y,0,worldG);sea.rotation.x=-Math.PI/2;sea.userData.flat=1;sea.userData.noLift=1;sea.userData.sea=1;
  {const ring=[];for(let i=0;i<=160;i++){const th=i/160*Math.PI*2,n=islN(Math.cos(th),Math.sin(th)),rho=islF(th)/n;ring.push([ISL.cx+Math.cos(th)*rho*ISL.rx,ISL.cz+Math.sin(th)*rho*ISL.rz,th])}
    const p=[],ix=[];ring.forEach((q,i)=>{const o=islSnap(q[0],q[1]),k=1.1;p.push(q[0],0,q[1],ISL.cx+(q[0]-ISL.cx)*k,0,ISL.cz+(q[1]-ISL.cz)*k);if(i<160){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
    SHORE_M=new THREE.MeshBasicMaterial({color:0xc8f4ff,transparent:true,opacity:.5,depthWrite:false});
    const sh=mesh(g,SHORE_M,0,SEA_Y+.05,0,worldG);sh.userData.flat=1;sh.userData.noLift=1;sh.renderOrder=1}
  // ---- 川・池・滝・橋 ----
  WATER_TEX=rippleTex('#6fd0f4','rgba(255,255,255,.7)');WATER_TEX.wrapS=WATER_TEX.wrapT=THREE.RepeatWrapping;
  RIV_M=new THREE.MeshPhongMaterial({map:WATER_TEX,shininess:80,specular:0xffffff,side:THREE.DoubleSide});
  {const pp=[],uu=[],ix=[];let L=0;for(let i=0;i<=RIV_END;i++){const q=P[i],q2=P[Math.min(RIV_END,i+1)],q1=P[Math.max(0,i-1)],tx=q2.x-q1.x,tz=q2.z-q1.z,l=Math.hypot(tx,tz)||1,nx_=-tz/l*RIVER.w/2,nz_=tx/l*RIVER.w/2;
      if(i)L+=q.distanceTo(P[i-1]);const y=RWY[i]+.02;pp.push(q.x+nx_,y,q.z+nz_,q.x-nx_,y,q.z-nz_);uu.push(0,L/6,1,L/6);if(i<RIV_END){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uu,2));g.setIndex(ix);g.computeVertexNormals();
    const rv=mesh(g,RIV_M,0,0,0,worldG);rv.userData.flat=1;rv.userData.noLift=1;
    const sp=RIVER.src,pw=mesh(new THREE.CircleGeometry(4.5,28),RIV_M,sp.x,RWY[0]+.03,sp.z,worldG);pw.rotation.x=-Math.PI/2;pw.userData.flat=1;pw.userData.noLift=1;
    for(let i=0;i<9;i++){const a=i/9*6.28+.4,rk=propRock(sp.x+Math.cos(a)*5,sp.z+Math.sin(a)*5,.8+Math.random()*.5);rk.rotation.y=a;rk.userData.noLift=1;rk.position.y=Hfull(rk.position.x,rk.position.z)}
    // 滝
    const f=P[FALL_I],f2=P[Math.min(RIV_END,FALL_I+2)],dx=f2.x-f.x,dz=f2.z-f.z,dl=Math.hypot(dx,dz)||1,yTop=RWY[FALL_I],yBot=RWY[Math.min(RIV_END,FALL_I+2)];
    FALL_TEX=canvasTex(64,128,(c,w,h)=>{c.fillStyle='#bfeaff';c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<14;i++)c.fillRect(Math.random()*w,0,2+Math.random()*3,h*(.5+Math.random()*.5))});
    FALL_TEX.wrapS=FALL_TEX.wrapT=THREE.RepeatWrapping;
    FALL_M=new THREE.MeshBasicMaterial({map:FALL_TEX,transparent:true,opacity:.88,side:THREE.DoubleSide});
    const fg=new THREE.PlaneGeometry(RIVER.w*.92,yTop-yBot+.5),fm=mesh(fg,FALL_M,(f.x+f2.x)/2,(yTop+yBot)/2+.1,(f.z+f2.z)/2,worldG);fm.rotation.y=Math.atan2(dx,dz)+Math.PI/2*0;fm.userData.noLift=1;fm.userData.flat=1;fm.lookAt(fm.position.x+dx,fm.position.y,fm.position.z+dz);
    for(let i=0;i<4;i++){const rk=propRock(f.x+dz/dl*(RIVER.w/2+.9)*(i%2?1:-1)+dx/dl*i*.8,f.z-dx/dl*(RIVER.w/2+.9)*(i%2?1:-1),1+Math.random()*.7);rk.userData.noLift=1;rk.position.y=Hfull(rk.position.x,rk.position.z)-.3}
  }
  {const p=POS[95],h=HEAD[95],g=new THREE.Group(),L=Math.max(RIVER.half*2,14);g.position.copy(p);g.rotation.y=Math.atan2(-h.z,h.x);g.userData.lifted=1;       // 橋：クリーム色の石のアーチ橋（コースと一体）
    const cream=mat(0xf6e6c2,18),dk=mat(0xe6d2a6,14),bedY=RWY[iB]-.9-p.y;
    mesh(new THREE.BoxGeometry(L,1.1,3.7),cream,0,-1.1,0,g);
    [-1,1].forEach(sd=>{mesh(new THREE.BoxGeometry(L,.5,.35),dk,0,.55+.0,sd*1.75,g);for(let x=-L/2+.5;x<=L/2-.4;x+=2){mesh(new THREE.BoxGeometry(.4,.6,.4),cream,x,.55,sd*1.75,g)}});
    [-1,1].forEach(sd=>{const a=mesh(new THREE.TorusGeometry(3.4,.34,8,24,Math.PI),cream,0,RWY[iB]-p.y-.2,sd*1.8,g);a.scale.set(1,.7,1)});
    [-1,1].forEach(sd=>mesh(new THREE.CylinderGeometry(.75,.9,-bedY-.7,10),dk,sd*(RIVER.w/2+1),(bedY-.7)/2-.35,0,g));
    worldG.add(g)}
  // ---- コースの土台（白〜クリーム色の厚み）：一本の連続した道 ----
  CURVES.forEach(arr=>{
    const n=arr.length,pp=[],cc=[],ix=[],W=3.5,T=1.05,cTop=[1,.96,.84],cSide=[.95,.87,.7];
    arr.forEach((q,i)=>{const a=arr[Math.max(0,i-1)],b=arr[Math.min(n-1,i+1)],tx=b.x-a.x,tz=b.z-a.z,l=Math.hypot(tx,tz)||1,nx_=-tz/l*W/2,nz_=tx/l*W/2;
      pp.push(q.x+nx_,q.y,q.z+nz_, q.x-nx_,q.y,q.z-nz_, q.x+nx_,q.y-T,q.z+nz_, q.x-nx_,q.y-T,q.z-nz_);
      cc.push(...cTop,...cTop,...cSide,...cSide);
      if(i<n-1){const o=i*4,p=o+4;ix.push(o,p,o+1,o+1,p,p+1, o,o+2,p,p,o+2,p+2, o+1,p+1,o+3,o+3,p+1,p+3)}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cc,3));g.setIndex(ix);g.computeVertexNormals();
    const m=mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),0,0,0,worldG);m.userData.noLift=1;
  });
  liftWorld();
}
function liftWorld(){                                     // 置いたものを、地面の高さに合わせて持ち上げる
  worldG.children.forEach(o=>{
    if(o.userData.lifted||o.userData.noLift||o.userData.terrain)return;
    if(o.isMesh&&o.position.x===0&&o.position.z===0&&o.position.y===0)return;           // 座標を直接もつ形（そのまま）
    if(Math.abs(o.position.y)>20)return;
    const g=terrainY(o.position.x,o.position.z);o.position.y+=Math.max(g,SEA_Y);o.userData.lifted=1;
  });
}
function islandTick(t){                                   // 水面のやわらかな動き
  if(SEA_TEX){SEA_TEX.offset.x=t*.004;SEA_TEX.offset.y=t*.0026}
  if(SHORE_M)SHORE_M.opacity=.42+.12*Math.sin(t*1.3);
  if(WATER_TEX){WATER_TEX.offset.y=-t*.12}
  if(FALL_TEX){FALL_TEX.offset.y=-t*1.1}
}
