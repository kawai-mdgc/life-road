/* ===== 島：外周のある地形・断面・海・川/滝/橋・コースの土台 =====
   ゲームの進行データ（POS/HEAD/マスのID・接続）はそのまま。ここは見た目の高さ(y)と地形だけを作る。 */
let BRIDGE_N=98;const SEA_Y=-5,SLAB_T=(typeof DM!=='undefined'&&DM)?LAT.T:.6,TILE_T=.3;
/* ---- 島の形：コースからの距離でつくる（コースに沿ったコンパクトな島） ---- */
let IFLD=null;
const ISL_OUT=DM?DESIGN.island:[[-90,52],[-62,60],[-30,56],[0,54],[30,55],[58,58],[82,46],[90,15],[89,-6],[92,-26],[93,-54],[56,-77],[22,-80],[-10,-79],[-44,-75],[-76,-65],[-91,-38],[-92,-10],[-92,12],[-92,34]];   // 島の外周（設計図）
function islMargin(x,z){return 0}
let ISL_POLY=null;
function islPoly(){if(ISL_POLY)return ISL_POLY;const P=ISL_OUT,N=P.length,o=[];
  for(let i=0;i<N;i++){const p0=P[(i-1+N)%N],p1=P[i],p2=P[(i+1)%N],p3=P[(i+2)%N];for(let k=0;k<10;k++){const u=k/10,u2=u*u,u3=u2*u,f=(a,b,c,d)=>.5*(2*b+(-a+c)*u+(2*a-5*b+4*c-d)*u2+(-a+3*b-3*c+d)*u3);o.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])])}}
  return ISL_POLY=o}
function islandField(){                                    // 外周ポリゴンまでの符号つき距離（外がプラス、内がマイナス）
  const poly=islPoly(),n=poly.length,s=2.5,x0=-190,z0=-150,nx=Math.ceil(380/s),nz=Math.ceil(250/s),d=new Float32Array(nx*nz);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i*s,z=z0+j*s;let m=1e18,c=false;
    for(let k=0,l=n-1;k<n;l=k++){const a=poly[l],b=poly[k],ex=b[0]-a[0],ez=b[1]-a[1];let t=((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez);t=Math.max(0,Math.min(1,t));const dx=x-a[0]-ex*t,dz=z-a[1]-ez*t,q=dx*dx+dz*dz;if(q<m)m=q;
      if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}
    d[j*nx+i]=c?-Math.sqrt(m):Math.sqrt(m)}
  IFLD={x0,z0,s,nx,nz,d};
}
function islD(x,z){const F=IFLD,fx=(x-F.x0)/F.s,fz=(z-F.z0)/F.s,i=Math.floor(fx),j=Math.floor(fz);if(i<0||j<0||i>=F.nx-1||j>=F.nz-1)return 99;
  const a=fx-i,b=fz-j,H=F.d,n=F.nx;return(H[j*n+i]*(1-a)+H[j*n+i+1]*a)*(1-b)+(H[(j+1)*n+i]*(1-a)+H[(j+1)*n+i+1]*a)*b}
function islM(x,z){return islMargin(x,z)-islD(x,z)}        // 島の内側がプラス（おおよその距離）
function islSnap(x,z){                                      // 外周線の上へ寄せる
  for(let it=0;it<4;it++){const m=islM(x,z),e=.8,gx=(islD(x+e,z)-islD(x-e,z)),gz=(islD(x,z+e)-islD(x,z-e)),l=Math.hypot(gx,gz)||1;x+=gx/l*m;z+=gz/l*m}
  return[x,z]}
const ISL_C={x:0,z:-6};
function islContour(N){                                     // 島の中心から放射状に外周を探す
  const pts=[];for(let i=0;i<N;i++){const th=i/N*Math.PI*2,c=Math.cos(th),s=Math.sin(th);let r=190;while(r>0&&islM(ISL_C.x+c*r,ISL_C.z+s*r)<=0)r-=1;let lo=r,hi=r+1;for(let k=0;k<8;k++){const mid=(lo+hi)/2;if(islM(ISL_C.x+c*mid,ISL_C.z+s*mid)>0)lo=mid;else hi=mid}pts.push([ISL_C.x+c*lo,ISL_C.z+s*lo])}
  for(let pass=0;pass<2;pass++){const q=pts.map((p,i)=>{const a=pts[(i+N-1)%N],b=pts[(i+1)%N];return[(a[0]+p[0]*2+b[0])/4,(a[1]+p[1]*2+b[1])/4]});q.forEach((v,i)=>pts[i]=v)}
  return pts}

