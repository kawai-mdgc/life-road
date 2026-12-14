// 参考画像トレース版：画像px → ゲーム座標（X=(px-635)*s, Z=(py-400)*s）。マス数・番号・順番・分岐は既存ゲームのまま。
const fs=require('fs');const {fillet}=require('./course');const {MAINPX}=require('./trace');
const SP=3.1,GAPS={20:27.9,80:24.8};          // 分岐の両端(a,b)の距離＝短いほうの枝の長さ（枝のマスを直線上に並べる分）
const need=[];let tot=0;for(let i=1;i<150;i++){const g=GAPS[i]||SP;need.push(g);tot+=g}
// ---- 本線：fillet した折れ線をつくり、全長 tot に合わせて s を決める
const P0=fillet(MAINPX,36);const cum=[0];for(let i=1;i<P0.length;i++)cum.push(cum[i-1]+Math.hypot(P0[i][0]-P0[i-1][0],P0[i][1]-P0[i-1][1]));
const LEN=cum[cum.length-1],s=tot/LEN;const X=px=>(px-635)*s,Z=py=>(py-400)*s,tr=p=>[X(p[0]),Z(p[1])];
const PT=P0.map(tr),CUM=cum.map(v=>v*s);
function at(d){let k=1;while(k<CUM.length-1&&CUM[k]<d)k++;const u=(d-CUM[k-1])/Math.max(1e-9,CUM[k]-CUM[k-1]);return [PT[k-1][0]+(PT[k][0]-PT[k-1][0])*u,PT[k-1][1]+(PT[k][1]-PT[k-1][1])*u]}
const tiles={};const T=(id,p,ch,n,e)=>{tiles[id]=Object.assign({id,x:+p[0].toFixed(2),z:+p[1].toFixed(2),chain:ch,n},e||{})};
const arc={};let d=0;for(let i=1;i<=150;i++){arc[i]=d;T(String(i),at(d),'main',i);if(i<150)d+=need[i-1]}
// ---- 分岐
const ISLPX=[[12,300],[30,170],[100,70],[230,35],[420,18],[600,8],[800,22],[950,45],[1080,70],[1190,110],[1255,200],[1262,330],[1245,470],[1250,580],[1215,680],[1160,740],[1050,770],[900,785],[700,790],[500,792],[300,785],[150,765],[50,720],[15,640],[5,500],[5,380]];
const loops={};const defs=[['U',12,20,21,1,'sine'],['W',8,20,21,0,'line'],['S',10,80,81,1,'sine'],['R',10,80,81,-1,'sine'],['D',8,86,90,1,'bulb'],['C',8,86,90,-1,'bulb'],['G',8,120,124,1,'bulb']];
const plen=Q=>{let a=0;for(let i=1;i<Q.length;i++)a+=Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);return a};
function resamp(Q,n){const c=[0];for(let i=1;i<Q.length;i++)c.push(c[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));const L=c[c.length-1];const o=[];let k=1;for(let i=0;i<n;i++){const dd=L*i/(n-1);while(k<c.length-1&&c[k]<dd)k++;const u=(dd-c[k-1])/Math.max(1e-9,c[k]-c[k-1]);o.push([Q[k-1][0]+(Q[k][0]-Q[k-1][0])*u,Q[k-1][1]+(Q[k][1]-Q[k-1][1])*u])}return o}
function bumpPath(a,b,side,B,kind){const ex=[b[0]-a[0],b[1]-a[1]],c=Math.hypot(...ex),u=[ex[0]/c,ex[1]/c],v=[-u[1]*side,u[0]*side];const Q=[];
  if(kind==='sine'){for(let k=0;k<=60;k++){const t=k/60;Q.push([a[0]+ex[0]*t+v[0]*B*Math.pow(Math.sin(Math.PI*t),.6),a[1]+ex[1]*t+v[1]*B*Math.pow(Math.sin(Math.PI*t),.6)])}return Q}
  const W=(x,y)=>[(a[0]+b[0])/2+u[0]*x+v[0]*y,(a[1]+b[1])/2+u[1]*x+v[1]*y];if(kind==='flare'){const e=2.4,h=3;return fillet([W(-c/2,-.001),W(-c/2,h),W(-c/2-e,h+e),W(-c/2-e,B),W(c/2+e,B),W(c/2+e,h+e),W(c/2,h),W(c/2,-.001)],3.4)}return fillet([W(-c/2,-.001),W(-c/2,B),W(c/2,B),W(c/2,-.001)],3.4)}
