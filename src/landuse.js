/* ===== 土地利用（地面の素材）=====
   島を一様な芝生にせず、「舗装する所／芝生にする所」を1枚の絵（上から見た地図）に描いて、地形に貼る。
   透明＝芝生。色のある所＝石畳・タイル・レンガ・歩道・アスファルト・広場・校庭 など。
   建物の置き場所が決まったあとに描くので、道路や広場は建物をよけ、建物の玄関は道路に向く。 */
let LU=null;
const LU_PAL=[['cobble','#f4e8cc','#d6c39b'],['brick','#f5dfc9','#d9b896'],['tile','#f0ead8','#d0c5a8'],['tile','#e6e3da','#c4c0b4'],['brick','#f0d9b6','#d0b085'],['tile','#f4f1e6','#d6d0bb']];
const STREETS=[[8,16],[22,27],[28,50],[52,76]];            // 生活道路（アスファルト）を通すマスの範囲：通学路・病院前・商店街とオフィス街・住宅街
function luPattern(c,type,c1,c2){
  const p=document.createElement('canvas');p.width=p.height=48;const g=p.getContext('2d');g.fillStyle=c2;g.fillRect(0,0,48,48);g.fillStyle=c1;
  if(type==='cobble'){for(let y=0;y<4;y++)for(let x=0;x<4;x++){const ox=y%2?6:0;g.fillRect(x*12+ox+1,y*12+1,10,10);g.fillRect(x*12+ox-11,y*12+1,10,10)}}
  else if(type==='brick'){for(let y=0;y<4;y++)for(let x=0;x<3;x++){const ox=y%2?12:0;g.fillRect(x*24+ox+1,y*12+1,22,10);g.fillRect(x*24+ox-23,y*12+1,22,10)}}
  else{for(let y=0;y<3;y++)for(let x=0;x<3;x++)g.fillRect(x*16+1,y*16+1,14,14)}
  return c.createPattern(p,'repeat');
}
function paintLandUse(){
  if(!CS.length)return;
  const xs=CS.map(q=>q.x),zs=CS.map(q=>q.z),M=34,x0=Math.min(...xs)-M,x1=Math.max(...xs)+M,z0=Math.min(...zs)-M,z1=Math.max(...zs)+M;
  const S=Math.min(9,3072/(x1-x0),3072/(z1-z0)),W=Math.ceil((x1-x0)*S),H=Math.ceil((z1-z0)*S);
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
  const X=x=>(x-x0)*S,Z=z=>(z-z0)*S,pats=LU_PAL.map(p=>luPattern(c,...p));
  const circ=(x,z,r)=>{c.beginPath();c.arc(X(x),Z(z),r*S,0,6.2832);c.fill()};
  const poly=(pts,w,col)=>{c.strokeStyle=col;c.lineWidth=w*S;c.lineJoin=c.lineCap='round';c.beginPath();pts.forEach((p,i)=>i?c.lineTo(X(p.x),Z(p.z)):c.moveTo(X(p.x),Z(p.z)));c.stroke()};
  const obst=placed.filter(e=>e.r>=.9&&!e.deco);
  // 1) 街区の舗装：コースにそった帯。章ごとに石畳・レンガ・タイルを切りかえる
  CS.forEach((q,i)=>{c.fillStyle=pats[Math.min(5,q.ch)];circ(q.x,q.z,[8,8.5,10,11,9,9][Math.min(5,q.ch)]*(1+.16*Math.sin(i*.31)))});
  // 2) 芝生にする所：住宅の庭・公園・山・池・川岸・島のふち
  c.globalCompositeOperation='destination-out';c.fillStyle='#000';
  placed.forEach(e=>{
    if(e.kind==='house'||e.kind==='mansion')circ(e.x,e.z,e.r+1.4);
    else if(e.kind==='park')circ(e.x,e.z,e.r+3.2);
    else if(e.kind==='mountain'||e.kind==='pond')circ(e.x,e.z,e.r+1.5);
  });
  RIVER.pts.forEach((p,i)=>{if(i%2===0&&i<=RIV_END)circ(p.x,p.z,RIVER.w/2+3.6)});
  for(let z=z0;z<z1;z+=2)for(let x=x0;x<x1;x+=2)if(islM(x,z)<4.8)circ(x,z,2.4);
  c.globalCompositeOperation='source-over';
  // 3) コースのまわりの歩道（コースが主役：クリーム色の細い縁どり）
  CURVES.forEach(arr=>{poly(arr,7.4,'#dccdab');poly(arr,6.6,'#f4ead0')});
  // 4) 生活道路：コースの両がわに、柔らかいグレーのアスファルト＋縁石＋歩道
  const L=curveMain.getLength(),streets=[];
  STREETS.forEach(([a,b])=>{
    const N=Math.max(4,Math.round((b-a)/149*L/1.2)),sides=[[],[]];
    for(let i=0;i<=N;i++){const u=(a-1+(b-a)*i/N)/149,p=curveMain.getPointAt(u),t=curveMain.getTangentAt(u);t.y=0;t.normalize();
      [-1,1].forEach((sd,k)=>sides[k].push({x:p.x-t.z*sd*4.2,z:p.z+t.x*sd*4.2,tx:t.x,tz:t.z,nx:-t.z*sd,nz:t.x*sd}))}
    sides.forEach(s=>{poly(s,13.6-8.4+5.6,'#f4ead0');streets.push(s)});
    sides.forEach(s=>poly(s,3.4,'#f7f0dc'));sides.forEach(s=>poly(s,2.8,'#aaa8a2'));
  });
  // 5) 横断歩道：建物の玄関まえのアスファルトに
  const zeb=(p)=>{c.save();c.translate(X(p.x),Z(p.z));c.rotate(Math.atan2(p.tz,p.tx));c.fillStyle='#fbf8f0';for(let k=-1;k<=1;k++)c.fillRect((k*1.05-.3)*S,-1.4*S,.6*S,2.8*S);c.restore()};
  const zs_=[];
  placed.forEach(e=>{if(!['house','building','bank','cafe','hospital','school','police'].includes(e.kind))return;let best=null,bd=11;
    streets.forEach(s=>s.forEach(p=>{const d=Math.hypot(p.x-e.x,p.z-e.z);if(d<bd){bd=d;best=p}}));
    if(best&&zs_.every(q=>Math.hypot(q.x-best.x,q.z-best.z)>7)){zs_.push(best);zeb(best)}});
  // 6) 建物の敷地（広場・駐車場・校庭）
  placed.forEach(e=>{
    if(['bank','building','cafe','hospital','mansion','wedding','leisure','police'].includes(e.kind)){c.fillStyle='#dccdab';circ(e.x,e.z,e.r+1.7);c.fillStyle=pats[e.kind==='building'||e.kind==='bank'?3:e.kind==='cafe'?0:2];circ(e.x,e.z,e.r+1.3)}
    if(e.kind==='school'){const q=nearestTile(e.x,e.z),dx=e.x-q.x,dz=e.z-q.z,l=Math.hypot(dx,dz)||1;c.fillStyle='#e6d09a';circ(e.x+dx/l*5,e.z+dz/l*5,e.r+3.2)}     // 校庭（砂）
  });
  // 7) 中央のルーレット広場（円形の石畳）と、そこからのびる歩道
  {const R=10.5;c.fillStyle='#dccdab';circ(0,0,R+.55);c.fillStyle=pats[0];circ(0,0,R);c.fillStyle='#f6bdc8';circ(0,0,R-1.4);c.fillStyle=pats[2];circ(0,0,R-2.1);
    for(let k=0;k<10;k++){const an=k/10*6.2832+.31,pts=[];let ok=true;
      for(let d=R-.5;d<46;d+=1){const x=Math.cos(an)*d,z=Math.sin(an)*d;if(islM(x,z)<5||obst.some(e=>Math.hypot(e.x-x,e.z-z)<e.r+1.2)||CS.some(q=>Math.hypot(q.x-x,q.z-z)<4.4)||riverDist(x,z)<RIVER.w/2+2){break}pts.push({x,z})}
      if(pts.length>6){poly(pts,2.8,'#dccdab');poly(pts,2.2,'#f1e6ca')}}}
  // 絵を地形に貼れるように、アルファだけ保存（芝生かどうかを調べるため）
  const a=new Uint8Array(W*H),im=c.getImageData(0,0,W,H).data;for(let i=0;i<a.length;i++)a[i]=im[i*4+3];
  const tex=new THREE.CanvasTexture(cv);tex.encoding=THREE.sRGBEncoding;tex.premultiplyAlpha=true;tex.generateMipmaps=false;tex.minFilter=THREE.LinearFilter;tex.magFilter=THREE.LinearFilter;
  LU={x0,z0,S,W,H,a,tex};
}
function isGrass(x,z,r=1.6){                                // その場所が芝生か（まわりも含めて）
  if(!LU)return true;
  for(const [dx,dz] of [[0,0],[r,0],[-r,0],[0,r],[0,-r]]){const px=Math.round((x+dx-LU.x0)*LU.S),py=Math.round((z+dz-LU.z0)*LU.S);if(px<0||py<0||px>=LU.W||py>=LU.H)continue;if(LU.a[py*LU.W+px]>24)return false}
  return true;
}