// 帯（縦の断面を輪郭にそってつないだもの）を、1つのメッシュにする。cols=[{p:[x,z],n:[nx,nz]}]、bands=[{pts:c=>[[はみだし,高さ]..上から下],col:i=>色,sh:[行ごとの明るさ]}]
function bandMesh(cols,bands,floor){
  const P=[],Cc=[],IX=[],nc=cols.length,Cl=new THREE.Color();let base=0;
  bands.forEach(b=>{const rows=b.pts(cols[0]).length;
    cols.forEach((c,i)=>{const q=b.pts(c,i);Cl.set(b.col(i)).convertSRGBToLinear();q.forEach(([f,y],j)=>{const k=b.sh?b.sh[j]:1;P.push(c.p[0]+c.n[0]*f,Math.max(y,floor),c.p[1]+c.n[1]*f);Cc.push(Cl.r*k,Cl.g*k,Cl.b*k)})});
    for(let i=0;i<nc;i++){const i2=(i+1)%nc;for(let j=0;j<rows-1;j++){const a=base+i*rows+j,bq=base+i2*rows+j;IX.push(a,bq,bq+1,a,bq+1,a+1)}}
    base+=nc*rows});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));g.setIndex(IX);g.computeVertexNormals();g.userData.lin=1;
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));m.userData.noLift=1;m.frustumCulled=false;worldG.add(m);return m;
}
const LIP_PTS=(t,f0=.2)=>{const o=[[f0-1.2,t+.12]];for(let a=90;a>=-90;a-=30){const r=a*Math.PI/180;o.push([f0+.5*Math.cos(r),t-.36+.48*Math.sin(r)])}return o};   // 芝のふち：ぷっくり丸く張り出す
const LIP_SH=[1,1,1,1,.93,.82,.66,.55];                                  // ふちの下ほど暗く（かぶさって見える）
const SEAM=i=>i%2===0;                                                    // 偶数の列がブロックの継ぎ目
function chamferGeo(c){                                     // 角を面取りしたブロック（軽い：1個108ポリゴン）
  const g=new THREE.BoxGeometry(1,1,1,3,3,3),p=g.attributes.position,t=[-.5,-.5+c,.5-c,.5];
  for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)],q=v.map(a=>{const k=Math.round((a+.5)*3);return t[Math.max(0,Math.min(3,k))]}),ex=q.map(a=>Math.abs(a)>.499);
    if(ex.filter(Boolean).length>=2)for(let j=0;j<3;j++)if(ex[j])q[j]=Math.sign(q[j])*(.5-c);p.setXYZ(i,q[0],q[1],q[2])}
  g.computeVertexNormals();return g}
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const lerpN=(a,b,k)=>a+(b-a)*k;

/* ---- コースの高さ（マス番号ごとに決める。ゆるやかな上り下り） ---- */
/* 地形の高さの設計：南の低地(1) → 中段(3) → 北の高台(6) → 城の丘(9)。北東（遊園地・川）は中段のまま */
function keyH(n){                                          // コースの高さ：その場所の設計高さにそって、ゆるやかに
  const i=Math.max(1,Math.min(150,n)),a=Math.floor(i),b=Math.min(150,a+1),k=i-a,pa=POS[a],pb=POS[b];
  return lerpN(designH(pa.x,pa.z),designH(pb.x,pb.z),k);
}
const BR_ENDS={U:[20,21],W:[20,21],S:[80,81],R:[80,81],D:[86,90],C:[86,90],G:[120,124]},BR_CH={U:0,W:0,S:2,R:2,D:3,C:3,G:4};
let CS=[],CURVES=[];                                      // コース上の点：{x,z,y(土台の上面),ch}
function islandInit(){                                    // 道ができた直後：マスの高さを決める（POSのyだけ）
  for(const k in POS)POS[k].y=designH(POS[k].x,POS[k].z)+SLAB_T;
  CS=[];CURVES=[];
  const addC=(curve,N,hAt,chAt)=>{const arr=[];for(let i=0;i<=N;i++){const t=i/N,p=curve.getPointAt(t),q={x:p.x,z:p.z,y:hAt(t)+SLAB_T,ch:chAt(t)};arr.push(q);CS.push(q)}CURVES.push(arr)};
  addC(curveMain,320,t=>keyH(1+149*t),t=>chapterOf(String(Math.round(1+149*t))));
  for(const pre in BR_ENDS){const [a,b]=BR_ENDS[pre];addC(branchCurves[pre],44,t=>lerpN(keyH(a),keyH(b),t),()=>BR_CH[pre])}
  islandField();
}

