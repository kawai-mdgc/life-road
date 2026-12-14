/* ===== 土地利用（地面の素材）=====
   島を一様な芝生にせず、「舗装する所／芝生にする所」を1枚の絵（上から見た地図）に描いて、地形に貼る。
   透明＝芝生。色のある所＝石畳・タイル・レンガ・歩道・アスファルト・広場・校庭 など。
   建物の置き場所が決まったあとに描くので、道路や広場は建物をよけ、建物の玄関は道路に向く。 */
let LU=null;
const LU_PAL=[['cobble','#f4e8cc','#d6c39b'],['brick','#f5dfc9','#d9b896'],['tile','#f0ead8','#d0c5a8'],['tile','#e6e3da','#c4c0b4'],['brick','#f0d9b6','#d0b085'],['tile','#f4f1e6','#d6d0bb']];
function luPattern(c,type,c1,c2){
  const p=document.createElement('canvas');p.width=p.height=48;const g=p.getContext('2d');g.fillStyle=c2;g.fillRect(0,0,48,48);g.fillStyle=c1;
  if(type==='cobble'){for(let y=0;y<4;y++)for(let x=0;x<4;x++){const ox=y%2?6:0;g.fillRect(x*12+ox+1,y*12+1,10,10);g.fillRect(x*12+ox-11,y*12+1,10,10)}}
  else if(type==='brick'){for(let y=0;y<4;y++)for(let x=0;x<3;x++){const ox=y%2?12:0;g.fillRect(x*24+ox+1,y*12+1,22,10);g.fillRect(x*24+ox-23,y*12+1,22,10)}}
  else{for(let y=0;y<3;y++)for(let x=0;x<3;x++)g.fillRect(x*16+1,y*16+1,14,14)}
  return c.createPattern(p,'repeat');
}
function paintLandUse(){
  const x0=DM?-140:-98,x1=DM?140:98,z0=DM?-90:-88,z1=DM?80:66,S=Math.min(9,3072/(x1-x0),3072/(z1-z0)),W=Math.ceil((x1-x0)*S),H=Math.ceil((z1-z0)*S);
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
  const X=x=>(x-x0)*S,Z=z=>(z-z0)*S,pats=LU_PAL.map(p=>luPattern(c,...p));
  const circ=(x,z,r)=>{c.beginPath();c.arc(X(x),Z(z),r*S,0,6.2832);c.fill()};
  const rect=(a,b,x,z,rad)=>{const r=rad*S;c.beginPath();c.moveTo(X(a)+r,Z(b));c.arcTo(X(x),Z(b),X(x),Z(z),r);c.arcTo(X(x),Z(z),X(a),Z(z),r);c.arcTo(X(a),Z(z),X(a),Z(b),r);c.arcTo(X(a),Z(b),X(x),Z(b),r);c.closePath();c.fill()};
  // 1) 街区ぜんたいを、ひとつづきの舗装に（縁取りの歩道＋石畳／レンガ／タイル）
  (DM?[]:DISTRICTS).forEach(d=>d.paving.forEach(p=>{if(p[0]!=='pat')return;const [,pi,a,b,x,z]=p;if(d.id==='shop'){return}c.fillStyle='#dccdab';rect(a-.5,b-.5,x+.5,z+.5,2.2);c.fillStyle=pats[pi];rect(a,b,x,z,1.8)}));   // 街区表の舗装（石畳・タイル）
  // 3) 試作エリアの地面：敷地・歩道・道路をはっきり分ける（白い大きなタイル張りの広場はつくらない）
  const LOT='#cfc2a4',LOT2='#b9ac8e';
  const lot=(a,b,x,z)=>{c.fillStyle=LOT2;rect(a-.3,b-.3,x+.3,z+.3,.6);c.fillStyle=LOT;rect(a,b,x,z,.5)};
  (DM?[]:DISTRICTS).forEach(d=>d.paving.forEach(p=>{if(p[0]==='lot')lot(p[1],p[2],p[3],p[4]);else if(p[0]==='pat'&&d.id==='shop'){c.fillStyle=pats[p[1]];rect(p[2],p[3],p[4],p[5],.5)}}));   // 敷地・遊歩道は街区表から
  {const R=DM?11:12.2,cx=ROUL_POS.x,cz=ROUL_POS.z;c.fillStyle='#dccdab';circ(cx,cz,R+.5);c.fillStyle=pats[0];circ(cx,cz,R);c.fillStyle='#f0d9a0';circ(cx,cz,R-1.5);c.fillStyle=pats[2];circ(cx,cz,R-2.2)}   // 中央広場（円）
  [[BANK_POS,6.6],[POLICE_POS,5.9],[JAIL_POS,5.9]].forEach(([p,r])=>{c.fillStyle=LOT2;rect(p.x-r*.78-.3,p.z-r*.78-.3,p.x+r*.78+.3,p.z+r*.78+.3,.6);c.fillStyle=LOT;rect(p.x-r*.78,p.z-r*.78,p.x+r*.78,p.z+r*.78,.5)});
  placed.forEach(e=>{if(e.kind==='mansion'&&e.g){const q=e.r*.9;lot(e.x-q,e.z-q,e.x+q,e.z+q)}});          // 高台の豪邸の敷地（石の庭）
  if(DM){c.lineJoin='round';c.lineCap='round';                                   // 設計図の道路（やわらかいグレー）＋歩道（ベージュ）＋建物の敷地
    for(const r of DESIGN.roads){c.beginPath();r.pts.forEach((p,i)=>i?c.lineTo(X(p[0]),Z(p[1])):c.moveTo(X(p[0]),Z(p[1])));c.lineWidth=(r.w+2.2)*S;c.strokeStyle='#e9d9b4';c.stroke()}
    for(const r of DESIGN.roads){c.beginPath();r.pts.forEach((p,i)=>i?c.lineTo(X(p[0]),Z(p[1])):c.moveTo(X(p[0]),Z(p[1])));c.lineWidth=r.w*S;c.strokeStyle='#b8bbc3';c.stroke()}
    for(const o of DESIGN.facilities){if(['gate','ground','park','plaza','tower'].includes(o.kind))continue;const q=o.kind==='parking'?0:.7;lot(o.x-o.w/2-q,o.z-o.d/2-q,o.x+o.w/2+q,o.z+o.d/2+q)}
    for(const o of DESIGN.facilities){const x0_=o.x-o.w/2,x1_=o.x+o.w/2,z0_=o.z-o.d/2,z1_=o.z+o.d/2;
      if(o.kind==='ground'){c.fillStyle='#e7d3a4';rect(x0_,z0_,x1_,z1_,1);if(o.id!=='field'){c.fillStyle='#f0c9a0';rect(x0_+.8,z0_+.8,x1_-.8,z1_-.8,.8)}}
      else if(o.kind==='parking'){c.fillStyle='#b8bbc3';rect(x0_,z0_,x1_,z1_,.6);c.strokeStyle='#fff';c.lineWidth=.12*S;for(let k=1;k<5;k++){const px=x0_+k*o.w/5;c.beginPath();c.moveTo(X(px),Z(z0_+.6));c.lineTo(X(px),Z(z0_+o.d*.45));c.stroke()}}}
  }
  if(DM)for(const z of decorZones()){                       // 緑の空き地の使い道：噴水広場・花畑・池の庭・果樹園
    if(z.kind==='plaza'){c.fillStyle='#dccdab';circ(z.x,z.z,z.r+.5);c.fillStyle=pats[0];circ(z.x,z.z,z.r);c.fillStyle='#f0d9a0';circ(z.x,z.z,z.r*.42);c.fillStyle=pats[2];circ(z.x,z.z,z.r*.36)}
    else if(z.kind==='meadow'){c.fillStyle='#dccdab';circ(z.x,z.z,z.r+.35);c.fillStyle='#b9e590';circ(z.x,z.z,z.r);const n=Math.round(z.r*z.r*1.6),cols=['#ff8fb1','#ffd23c','#ffffff','#c79bff','#ff9f6b'];for(let i=0;i<n;i++){const a=i*2.39996,q=Math.sqrt(i/n)*(z.r-.5);c.fillStyle=cols[i%5];circ(z.x+Math.cos(a)*q,z.z+Math.sin(a)*q,.2)}}
    else if(z.kind==='pond'){c.fillStyle='#dccdab';circ(z.x,z.z,z.r+.4);c.fillStyle=pats[2];circ(z.x,z.z,z.r);c.fillStyle='#e6f0e0';circ(z.x,z.z,z.r*.66);c.fillStyle='#6fc6ec';circ(z.x,z.z,z.r*.62);c.fillStyle='#93d8f3';circ(z.x-z.r*.12,z.z-z.r*.1,z.r*.4);c.fillStyle='#b8e7f8';circ(z.x-z.r*.2,z.z-z.r*.18,z.r*.16)}
    else{c.fillStyle='#dccdab';circ(z.x,z.z,z.r+.35);c.fillStyle='#98d172';circ(z.x,z.z,z.r)}}
  // 道路（やわらかいグレー）と、その両がわの歩道（ベージュの石畳）：コースぜんぶに
  c.lineJoin='round';c.lineCap='round';
  const strokeAll=(w,st)=>{c.lineWidth=w*S;c.strokeStyle=st;CURVES.forEach(arr=>{c.beginPath();arr.forEach((q,i)=>i?c.lineTo(X(q.x),Z(q.z)):c.moveTo(X(q.x),Z(q.z)));c.stroke()})};
  // （マスの下には道路も歩道もつくらない：ブロックがそのままコースになる）
  STAIR_LINKS.forEach(L=>{c.save();c.translate(X(L.x),Z(L.z));c.rotate(Math.atan2(L.dz,L.dx));c.fillStyle='#bfae88';c.fillRect(-3.8*S,-(L.w/2+.4)*S,(3.8+L.D+4.2)*S,(L.w+.8)*S);c.fillStyle=pats[0];c.fillRect(-3.8*S,-L.w/2*S,(3.8+L.D+4.2)*S,L.w*S);c.restore()});   // 階段の上と下の歩道（行き先のない階段をつくらない）
  // 住宅の玄関から歩道へ、アプローチ（ベージュの小道）
  placed.forEach(e=>{if(e.kind!=='house'||DM)return;const q=nearestTile(e.x,e.z);if(!q)return;const a=Math.atan2(q.x-e.x,q.z-e.z),d=Math.hypot(q.x-e.x,q.z-e.z);
    c.strokeStyle='#e8dcc0';c.lineWidth=1.5*S;c.beginPath();c.moveTo(X(e.x+Math.sin(a)*2.2),Z(e.z+Math.cos(a)*2.2));c.lineTo(X(e.x+Math.sin(a)*(d-4.2)),Z(e.z+Math.cos(a)*(d-4.2)));c.stroke()});
  // 4) 水辺・島のふちは芝生・砂に戻す
  c.globalCompositeOperation='destination-out';c.fillStyle='#000';
  RIVER.pts.forEach((p,i)=>{if(i<=RIV_END)circ(p.x,p.z,RIVER.w/2+1.2)});
  PONDS.forEach(q=>circ(q.x,q.z,q.r+2.2));
  for(let z=z0;z<z1;z+=2)for(let x=x0;x<x1;x+=2)if(islM(x,z)<3.2)circ(x,z,2.2);
  c.globalCompositeOperation='source-over';
  // 島のふちに砂浜（海にむかって細くなる帯）：ふちから内側 1〜3 のあいだを砂色に
  for(let z=z0;z<z1;z+=.8)for(let x=x0;x<x1;x+=.8){const m=islM(x,z);if(m>.2&&m<2.6){c.fillStyle=m<1.2?'#efdfb4':'#e6d6a6';circ(x,z,.7)}}
  // 舗装のふちに縁石（明るい帯）と、芝側のうすい影の線
  {const img=c.getImageData(0,0,W,H),d=img.data,al=new Uint8Array(W*H);for(let i=0;i<al.length;i++)al[i]=d[i*4+3]>24?1:0;
   const rIn=Math.max(2,Math.round(.55*S)),rOut=Math.max(1,Math.round(.3*S)),dirs=[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]];
   const near=(x,y,r,v)=>{for(const [dx,dy] of dirs){const px=Math.round(x+dx*r),py=Math.round(y+dy*r);if(px<0||py<0||px>=W||py>=H)continue;if(al[py*W+px]===v)return true}return false};
   const out=c.createImageData(W,H),o=out.data;
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;
     if(al[i]){if(near(x,y,rIn,0)){const k=i*4;o[k]=250;o[k+1]=244;o[k+2]=228;o[k+3]=255}}                    // 縁石（内がわの明るい帯）
     else if(near(x,y,rOut,1)){const k=i*4;o[k]=120;o[k+1]=135;o[k+2]=80;o[k+3]=70}}                          // 芝がわのうすい影
   const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;tmp.getContext('2d').putImageData(out,0,0);c.drawImage(tmp,0,0)}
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
