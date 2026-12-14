/* ===== 段々の土地（計画的な造成）=====
   地面の高さは「低地・中段・高台」の3段だけ。ランダムな起伏やノイズは使わない。
   同じ段の地面は完全に水平。段と段のさかいには石の擁壁（と階段）、コースが通る所だけ長い坂（RAMPS）にする。 */
const TIER={low:1.2,mid:3.0,high:5.0};
const TERR=[                       // [段, x0,z0,x1,z1]  後ろにあるものが優先。どこにも入らない所は中段
  ['low',-50,11.5,40,80],             // 商店街の谷（カフェ・コンビニ・店が本通りに並ぶ）
  ['low',-34,-20,28,.5],           // 中央広場の谷（ルーレット広場・銀行・警察・役所）
  ['high',-42,-70,95,-20],         // 北の高台（高級住宅・結婚式場・お城へのコース）
  ['high',-95,-70,-40,-10]];       // 城の丘
const RAMPS=[                      // コースが段を越える所：まわりごと長い坂にする
  {x0:-58,x1:-42,z0:11.5,z1:19,ax:'x'},
  {x0:30,x1:46,z0:11.5,z1:19,ax:'x'},
  {x0:57,x1:73,z0:-37,z1:-22,ax:'z'}];
/* 階段：高い側の土地を階段のかたちに「切りこむ」。切りこんだ床は低い側の高さ、奥までいくと高い側の高さにつながる。
   (x,z)=さかいの線の上の点、(dx,dz)=低い側→高い側の向き、w=幅。両はし（下と上）には歩道の舗装が続く。 */
const STAIR_LINKS=[
  {x:0,z:11.5,dx:0,dz:-1,w:3.4,why:'商店街の通り ↔ オフィス街の台地'},
  {x:0,z:.5,dx:0,dz:1,w:3.4,why:'中央広場 ↔ オフィス街の台地'},
  {x:-34,z:-8,dx:-1,dz:0,w:3.4,why:'中央広場 ↔ 公園'},
  {x:-50,z:35,dx:-1,dz:0,w:3.4,why:'海べの遊歩道 ↔ 学校'}];
function tierBase(x,z){let t='mid';for(const [k,a,b,c,d] of TERR)if(x>=a&&x<c&&z>=b&&z<d)t=k;return TIER[t]}
function designH(x,z){
  for(const L of STAIR_LINKS){const u=(x-L.x)*L.dx+(z-L.z)*L.dz;if(u>=0&&u<L.D){const v=(x-L.x)*(-L.dz)+(z-L.z)*L.dx;if(Math.abs(v)<L.w/2)return L.lo}}
  for(const r of RAMPS)if(x>=r.x0&&x<r.x1&&z>=r.z0&&z<r.z1){
    const cx=(r.x0+r.x1)/2,cz=(r.z0+r.z1)/2,X=r.ax==='x';
    const a=X?tierBase(r.x0-.6,cz):tierBase(cx,r.z0-.6),b=X?tierBase(r.x1+.6,cz):tierBase(cx,r.z1+.6);
    let t=X?(x-r.x0)/(r.x1-r.x0):(z-r.z0)/(r.z1-r.z0);t=t*t*(3-2*t);return a+(b-a)*t;
  }
  return tierBase(x,z);
}
function flatOk(x,z,r){                    // 敷地ぜんたいが同じ高さ（段のさかい・坂にかからない）か
  const h=designH(x,z),R=r+.6;
  for(let k=0;k<12;k++){const a=k/12*6.2832;if(Math.abs(designH(x+Math.cos(a)*R,z+Math.sin(a)*R)-h)>.02)return false}
  return true;
}

STAIR_LINKS.forEach(L=>{L.lo=tierBase(L.x-L.dx*.8,L.z-L.dz*.8);L.hi=tierBase(L.x+L.dx*.8,L.z+L.dz*.8);L.n=Math.ceil((L.hi-L.lo)/.3);L.D=L.n*.5});