/* ---- 地形の高さ ---- */
function hBase(x,z){return designH(x,z)}
const MOUTH_FOAM=[];let MOUTH=null,RWY=[],RIV_END=0,FALL_I=0,PLAT=[];                    // 川の水面の高さ、川の終わり、滝の位置、ならした土地
const PONDS=[];                                            // 池：{x,z,r,wy}  くぼませて水をはる
function riverCarve(x,z,h){
  let md=1e9,mi=0;const P=RIVER.pts;
  for(let i=0;i<=RIV_END;i++){const d=(P[i].x-x)**2+(P[i].z-z)**2;if(d<md){md=d;mi=i}}
  const d=Math.sqrt(md),hw=RIVER.w/2+.5;
  if(d<hw+7){const bed=RWY[mi]-1.4;h=lerpN(h,Math.max(h,RWY[mi]+.7),1-sm(hw+2.2,hw+7,d));h=lerpN(h,bed,1-sm(hw-.1,hw+.9,d))}      // 地面をほって、川をながす：岸はほぼ垂直、水面より高い岸
  const sp=RIVER.src,ds=Math.hypot(x-sp.x,z-sp.z);
  if(ds<10){h=lerpN(h,Math.max(h,RWY[0]+.55),(1-sm(5.2,9,ds))*sm(hw-.8,hw+1.4,d));h=lerpN(h,RWY[0]-1.5,1-sm(3.7,4.7,ds))}      // はじまりの池：まわりをすこし高くして、ふちから急にくぼませる
  for(const p of PONDS){const dp=Math.hypot(x-p.x,z-p.z);if(dp<p.r+4.6){h=lerpN(h,p.wy+2.0,1-sm(p.r+.3,p.r+4.6,dp));h=lerpN(h,p.wy-1.3,1-sm(p.r-.3,p.r+.15,dp))}}      // まわりを平らな陸にして、池のふちだけ急にくぼませる
  return h;
}
function Hpre(x,z,nr){
  let h=designH(x,z);
  if(!nr)h=riverCarve(x,z,h);
  const s=z-coastZ(x),bt=sm(-3,1,s),yb=-.3*Math.max(s,0)-.55*Math.max(s-3,0);
  h=lerpN(h,yb,bt);
  return Math.max(h,SEA_Y-6);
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
  const P=RIVER.pts;RIV_END=P.length-1;while(RIV_END>0&&islM(P[RIV_END].x,P[RIV_END].z)<1.2)RIV_END--;
  let iB=0,bm=1e9;P.forEach((q,i)=>{const d=q.distanceTo(POS[BRIDGE_N]);if(d<bm){bm=d;iB=i}});
  let acc=0;FALL_I=1;for(let i=1;i<=RIV_END;i++){acc+=P[i].distanceTo(P[i-1]);if(acc>16){FALL_I=i;break}}
  const wyB=POS[BRIDGE_N].y-SLAB_T-3.4,hn=P.map(q=>Hpre(q.x,q.z,1)-.45);
  RWY=[];hn.forEach((h,i)=>RWY.push(i?Math.min(RWY[i-1],h):h));
  for(let i=FALL_I+2;i<RWY.length;i++)RWY[i]=Math.min(RWY[i],RWY[FALL_I]-2.2);          // 滝：ここで一段おちる
  for(let i=iB;i<RWY.length;i++)RWY[i]=Math.min(RWY[i],wyB);
  for(let i=1;i<RWY.length;i++)RWY[i]=Math.min(RWY[i],RWY[i-1]);
  for(let i=0;i<RWY.length;i++)RWY[i]=Math.max(RWY[i],-1.2);
  RWY[FALL_I+1]=lerpN(RWY[FALL_I],RWY[FALL_I+2],.5);
  // ならす土地：建物のまわり
  PLAT=[];if(0)placed.forEach(e=>{if(e.res||e.zone!=='land'||!e.g||e.r<1.4||['mountain','farMountain','hill','pond'].includes(e.kind))return;PLAT.push({x:e.x,z:e.z,r:Math.min(e.r,7)*.85,y:Hpre(e.x,e.z)})});
  // ---- 地形メッシュ（上面だけ。側面は下のブロックでつくる） ----
  const S=1.25;let bx0=1e9,bx1=-1e9,bz0=1e9,bz1=-1e9;
  for(let z=IFLD.z0;z<IFLD.z0+IFLD.nz*IFLD.s;z+=5)for(let x=IFLD.x0;x<IFLD.x0+IFLD.nx*IFLD.s;x+=5)if(islM(x,z)>-4){bx0=Math.min(bx0,x);bx1=Math.max(bx1,x);bz0=Math.min(bz0,z);bz1=Math.max(bz1,z)}
  const x0=Math.floor((bx0-8)/S)*S,z0=Math.floor((bz0-8)/S)*S,nx=Math.ceil((bx1-x0+8)/S)+1,nz=Math.ceil((bz1-z0+8)/S)+1,N=nx*nz;
  const nrw=new Float32Array(N),pos=new Float32Array(N*3),col=new Float32Array(N*3),type=new Uint8Array(N),hg=new Float32Array(N);
  const YG=new THREE.Color(0xa9de3c),DG=new THREE.Color(0x3fb83c),grass=new THREE.Color(GROUND_BASE),tmp=new THREE.Color(),sand=new THREE.Color(SAND_COL),rockC=new THREE.Color(0xb7ad98),MUD=new THREE.Color(0xa87a48);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const k=j*nx+i,x=x0+i*S,z=z0+j*S,m=islM(x,z);let px=x,pz=z,py,tp=0;
    if(m<=0){tp=2;[px,pz]=islSnap(x,z)}else if(m<=1.2){tp=1;[px,pz]=islSnap(x,z)}
    py=Hfull(px,pz);hg[k]=py;type[k]=tp;pos[k*3]=px;pos[k*3+1]=py;pos[k*3+2]=pz;
    let ch=0,md=1e9;for(const q of CS){const d=(q.x-px)**2+(q.z-pz)**2;if(d<md){md=d;ch=q.ch}}
    tmp.copy(grass).lerp(new THREE.Color(GROUND[ch]),.05);      // 草の色は一様（むらや起伏のノイズなし）

    const sc=pz-coastZ(px);if(sc>-1)tmp.lerp(sand,sm(-1,1.5,sc));
    if(py<SEA_Y+.8)tmp.lerp(sand,.9);
    if(m>1.2){const sp=RIVER.src,ds=Math.hypot(px-sp.x,pz-sp.z),dr=riverDist(px,pz);                   // 草→茶色の土→水：川と、川のはじまりの池のまわり
      const kk=Math.max(1-sm(RIVER.w/2+.6,RIVER.w/2+2.0,dr),1-sm(4.8,6.8,ds));if(kk>0){tmp.lerp(MUD,kk*.95);nrw[k]=kk}}
    col[k*3]=tmp.r;col[k*3+1]=tmp.g;col[k*3+2]=tmp.b;
  }
  const idx=[];for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+1,c=a+nx,d=c+1;if(type[a]===2&&type[b]===2&&type[c]===2&&type[d]===2)continue;idx.push(a,c,b,b,c,d)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setIndex(idx);geo.computeVertexNormals();
  {const nr=geo.attributes.normal,rock=new THREE.Color(0xa59f8e),wallC=new THREE.Color(0x96673a);for(let k=0;k<N;k++){const ny=nr.getY(k);if(ny<.8){const t=Math.min(1,(.8-ny)*3);tmp.setRGB(col[k*3],col[k*3+1],col[k*3+2]).lerp(rock.clone().lerp(wallC,nrw[k]),t);col[k*3]=tmp.r;col[k*3+1]=tmp.g;col[k*3+2]=tmp.b}}}
  const lmat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  if(LU){const uv=new Float32Array(N*2);for(let k=0;k<N;k++){uv[k*2]=(pos[k*3]-LU.x0)*LU.S/LU.W;uv[k*2+1]=1-(pos[k*3+2]-LU.z0)*LU.S/LU.H}geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));lmat.map=LU.tex;
    lmat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','').replace('#include <color_fragment>','vec4 lu=texture2D(map,vUv);lu=mapTexelToLinear(lu);diffuseColor.rgb*=vColor*(1.0-lu.a)+lu.rgb;{float cd=distance(vUv,vec2('+((0-LU.x0)*LU.S/LU.W).toFixed(4)+','+(1-(-8-LU.z0)*LU.S/LU.H).toFixed(4)+'));float k=1.0-smoothstep(0.0,'+(34*LU.S/LU.W).toFixed(4)+',cd);float gr=dot(diffuseColor.rgb,vec3(0.3,0.59,0.11));diffuseColor.rgb=mix(vec3(gr),diffuseColor.rgb,1.0+0.45*k)*(1.0+0.05*k);}diffuseColor.rgb*=0.955+0.09*(0.5+0.25*sin(vUv.x*38.0+sin(vUv.y*23.0)*1.7)+0.25*sin(vUv.y*31.0-vUv.x*17.0));')}}      // 土地利用の絵：色のある所は舗装、透明な所は芝生（頂点の色）
  const land=mesh(geo,lmat,0,0,0,worldG);land.userData.noLift=1;land.userData.terrain=1;
  TG={x0,z0,s:S,nx,nz,h:hg};buildWalls();
  // ---- 島の側面：面取りブロックを積んだ、土台（芝は上面と薄い縁だけ） ----
  const cont=islContour(360),cols=[];{let acc=0,last=cont[0];cols.push({p:cont[0]});for(let i=1;i<=cont.length;i++){const q=cont[i%cont.length];acc+=Math.hypot(q[0]-last[0],q[1]-last[1]);last=q;if(acc>=1.1){cols.push({p:q});acc=0}}}
  cols.forEach((c,i)=>{const a=cols[(i+cols.length-1)%cols.length].p,b=cols[(i+1)%cols.length].p;let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;let nx_=tz,nz_=-tx;if(nx_*(c.p[0]-ISL_C.x)+nz_*(c.p[1]-ISL_C.z)<0){nx_=-nx_;nz_=-nz_}c.t=[tx,tz];c.n=[nx_,nz_];c.rim=Hfull(c.p[0],c.p[1])});
  {const P=RIVER.pts,e=P[RIV_END],q=P[Math.max(0,RIV_END-3)],dl=Math.hypot(e.x-q.x,e.z-q.z)||1,dx=(e.x-q.x)/dl,dz=(e.z-q.z)/dl;      // 川の河口：海ぞいの崖を、川はばぶん切りさげて滝にする
    let k=0;while(k<10&&islM(e.x+dx*k,e.z+dz*k)>.05)k+=.25;MOUTH={x:e.x+dx*k,z:e.z+dz*k,dx,dz,y:RWY[RIV_END]};
    cols.forEach(c=>{const d=Math.hypot(c.p[0]-MOUTH.x,c.p[1]-MOUTH.z),hw=RIVER.w/2+.2;if(d<hw+2.4){const t=1-sm(hw,hw+2.4,d);c.rim=c.rim+(SEA_Y-.4-c.rim)*t}})}
  {const LH=1.45,pal=[[0xf0d9ab,0xf4dfb4,0xecd09a],[0xe3c08a,0xe8c894,0xdcb67c],[0xcf9f68,0xd8a974,0xc79560],[0xb98551,0xc4905a,0xae7b49],[0xa5784a,0xb0834f,0x9a6e42]],rockP=[0xc2b8a8,0xb3a999,0xa89e90];
    // 側面は、輪郭にそって一枚につながった壁。芝のふちはぷっくり張り出し、土はオレンジ茶の1色＋ブロックの縦の継ぎ目
    const FLOOR=SEA_Y-1.7,bands=[{pts:c=>LIP_PTS(c.rim),col:()=>0x6fdc34,sh:LIP_SH}];
    let K=0;cols.forEach(c=>{if(c.rim<SEA_Y+.3)return;K=Math.max(K,Math.ceil((c.rim-.75-FLOOR)/LH))});
    const dirt=[0xd9965a,0xcd8a4f,0xc07e46,0xb4733f,0xa86a3a];
    for(let k=0;k<K;k++){
      bands.push({pts:(c,i)=>{const t=c.rim-.75-k*LH,f=.12-k*.3-(SEAM(i)?.16:0);return[[f-.2,t],[f-.04,t-.12],[f+.04,t-LH/2],[f-.04,t-LH+.12],[f-.2,t-LH]]},
        col:i=>dirt[Math.min(4,k)],sh:k===0?[.62,.9,1,1,.96]:[.9,1,1,1,.96]})}
    bandMesh(cols,bands,FLOOR);
  }
  // ---- 海（島のまわり）：明るい水色。ゆっくり波うつ ----
  SEA_TEX=rippleTex('#38bdf6','rgba(255,255,255,.6)');SEA_TEX.wrapS=SEA_TEX.wrapT=THREE.RepeatWrapping;SEA_TEX.repeat.set(70,70);
  SEA_M=new THREE.MeshPhongMaterial({map:SEA_TEX,color:0xffffff,shininess:70,specular:0xcfeeff,transparent:true,opacity:.95});
  waterShade(SEA_M,'sea');
  const sea=mesh(new THREE.PlaneGeometry(6000,6000),SEA_M,0,SEA_Y,0,worldG);sea.rotation.x=-Math.PI/2;sea.userData.flat=1;sea.userData.noLift=1;sea.userData.sea=1;
  {const p=[],ix=[],n=cols.length;cols.forEach((c,i)=>{p.push(c.p[0]+c.n[0]*.2,0,c.p[1]+c.n[1]*.2,c.p[0]+c.n[0]*5.5,0,c.p[1]+c.n[1]*5.5);if(i<n){const a=i*2,b=((i+1)%n)*2;ix.push(a,a+1,b,a+1,b+1,b)}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
    SHORE_M=new THREE.MeshBasicMaterial({color:0xc8f4ff,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide});
    const sh=mesh(g,SHORE_M,0,SEA_Y+.05,0,worldG);sh.userData.flat=1;sh.userData.noLift=1;sh.renderOrder=1}
  // ---- 川・池・滝・橋 ----
  WATER_TEX=rippleTex('#2fb4f2','rgba(255,255,255,.7)');WATER_TEX.wrapS=WATER_TEX.wrapT=THREE.RepeatWrapping;
  RIV_M=new THREE.MeshPhongMaterial({map:WATER_TEX,shininess:80,specular:0xffffff,side:THREE.DoubleSide});
  waterShade(RIV_M,'river');
  {const pp=[],uu=[],ix=[];let L=0;for(let i=0;i<=RIV_END;i++){const q=P[i],q2=P[Math.min(RIV_END,i+1)],q1=P[Math.max(0,i-1)],tx=q2.x-q1.x,tz=q2.z-q1.z,l=Math.hypot(tx,tz)||1,nx_=-tz/l*RIVER.w/2,nz_=tx/l*RIVER.w/2;
      if(i)L+=q.distanceTo(P[i-1]);const y=RWY[i]+.02;pp.push(q.x+nx_,y,q.z+nz_,q.x-nx_,y,q.z-nz_);uu.push(0,L/6,1,L/6);if(i<RIV_END){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uu,2));g.setIndex(ix);g.computeVertexNormals();
    const rv=mesh(g,RIV_M,0,0,0,worldG);rv.userData.flat=1;rv.userData.noLift=1;
    const sp=RIVER.src,pw=mesh(new THREE.CircleGeometry(4.5,28),RIV_M,sp.x,RWY[0]+.03,sp.z,worldG);pw.rotation.x=-Math.PI/2;pw.userData.flat=1;pw.userData.noLift=1;
    PONDS.forEach(q=>{{const top=q.wy+2.0,N=30,pc=[];for(let i=0;i<N;i++){const an=i/N*6.2832,R=q.r+.5+.35*Math.sin(an*3+q.x);pc.push({p:[q.x+Math.cos(an)*R,q.z+Math.sin(an)*R],n:[-Math.cos(an),-Math.sin(an)],rim:top})}
      const wb=[{pts:c=>LIP_PTS(c.rim,-.05),col:()=>0x6fdc34,sh:LIP_SH},
        {pts:(c,i)=>{const t=c.rim-.75,f=-.05-(SEAM(i)?.14:0);return[[f-.15,t],[f,t-.12],[f+.05,t-.4],[f,t-.65],[f-.1,t-.75]]},col:()=>0xc98a4f,sh:[.6,.9,1,1,.9]},
        {pts:c=>{const t=c.rim-1.5,b=q.wy-.25;return[[-.12,t],[.14,t-.12],[.26,(t+b)/2],[.14,b+.12],[0,b]]},col:()=>0xf4efe0,sh:[1,1,1,1,.9]}];
      bandMesh(pc,wb,-9)}
      const w=mesh(new THREE.CircleGeometry(q.r+.4,32),RIV_M,q.x,q.wy+.03,q.z,worldG);w.rotation.x=-Math.PI/2;w.userData.flat=1;w.userData.noLift=1;
      for(let i=0;i<6;i++){const a=i/6*6.28+q.x,rk=propRock(q.x+Math.cos(a)*(q.r+1.3),q.z+Math.sin(a)*(q.r+1.3),.5+Math.random()*.4);rk.rotation.y=a;rk.userData.noLift=1;rk.position.y=Hfull(rk.position.x,rk.position.z)}});
    for(let i=0;i<9;i++){const a=i/9*6.28+.4,rk=propRock(sp.x+Math.cos(a)*5,sp.z+Math.sin(a)*5,.8+Math.random()*.5);rk.rotation.y=a;rk.userData.noLift=1;rk.position.y=Hfull(rk.position.x,rk.position.z)}
    // 滝
    const f=P[FALL_I],f2=P[Math.min(RIV_END,FALL_I+2)],dx=f2.x-f.x,dz=f2.z-f.z,dl=Math.hypot(dx,dz)||1,yTop=RWY[FALL_I],yBot=RWY[Math.min(RIV_END,FALL_I+2)];
    FALL_TEX=canvasTex(64,128,(c,w,h)=>{c.fillStyle='#bfeaff';c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<14;i++)c.fillRect(Math.random()*w,0,2+Math.random()*3,h*(.5+Math.random()*.5))});
    FALL_TEX.wrapS=FALL_TEX.wrapT=THREE.RepeatWrapping;
    FALL_M=new THREE.MeshBasicMaterial({map:FALL_TEX,transparent:true,opacity:.88,side:THREE.DoubleSide});
    const fg=new THREE.PlaneGeometry(RIVER.w*.92,yTop-yBot+.5),fm=mesh(fg,FALL_M,(f.x+f2.x)/2,(yTop+yBot)/2+.1,(f.z+f2.z)/2,worldG);fm.rotation.y=Math.atan2(dx,dz)+Math.PI/2*0;fm.userData.noLift=1;fm.userData.flat=1;fm.lookAt(fm.position.x+dx,fm.position.y,fm.position.z+dz);
    for(let i=0;i<4;i++){const rk=propRock(f.x+dz/dl*(RIVER.w/2+.9)*(i%2?1:-1)+dx/dl*i*.8,f.z-dx/dl*(RIVER.w/2+.9)*(i%2?1:-1),1+Math.random()*.7);rk.userData.noLift=1;rk.position.y=Hfull(rk.position.x,rk.position.z)-.3}
  }
  if(MOUTH){const M=MOUTH,e=RIVER.pts[RIV_END],H=M.y-SEA_Y+.3,ang=Math.atan2(M.dx,M.dz),w=RIVER.w*.94;                // 河口の滝：崖から海へ
    const ex=new THREE.Mesh(new THREE.PlaneGeometry(w,Math.hypot(M.x-e.x,M.z-e.z)+.2),RIV_M);ex.rotation.x=-Math.PI/2;ex.rotation.z=-ang;ex.position.set((M.x+e.x)/2,M.y+.02,(M.z+e.z)/2);ex.userData.flat=1;ex.userData.noLift=1;worldG.add(ex);
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(w,H),FALL_M);sh.position.set(M.x,SEA_Y+H/2-.3,M.z);sh.rotation.y=ang;sh.userData.flat=1;sh.userData.noLift=1;worldG.add(sh);
    const fm=new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.9});
    for(let i=0;i<9;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.5+((i*7)%4)*.12,8,6),fm),o=(i-4)*w/9;f.position.set(M.x+M.dz*o+M.dx*.5,SEA_Y+.1,M.z-M.dx*o+M.dz*.5);f.userData.noLift=1;f.userData.flat=1;worldG.add(f);MOUTH_FOAM.push(f)}}
  {const p=POS[BRIDGE_N],h=HEAD[BRIDGE_N],g=new THREE.Group(),L=Math.max(RIVER.half*2,14);g.position.copy(p);g.rotation.y=Math.atan2(-h.z,h.x);g.userData.lifted=1;       // 橋：クリーム色の石のアーチ橋（コースと一体）
    const cream=mat(0xf6e6c2,18),dk=mat(0xe6d2a6,14),bedY=RWY[iB]-.9-p.y;
    mesh(new THREE.BoxGeometry(L,1.1,3.7),cream,0,-1.1,0,g);
    [-1,1].forEach(sd=>{mesh(new THREE.BoxGeometry(L,.5,.35),dk,0,.55+.0,sd*1.75,g);for(let x=-L/2+.5;x<=L/2-.4;x+=2){mesh(new THREE.BoxGeometry(.4,.6,.4),cream,x,.55,sd*1.75,g)}});
    [-1,1].forEach(sd=>{const a=mesh(new THREE.TorusGeometry(3.4,.34,8,24,Math.PI),cream,0,RWY[iB]-p.y-.2,sd*1.8,g);a.scale.set(1,.7,1)});
    [-1,1].forEach(sd=>mesh(new THREE.CylinderGeometry(.75,.9,-bedY-.7,10),dk,sd*(RIVER.w/2+1),(bedY-.7)/2-.35,0,g));
    worldG.add(g)}
  buildFish();
  buildCourseCells();                                       // マス自体がコースになる（土台の帯はつくらない）
  liftWorld();
}