const mainSeg=(a,b)=>{const o=[];for(let k=0;k<=40;k++)o.push(at(arc[a]+(arc[b]-arc[a])*k/40));return o};
for(const [pre,cnt,a,b,side,kind] of defs){const pa=[tiles[a].x,tiles[a].z],pb=[tiles[b].x,tiles[b].z],target=(cnt+1)*SP;
  if(kind==='line'){const Q=mainSeg(a,b);const pts=resamp(Q,cnt+2);for(let k=1;k<=cnt;k++)T(pre+k,pts[k],pre,k,{from:String(a),to:String(b)});loops[pre]={a,b,side:0,cnt,depth:0,kind};continue}
  const ISLq=ISLPX.map(tr);const inP=(x,z)=>{let c=false;for(let i=0,j=ISLq.length-1;i<ISLq.length;j=i++){const [xi,zi]=ISLq[i],[xj,zj]=ISLq[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c};
  const dIsl=(x,z)=>{let m=1e9;for(let i=0;i<ISLq.length;i++){const a=ISLq[i],b=ISLq[(i+1)%ISLq.length];const dx=b[0]-a[0],dz=b[1]-a[1],tt=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));m=Math.min(m,Math.hypot(x-a[0]-tt*dx,z-a[1]-tt*dz))}return m};
  let best=null;for(const sd of [side,-side]){let lo=0,hi=60,Q;for(let it=0;it<40;it++){const Bm=(lo+hi)/2;Q=bumpPath(pa,pb,sd,Bm,kind);if(plen(Q)<target)lo=Bm;else hi=Bm}
   const Bm=(lo+hi)/2;Q=bumpPath(pa,pb,sd,Bm,kind);const pp=resamp(Q,cnt+2);let sc=0;for(let k=1;k<=cnt;k++){const [x,z]=pp[k];if(!inP(x,z)||dIsl(x,z)<6)sc+=10;for(const q of Object.values(tiles)){if(q.id===String(a)||q.id===String(b))continue;const dd=Math.hypot(q.x-x,q.z-z);if(dd<6)sc+=(6-dd)}}
   if(pre==='U'){const mz=Q[Math.floor(Q.length/2)][1];sc+=mz*0.01*-1*-1; sc=(sc>=10*3?sc:sc)+ (mz)*0.5}
   if(!best||sc<best.sc)best={sc,B:Bm,Q,sd}}
  const B=best.B,Q=best.Q;const side2=best.sd;const pts=resamp(Q,cnt+2);for(let k=1;k<=cnt;k++)T(pre+k,pts[k],pre,k,{from:String(a),to:String(b)});loops[pre]={a,b,side:side2,cnt,depth:+B.toFixed(1),kind}}
// ---- 島・川・橋・エリア
const ISL=ISLPX.map(tr);
const RIVERPX=[[885,150],[880,215],[868,262],[850,300],[842,345],[880,385],[925,440],[940,490],[920,540],[890,595],[870,650],[864,710],[872,792]];
const RIVER={w:8,pts:RIVERPX.map(tr)};
const AREAS=[
 {id:1,name:'幼少〜学生期',tiles:'1-20',poly:[[5,640],[5,380],[30,330],[330,360],[420,520],[420,780],[150,765],[50,720]]},
 {id:2,name:'大学期（Uルート）',tiles:'20-21 U/W',poly:[[30,330],[30,170],[100,70],[230,35],[420,60],[600,200],[600,300],[330,360]]},
 {id:3,name:'社会人前半',tiles:'21-80',poly:[[330,360],[600,300],[820,300],[860,500],[880,790],[500,792],[420,780],[420,520]]},
 {id:4,name:'後半戦',tiles:'81-135',poly:[[420,18],[800,22],[1080,70],[1190,110],[1255,200],[1262,330],[1245,470],[1000,470],[880,500],[820,300],[600,300],[600,200]]},
 {id:5,name:'老後・ゴール',tiles:'136-150',poly:[[880,500],[1245,470],[1250,580],[1215,680],[1160,740],[1050,770],[900,785],[880,790]]}].map(a=>({...a,poly:a.poly.map(tr)}));
const BRIDGES=[];
module.exports={tiles,loops,ISL,RIVER,AREAS,tr,s,arc,X,Z};
if(require.main===module){console.log('s',s.toFixed(4),'island',(1250*s).toFixed(0)+'x'+(770*s).toFixed(0),'tiles',Object.keys(tiles).length,JSON.stringify(loops));
 console.log([1,20,21,80,81,86,98,120,150].map(n=>n+':'+tiles[n].x.toFixed(0)+','+tiles[n].z.toFixed(0)).join(' '))}
