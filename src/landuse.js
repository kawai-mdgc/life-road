/* ===== 土地利用（地面の素材）=====
   島を一様な芝生にせず、「舗装する所／芝生にする所」を1枚の絵（上から見た地図）に描いて、地形に貼る。
   透明＝芝生。色のある所＝石畳・タイル・レンガ・歩道・アスファルト・広場・校庭 など。
   建物の置き場所が決まったあとに描くので、道路や広場は建物をよけ、建物の玄関は道路に向く。 */
let LU=null;
const LU_PAL=[['cobble','#f4e8cc','#d6c39b'],['brick','#f5dfc9','#d9b896'],['tile','#f0ead8','#d0c5a8'],['tile','#e6e3da','#c4c0b4'],['brick','#f0d9b6','#d0b085'],['tile','#f4f1e6','#d6d0bb']];
/* 街区（舗装する所）：[名前, x0,z0,x1,z1, 柄, ふちの色]  それ以外はすべて芝生。建物ごとの円形舗装や、コースと並走する道路はつくらない */
const BLOCKS=[
  ['school',-70,19,-50,45,2],['station',-50,17.5,-38,29,0],['shops',-38,18,27,34,1],
  ['offices',-34,2,34,13,3],['civic',-31,-34,32,2,5],['alley',39,3,67,7.2,3],
  ['amuse',42,22,74,41,0],['spa',30,26,50,40,0],['castle',-64,-35,-46,-21,0]];
function luPattern(c,type,c1,c2){
  const p=document.createElement('canvas');p.width=p.height=48;const g=p.getContext('2d');g.fillStyle=c2;g.fillRect(0,0,48,48);g.fillStyle=c1;
  if(type==='cobble'){for(let y=0;y<4;y++)for(let x=0;x<4;x++){const ox=y%2?6:0;g.fillRect(x*12+ox+1,y*12+1,10,10);g.fillRect(x*12+ox-11,y*12+1,10,10)}}
  else if(type==='brick'){for(let y=0;y<4;y++)for(let x=0;x<3;x++){const ox=y%2?12:0;g.fillRect(x*24+ox+1,y*12+1,22,10);g.fillRect(x*24+ox-23,y*12+1,22,10)}}
  else{for(let y=0;y<3;y++)for(let x=0;x<3;x++)g.fillRect(x*16+1,y*16+1,14,14)}
  return c.createPattern(p,'repeat');
}
function paintLandUse(){
  const x0=-86,x1=86,z0=-64,z1=52,S=Math.min(9,3072/(x1-x0),3072/(z1-z0)),W=Math.ceil((x1-x0)*S),H=Math.ceil((z1-z0)*S);
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
  const X=x=>(x-x0)*S,Z=z=>(z-z0)*S,pats=LU_PAL.map(p=>luPattern(c,...p));
  const circ=(x,z,r)=>{c.beginPath();c.arc(X(x),Z(z),r*S,0,6.2832);c.fill()};
  const rect=(a,b,x,z,rad)=>{const r=rad*S;c.beginPath();c.moveTo(X(a)+r,Z(b));c.arcTo(X(x),Z(b),X(x),Z(z),r);c.arcTo(X(x),Z(z),X(a),Z(z),r);c.arcTo(X(a),Z(z),X(a),Z(b),r);c.arcTo(X(a),Z(b),X(x),Z(b),r);c.closePath();c.fill()};
  // 1) 街区ぜんたいを、ひとつづきの舗装に（縁取りの歩道＋石畳／レンガ／タイル）
  BLOCKS.forEach(([nm,a,b,x,z,p])=>{c.fillStyle='#dccdab';rect(a-.5,b-.5,x+.5,z+.5,2.2);c.fillStyle=pats[p];rect(a,b,x,z,1.8)});
  // 2) 学校の校庭（砂）
  c.fillStyle='#e6d09a';rect(-69,21,-55,31,1.5);
  // 3) 中央のルーレット広場（街区の中の円形の広場）
  {const R=12.2,cx=0,cz=-8;c.fillStyle='#dccdab';circ(cx,cz,R+.5);c.fillStyle=pats[0];circ(cx,cz,R);c.fillStyle='#f6bdc8';circ(cx,cz,R-1.5);c.fillStyle=pats[2];circ(cx,cz,R-2.2)}
  // 4) 水辺・島のふちは芝生・砂に戻す
  c.globalCompositeOperation='destination-out';c.fillStyle='#000';
  RIVER.pts.forEach((p,i)=>{if(i<=RIV_END)circ(p.x,p.z,RIVER.w/2+1.2)});
  PONDS.forEach(q=>circ(q.x,q.z,q.r+2.2));
  for(let z=z0;z<z1;z+=2)for(let x=x0;x<x1;x+=2)if(islM(x,z)<3.2)circ(x,z,2.2);
  c.globalCompositeOperation='source-over';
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