/* ---- 段のさかいの擁壁と階段 ---- */
let WALLSEGS=[],WALLPAIRS={};
function buildWalls(){
  const T=TG,S=T.s,n=T.nx,runs=[];
  const vx=i=>T.x0+i*S,vz=j=>T.z0+j*S,hv=(i,j)=>designH(vx(i),vz(j)),land=(i,j)=>islM(vx(i),vz(j))>2.5;
  const segs=[];                                              // 段差のある辺：{x,z,ax(法線の向き),lo,hi,dir(低→高の向き)}
  for(let j=0;j<T.nz-1;j++)for(let i=0;i<n-1;i++){
    if(!land(i,j))continue;const h=hv(i,j);
    if(land(i+1,j)){const h2=hv(i+1,j);if(Math.abs(h2-h)>.45)segs.push({x:(vx(i)+vx(i+1))/2,z:vz(j),ax:'x',lo:Math.min(h,h2),hi:Math.max(h,h2),dx:h2>h?1:-1,dz:0})}
    if(land(i,j+1)){const h2=hv(i,j+1);if(Math.abs(h2-h)>.45)segs.push({x:vx(i),z:(vz(j)+vz(j+1))/2,ax:'z',lo:Math.min(h,h2),hi:Math.max(h,h2),dx:0,dz:h2>h?1:-1})}
  }
  // 階段：長い擁壁には、まんなかに1か所つける
  const used=new Set();
  const key=q=>q.ax+Math.round(q.x*4)+'_'+Math.round(q.z*4);const idx=new Map();segs.forEach(q=>idx.set(key(q),q));
  segs.forEach(q=>{
    if(used.has(q))return;const run=[q];used.add(q);
    const step=q.ax==='x'?[0,S]:[S,0];let c=q;
    for(const sg of [1,-1]){c=q;for(;;){const nk=q.ax+Math.round((c.x+step[0]*sg)*4)+'_'+Math.round((c.z+step[1]*sg)*4),nq=idx.get(nk);if(!nq||used.has(nq)||Math.abs(nq.hi-q.hi)>.01||Math.abs(nq.lo-q.lo)>.01)break;used.add(nq);run[sg>0?'push':'unshift'](nq);c=nq}}
    runs.push(run);
  });
  const stairs=STAIR_LINKS;
  const paved=q=>{const a=districtAt(q.x-q.dx*1.5,q.z-q.dz*1.5),b=districtAt(q.x+q.dx*1.5,q.z+q.dz*1.5);return a!==b&&a.built&&b.built};   // 擁壁は、用途のちがう街区どうし（どちらも built）の境目の段差にだけ。芝生・空き地との段差は、ゆるい斜面のまま   // 舗装（道・敷地）に面した段差だけ擁壁にする。芝生だけの段差は自然ななだらかな土手
  const list0=segs.filter(q=>paved(q)),list=list0.filter(q=>list0.some(o=>o!==q&&Math.hypot(o.x-q.x,o.z-q.z)<S*1.6)||stairs.some(L=>Math.hypot(L.x-q.x,L.z-q.z)<L.w+4)),N=list.length;       // ぽつんと1枚だけの壁は作らない
  WALLSEGS=list;WALLPAIRS=(()=>{const m={};list.forEach(q=>{const k=districtAt(q.x-q.dx*1.5,q.z-q.dz*1.5).id+'|'+districtAt(q.x+q.dx*1.5,q.z+q.dz*1.5).id;m[k]=(m[k]||0)+1});return m})();
  const stone=new THREE.MeshLambertMaterial({color:0xffffff}),cop=new THREE.MeshLambertMaterial({color:0xffffff});
  const bx=new THREE.BoxGeometry(1,1,1);
  const W=new THREE.InstancedMesh(bx,stone,N),C=new THREE.InstancedMesh(bx,cop,N),m4=new THREE.Matrix4(),col=new THREE.Color();
  list.forEach((q,k)=>{
    const top=q.hi+.04,bot=q.lo-.7,hgt=top-bot,sx=q.ax==='x'?S:S+.02,sz=q.ax==='x'?S+.02:S;
    m4.makeScale(sx,hgt,sz);m4.setPosition(q.x,bot+hgt/2,q.z);W.setMatrixAt(k,m4);
    col.setHex([0xbfae8c,0xb5a380,0xc7b793,0xaa9874][(Math.round(q.x*.8)+Math.round(q.z*1.3)+4000)%4]);col.multiplyScalar(.9+.1*((k*7)%5)/4);W.setColorAt(k,col);
    m4.makeScale(sx+.3,.2,sz+.3);m4.setPosition(q.x,top+.1,q.z);C.setMatrixAt(k,m4);col.setHex(0xe6dabd);C.setColorAt(k,col);
  });
  [W,C].forEach(o=>{o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;o.userData.noLift=1;o.userData.flat=1;worldG.add(o)});
  // 階段（低い側から高い側へ）
  const stepM=new THREE.MeshLambertMaterial({color:0xe8dcc0}),sideM=new THREE.MeshLambertMaterial({color:0xcbbd9c});
  stairs.forEach(st=>{
    const nn=st.n,rise=(st.hi-st.lo)/nn,run=.5,g=new THREE.Group(),ang=Math.atan2(st.dx,st.dz);g.position.set(st.x,0,st.z);g.rotation.y=ang;g.userData.noLift=1;
    for(let k=0;k<nn;k++){const h=(k+1)*rise;                          // 局所座標：+z が高い側。1段ごとの踏面
      const b=new THREE.Mesh(bx,stepM);b.scale.set(st.w-.02,h+.6,run+.01);b.position.set(0,st.lo+h/2-.3,k*run+run/2);g.add(b)}
    const top=new THREE.Mesh(bx,sideM);top.scale.set(st.w-.02,.1,.4);top.position.set(0,st.hi-.05,nn*run+.2);g.add(top);
    worldG.add(g);STAIRS.push(st)});
}
const STAIRS=[];
function liftWorld(){                                     // 置いたものを、地面の高さに合わせて持ち上げる
  worldG.children.forEach(o=>{
    if(o.userData.lifted||o.userData.noLift||o.userData.terrain)return;
    if(o.isMesh&&o.position.x===0&&o.position.z===0&&o.position.y===0)return;           // 座標を直接もつ形（そのまま）
    if(Math.abs(o.position.y)>20)return;
    const g=terrainY(o.position.x,o.position.z);o.position.y+=Math.max(g,SEA_Y);o.userData.lifted=1;
  });
}
/* ---- 水の陰影と光：深いところは濃く、ふちは明るく。ゆれる波の濃淡と、太陽のきらきら ---- */
const WUT={value:0};
function waterShade(m,kind){
  m.onBeforeCompile=sh=>{sh.uniforms.uWT=WUT;
    sh.vertexShader='varying vec3 vWP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWP=(modelMatrix*vec4(transformed,1.0)).xyz;');
    const depth=kind==='river'?'float e=abs(vUv.x*2.0-1.0);gl_FragColor.rgb*=mix(0.93,1.05,smoothstep(0.1,1.0,e));'
      :'gl_FragColor.rgb*=mix(1.0,0.93,smoothstep(70.0,300.0,length(vWP.xz)));';
    const wave=kind==='river'?'float w=sin(vWP.x*0.9+uWT*1.1)*sin(vWP.z*0.8-uWT*0.9);gl_FragColor.rgb*=0.975+0.04*w;'
      :'float w=sin(vWP.x*0.07+uWT*0.4)*sin(vWP.z*0.06-uWT*0.3);gl_FragColor.rgb*=0.975+0.04*w;';
    sh.fragmentShader='uniform float uWT;varying vec3 vWP;\n'+sh.fragmentShader.replace('#include <dithering_fragment>',
      depth+wave+'float gl=sin(vWP.x*3.4+uWT*1.9)*sin(vWP.z*3.0-uWT*1.4)*sin((vWP.x+vWP.z)*1.2+uWT*0.8);gl=smoothstep(0.86,0.98,gl);gl_FragColor.rgb+=vec3(1.0,0.97,0.84)*gl*0.4;\n#include <dithering_fragment>')};
}
/* ---- 魚：川と海のうかぶ小さな魚（背中が水面から見える） ---- */
const FISH=[];
function fishMesh(col,s){                                  // 魚は影だけ：水面にうかぶ、うすい黒い魚のかたち
  const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:0x14506e,transparent:true,opacity:.32,depthWrite:false});
  const b=new THREE.Mesh(new THREE.CircleGeometry(.3,12),m);b.rotation.x=-Math.PI/2;b.scale.set(1.8,.8,1);g.add(b);
  const tg=new THREE.Group();tg.position.x=-.5;const t=new THREE.Mesh(new THREE.CircleGeometry(.2,3),m);t.rotation.x=-Math.PI/2;t.rotation.z=Math.PI;t.scale.set(1.3,.9,1);tg.add(t);g.add(tg);g.userData.tail=tg;
  g.scale.setScalar(s*1.2);g.traverse(o=>{o.userData.noLift=1;o.renderOrder=2});worldG.add(g);return g;
}
function buildFish(){
  const cols=[0xff8a30,0xfff0d8,0xffc43a,0xff6f6f];
  for(let i=0;i<16;i++){const g=fishMesh(cols[i%4],.85+(i%3)*.15);FISH.push({g,kind:'r',u:(i*.37)%1,sp:.012+(i%5)*.003,off:((i%5)-2)*.55,ph:i})}
  const cont=islContour(120);let cx=0,cz=0;cont.forEach(p=>{cx+=p[0];cz+=p[1]});cx/=cont.length;cz/=cont.length;
  let n=0;for(let k=0;k<cont.length&&n<12;k+=7){const p=cont[k],dx=p[0]-cx,dz=p[1]-cz,l=Math.hypot(dx,dz)||1;
    for(const d of [8,11]){const x=p[0]+dx/l*d,z=p[1]+dz/l*d;if(islM(x,z)<-5){const g=fishMesh(cols[n%4],1.1);FISH.push({g,kind:'s',x,z,r:1.4+(n%3)*.5,a:n*1.3,sp:.5+(n%4)*.12,ph:n});n++;break}}}
}
function fishTick(t,dt){
  const P=RIVER.pts;if(!P.length)return;
  FISH.forEach(f=>{
    if(f.kind==='r'){f.u+=f.sp*dt;const fl=f.u%2,uu=fl<1?fl:2-fl,fi=uu*(RIV_END-2),i=Math.floor(fi),k=fi-i,a=P[i],b=P[i+1],tx=b.x-a.x,tz=b.z-a.z,l=Math.hypot(tx,tz)||1;
      const x=a.x+tx*k-tz/l*f.off,z=a.z+tz*k+tx/l*f.off,y=(RWY[i]+(RWY[i+1]-RWY[i])*k)+.04;
      f.g.position.set(x,y,z);f.g.rotation.y=Math.atan2(-tz,tx)+(fl<1?0:Math.PI);}
    else{f.a+=f.sp*dt;const x=f.x+Math.cos(f.a)*f.r,z=f.z+Math.sin(f.a)*f.r;f.g.position.set(x,SEA_Y+.03,z);f.g.rotation.y=-f.a-Math.PI/2+Math.PI;}
    const tl=f.g.userData.tail;if(tl)tl.rotation.y=Math.sin(t*9+f.ph)*.5;
  });
}
function islandTick(t){WUT.value=t;MOUTH_FOAM.forEach((f,i)=>f.scale.setScalar(1+.15*Math.sin(t*3+i)));fishTick(t,Math.min(.1,Math.max(0,t-(islandTick._p||t))));islandTick._p=t;                                   // 水面のやわらかな動き
  if(SEA_TEX){SEA_TEX.offset.x=t*.004;SEA_TEX.offset.y=t*.0026}
  if(SHORE_M)SHORE_M.opacity=.42+.12*Math.sin(t*1.3);
  if(WATER_TEX){WATER_TEX.offset.y=-t*.12}
  if(FALL_TEX){FALL_TEX.offset.y=-t*1.1}
}
