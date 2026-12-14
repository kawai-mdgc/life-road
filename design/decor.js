/* 景観の飾り（木・花壇・ベンチ・街灯 など）を「ルール」から決める。ランダムなばらまきはしない。
   2D設計図（map.html）と 3D が、同じこのリストを読む。 */
module.exports=function(C){
const {tiles,ROADS,F,LOTS,houses,RIVER,ISL,BR,AREAS}=C;
const inPoly=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,zi]=P[i],[xj,zj]=P[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c};
const dSeg=(px,pz,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((px-a[0])*dx+(pz-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(px-a[0]-t*dx,pz-a[1]-t*dz)};
const dPoly=(x,z,P)=>{let m=1e9;for(let i=1;i<P.length;i++)m=Math.min(m,dSeg(x,z,P[i-1],P[i]));return m};
const ISLc=[...ISL,ISL[0]];
const tl=Object.values(tiles);
const items=[];
const RAD={tree:1.4,sakura:1.6,palm:1.2,bush:.9,bed:1.0,bench:.9,lamp:.35,fence:1.0,rock:.9,pot:.45,path:0,fountain:3.1};
const SC={fountain:.85,tree:.8,sakura:.8,palm:1,bush:.85,bed:.85,bench:1,lamp:1,fence:.9,rock:.85,pot:.5};
const nearTile=(x,z)=>{let b=null,m=1e9;for(const t of tl){const d=(t.x-x)**2+(t.z-z)**2;if(d<m){m=d;b=t}}return b};
const frontOf=o=>{const q=nearTile(o.x,o.z),dx=q.x-o.x,dz=q.z-o.z;const fx=Math.abs(dx)>Math.abs(dz)?Math.sign(dx):0,fz=fx?0:(Math.sign(dz)||1);return[fx,fz]};
// ---- 避ける物
const BLD=[...F.filter(o=>o.kind!=='gate'),...houses].map(o=>{const [fx,fz]=frontOf(o);const w=fx?o.d:o.w,d=fx?o.w:o.d;return{o,fx,fz,hw:w/2,hd:d/2,x:o.x,z:o.z,solid:!['ground','park','plaza'].includes(o.kind)}});
const LOTR=LOTS.map(o=>({x:o.x,z:o.z,hw:o.w/2,hd:o.d/2}));
const entr=BLD.filter(b=>!['ground','parking','park','plaza'].includes(b.o.kind)).map(b=>{ // 玄関の前（幅3.6×奥行4.4）は空けておく
  const cx=b.x+b.fx*(b.hw+2.2),cz=b.z+b.fz*(b.hd+2.2);return{x:cx,z:cz,hw:b.fx?2.2:1.8,hd:b.fx?1.8:2.2}});
const inR=(x,z,r,m=0)=>Math.abs(x-r.x)<r.hw+m&&Math.abs(z-r.z)<r.hd+m;
const roadD=(x,z)=>{let m=1e9;for(const r of ROADS)for(let q=1;q<r.pts.length;q++)m=Math.min(m,dSeg(x,z,r.pts[q-1],r.pts[q])-r.w/2-1.1);return m}; // 歩道のふちまで
const riverD=(x,z)=>dPoly(x,z,RIVER.pts)-RIVER.w/2;
const free=(x,z,k,rr,strict)=>{const r=rr??RAD[k];
  if(!inPoly(x,z,ISL)||dPoly(x,z,ISLc)<(k==='rock'?2.2:k==='bush'?2.6:r+2.4))return false;
  for(const t of tl)if(Math.hypot(t.x-x,t.z-z)<r+2.55)return false;                 // マス（半分1.55＋余白）
  if(roadD(x,z)<r-.05)return false;                                                 // 道路・歩道の上
  if(riverD(x,z)<r+1.1)return false;
  for(const b of BLD)if(b.solid&&Math.abs(x-b.x)<b.hw+(strict?r+.4:r*.55)&&Math.abs(z-b.z)<b.hd+(strict?r+.4:r*.55))return false;
  for(const l of LOTR)if(Math.abs(x-l.x)<l.hw+r+.5&&Math.abs(z-l.z)<l.hd+r+.5)return false;   // 購入用地には置かない
  for(const e of entr)if(inR(x,z,e,strict?r:r*.5))return false;
  for(const b of BR)if(Math.hypot(x-b.x,z-b.z)<10)return false;
  for(const it of items){if(it.t==='zone'){if(Math.hypot(it.x-x,it.z-z)<it.r+r*.6)return false;continue}const q=RAD[it.t];if(Math.hypot(it.x-x,it.z-z)<(q+r)*.82)return false}
  return true};
const put=(t,x,z,rot=0,s=1,extra)=>{if(t==='path'||free(x,z,t)){items.push(Object.assign({t,x:+x.toFixed(2),z:+z.toFixed(2),rot:+rot.toFixed(3),s:+(s*(SC[t]||1)).toFixed(2)},extra||{}));return true}return false};
const ang=(fx,fz)=>Math.atan2(fx,fz);
// ===== 9.5) 緑の空き地に「目的のある場所」をつくる：噴水広場・花畑・池のある庭・果樹園（芝だけの平地を残さない）
{const xs=ISL.map(p=>p[0]),zs=ISL.map(p=>p[1]);const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
 const cand=[];for(let z=z0;z<=z1;z+=3)for(let x=x0;x<=x1;x+=3){if(!free(x,z,'tree',1))continue;let R=1;while(R<13&&free(x,z,'tree',R+1,true))R++;if(R>=6)cand.push({x,z,R})}
 cand.sort((a,b)=>b.R-a.R||a.x-b.x||a.z-b.z);const zones=[];
 let northN=0;for(const c of cand){if(zones.length>=16)break;if(c.z<-28){if(northN>=3)continue;northN++}if(zones.some(q=>Math.hypot(q.x-c.x,q.z-c.z)<q.r+c.R*.6+3))continue;if(!free(c.x,c.z,'tree',c.R,true))continue;
   const r=Math.min(c.R-.6,9.5),kind=['plaza','meadow','pond','orchard'][zones.length%4];const ring=(n,rr,fn,a0=0)=>{for(let i=0;i<n;i++){const a=a0+i/n*6.2832;fn(c.x+Math.cos(a)*rr,c.z+Math.sin(a)*rr,a,i)}};
   // 中身（ゾーンの外周をふさぐ前に置く）
   if(kind==='plaza'){put('fountain',c.x,c.z,0,1);ring(4,r*.62,(x,z,a)=>put('bench',x,z,Math.atan2(-Math.cos(a),-Math.sin(a)),1),.785);ring(4,r*.62,(x,z,a)=>put('bed',x,z,Math.atan2(-Math.sin(a),Math.cos(a)),.85));ring(6,r+1.4,(x,z)=>put('tree',x,z,0,.9),.3)}
   else if(kind==='meadow'){ring(7,r*.78,(x,z,a,i)=>put(i%2?'bush':'sakura',x,z,0,.9));put('bench',c.x-r*.35,c.z,Math.PI/2,1);put('bench',c.x+r*.35,c.z,-Math.PI/2,1);put('lamp',c.x,c.z+r*.3,0,1);ring(5,r+1.4,(x,z,a,i)=>put(i%2?'tree':'bush',x,z,0,.9),.6)}
   else if(kind==='pond'){ring(3,r*.78,(x,z,a)=>put('bench',x,z,Math.atan2(-Math.cos(a),-Math.sin(a)),1),.5);ring(2,r*.78,(x,z,a)=>put('bed',x,z,Math.atan2(-Math.sin(a),Math.cos(a)),.85),2.6);ring(7,r+1.5,(x,z,a,i)=>put(i%3===0?'sakura':'tree',x,z,0,.95),.2);put('rock',c.x+r*.3,c.z+r*.15,1,.8)}
   else{for(let gz=-r+2;gz<=r-1.5;gz+=4.6)for(let gx=-r+2;gx<=r-1.5;gx+=4.6)if(Math.hypot(gx,gz)<r-1.6)put((Math.round(gx/4.6)+Math.round(gz/4.6))%3===0?'sakura':'tree',c.x+gx,c.z+gz,0,.9);put('bench',c.x,c.z+r+1.2,Math.PI,1)}
   const zi={t:'zone',kind,x:+c.x.toFixed(2),z:+c.z.toFixed(2),r:+r.toFixed(2),rot:0,s:1};items.push(zi);zones.push(zi)}
}
// ===== 1) 道路ぞい：街路樹（学校・大学ぞいは桜、海辺はやし、ふつうは広葉樹）＋ところどころ街灯
const roadKind=(r,x,z)=>/学校|大学/.test(r.name)?'sakura':(/海辺/.test(r.name)?'palm':'tree');
ROADS.forEach(r=>{for(const sd of [1,-1]){const off=sd*(r.w/2+3.0);let n=0;
  for(let i=1;i<r.pts.length;i++){const a=r.pts[i-1],b=r.pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux;
    const step=/学校|大学/.test(r.name)?5.2:6.2;
    for(let t=2.5;t<L-2;t+=step,n++){const x=a[0]+ux*t+nx*off,z=a[1]+uz*t+nz*off;
      if(n%4===3){put('lamp',a[0]+ux*t+nx*sd*(r.w/2+1.6),a[1]+uz*t+nz*sd*(r.w/2+1.6),Math.atan2(-nx*sd,-nz*sd),1);continue}
      put(roadKind(r),x,z,(n*1.7)%6.28,.95+((n*7)%5)*.04);
      if(n%3===1)put('bush',x+ux*3,z+uz*3,0,.8)}}}});

// ===== 2) コースの外がわ：低木・花壇・街灯（コースのすぐ外、視界をさえぎらない高さのもの）
{const seq=Object.values(tiles).filter(t=>t.chain==='main').sort((a,b)=>a.n-b.n);
 const chains={};Object.values(tiles).forEach(t=>{(chains[t.chain]=chains[t.chain]||[]).push(t)});
 for(const ch in chains){const arr=chains[ch].sort((a,b)=>a.n-b.n);
  arr.forEach((t,i)=>{const p=arr[Math.max(0,i-1)],q=arr[Math.min(arr.length-1,i+1)];let dx=q.x-p.x,dz=q.z-p.z;const L=Math.hypot(dx,dz);if(!L)return;dx/=L;dz/=L;const nx=-dz,nz=dx;
    const sd=((i*5+t.n)%2)?1:-1;const k=(t.n*3+ch.charCodeAt(0))%11;
    const kind=k<2?'bed':k<5?'bush':k===7?'lamp':null;if(!kind)return;
    for(const s of [sd,-sd]){const off=3.5;if(put(kind,t.x+nx*s*off,t.z+nz*s*off,ang(-nx*s,-nz*s),1))break}})}}

// ===== 3) 建物ごと：玄関まわり（花壇・植木鉢）＋建物のわき・うしろ（生け垣・木）
const frame=b=>{const fx=b.fx,fz=b.fz,sx=-fz,sz=fx,hf=fx?b.hw:b.hd,hs=fx?b.hd:b.hw;return{fx,fz,sx,sz,hf,hs,pt:(f,s)=>[b.x+fx*f+sx*s,b.z+fz*f+sz*s],rot:Math.atan2(fx,fz)}};
BLD.forEach(b=>{const o=b.o;if(['ground','parking','park','plaza','gate','tower','house'].includes(o.kind))return;
  const F_=frame(b);
  for(const s of [1,-1]){const x=Math.min(F_.hs-1.2,3.2);put('bed',...F_.pt(F_.hf+1.1,s*x),F_.rot,1);put('pot',...F_.pt(F_.hf+.7,s*1.9),0,1)}
  if(Math.max(o.w,o.d)>=9){for(const s of [1,-1])for(let u=-F_.hf+1.6;u<=F_.hf-1.2;u+=3.2)put('bush',...F_.pt(u,s*(F_.hs+.95)),0,.9);
    for(let u=-F_.hs+1.6;u<=F_.hs-1.2;u+=3.2)put('bush',...F_.pt(-F_.hf-.95,u),0,.9)}
  for(const s of [1,-1])put(o.kind==='school'||o.kind==='univ'?'sakura':'tree',...F_.pt(-F_.hf-1.6,s*(F_.hs+.6)),0,1)});

// ===== 4) 住宅：庭（生け垣・花壇・木の柵・玄関への小道）
BLD.filter(b=>b.o.kind==='house').forEach(b=>{const F_=frame(b);
  put('path',...F_.pt(F_.hf+2.4,0),F_.rot,1,{len:4.8,w:1.3});
  for(const s of [1,-1]){put('bed',...F_.pt(F_.hf+1,s*Math.min(F_.hs-.8,2.3)),F_.rot,.8);
    put('fence',...F_.pt(F_.hf+4.1,s*2.3),F_.rot,.85);put('fence',...F_.pt(F_.hf+4.1,s*(2.3+2.9)),F_.rot,.85);
    put('bush',...F_.pt(0,s*(F_.hs+1)),0,.75)}
  put('tree',...F_.pt(-F_.hf-1.8,0),0,.9)});

// ===== 5) 公園・広場：噴水のまわりにベンチと花壇、木かげ
F.filter(o=>o.kind==='park'||o.kind==='plaza').forEach(o=>{const R=Math.min(o.w,o.d)/2;
  if(o.kind==='plaza'){const rr=Math.min(o.w,o.d)/2+1.6;for(let i=0;i<8;i++){const a=i/8*6.2832+.39,x=o.x+Math.cos(a)*rr,z=o.z+Math.sin(a)*rr;if(i%2===0)put('bench',x,z,ang(-Math.cos(a),-Math.sin(a)),1);else put('bed',x,z,ang(-Math.sin(a),Math.cos(a))+Math.PI/2,.85)}
    for(let i=0;i<4;i++){const a=i/4*6.2832+Math.PI/4,x=o.x+Math.cos(a)*(rr+3.6),z=o.z+Math.sin(a)*(rr+3.6);put('tree',x,z,0,1)}return}
  for(let i=0;i<6;i++){const a=i/6*6.2832+.2,rr=R*.72;const x=o.x+Math.cos(a)*rr,z=o.z+Math.sin(a)*rr*(o.d/o.w);if(i%3===0)put('bench',x,z,ang(-Math.cos(a),-Math.sin(a)),1);else if(i%3===1)put('bed',x,z,a+Math.PI/2,.85);else put('sakura',x,z,0,1)}
  put('tree',o.x-o.w/2+1.4,o.z-o.d/2+1.4,0,1);put('tree',o.x+o.w/2-1.4,o.z-o.d/2+1.4,0,1);put('tree',o.x-o.w/2+1.4,o.z+o.d/2-1.4,0,1);put('tree',o.x+o.w/2-1.4,o.z+o.d/2-1.4,0,1)});

// 校舎から校庭への通路（校庭の親＝学校）
F.filter(o=>o.kind==='ground'&&o.parent&&F.find(q=>q.id===o.parent&&q.kind!=='ground')).forEach(o=>{const p=F.find(q=>q.id===o.parent);
  const dx=o.x-p.x,dz=o.z-p.z;if(Math.abs(dz)*(p.w+o.w)>=Math.abs(dx)*(p.d+o.d)){const lo=Math.max(p.x-p.w/2,o.x-o.w/2)+1.5,hi=Math.min(p.x+p.w/2,o.x+o.w/2)-1.5,x=lo<hi?(lo+hi)/2:o.x;
    const z0=p.z+Math.sign(dz)*p.d/2,z1=o.z-Math.sign(dz)*o.d/2;items.push({t:'path',x:+x.toFixed(2),z:+((z0+z1)/2).toFixed(2),rot:0,s:1,len:Math.abs(z1-z0)+.4,w:2.4})}
  else{const lo=Math.max(p.z-p.d/2,o.z-o.d/2)+1.5,hi=Math.min(p.z+p.d/2,o.z+o.d/2)-1.5,z=lo<hi?(lo+hi)/2:o.z;
    const x0=p.x+Math.sign(dx)*p.w/2,x1=o.x-Math.sign(dx)*o.w/2;items.push({t:'path',x:+((x0+x1)/2).toFixed(2),z:+z.toFixed(2),rot:Math.PI/2,s:1,len:Math.abs(x1-x0)+.4,w:2.4})}});
// ===== 6) 校庭まわり：フェンスと植え込み、桜
F.filter(o=>o.kind==='ground').forEach(o=>{const hw=o.w/2+.9,hd=o.d/2+.9;
  for(let x=-hw+1.5;x<=hw-1.4;x+=3.2){put('fence',o.x+x,o.z-hd,0,1);put('fence',o.x+x,o.z+hd,0,1)}
  for(let z=-hd+1.9;z<=hd-1.8;z+=3.2){put('fence',o.x-hw,o.z+z,Math.PI/2,1);put('fence',o.x+hw,o.z+z,Math.PI/2,1)}
  for(let x=-hw+2;x<=hw-2;x+=4.6){put(o.id==='field'?'sakura':'bush',o.x+x,o.z-hd-1.6,0,.9)}
  put('bench',o.x,o.z+hd+1.1,Math.PI,1)});

// ===== 7) 川ぞい：木と低木をまとめて（川の両岸）
{const P=RIVER.pts;let acc=0,n=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!L)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;
  for(let t=0;t<L;t+=1){acc+=1;if(acc<7.5)continue;acc=0;n++;for(const sd of [1,-1]){const off=sd*(RIVER.w/2+2.6);const x=a[0]+ux*t-uz*off,z=a[1]+uz*t+ux*off;
    if(n%3===0)put('sakura',x,z,0,1);else put(n%3===1?'tree':'bush',x,z,(n*1.3)%6.28,.95);
    if(n%5===0)put('bush',x+ux*2.6-uz*sd*1.2,z+uz*2.6+ux*sd*1.2,0,.8)}}}}

// ===== 8) 島の外周：海岸にそって、木・岩・低木・花をひとかたまりずつ（南の砂浜側は、やしの並木と遊歩道）
{const P=ISL;let acc=0,n=0;
 for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!L)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;let nx=-uz,nz=ux;
  if(!inPoly(a[0]+ux*L/2+nx*3,a[1]+uz*L/2+nz*3,ISL)){nx=-nx;nz=-nz}
  for(let t=0;t<L;t+=1){acc+=1;if(acc<9)continue;acc=0;n++;const x=a[0]+ux*t,z=a[1]+uz*t,south=z>35,pt=d=>[x+nx*d,z+nz*d];
    if(south){put('palm',...pt(4.6),0,1);put('bush',...pt(6.4),0,.9);if(n%3===0)put('bed',...pt(7.6),Math.atan2(nx,nz),.85);if(n%4===1)put('bench',...pt(8.8),Math.atan2(-nx,-nz),1);if(n%4===3)put('lamp',...pt(9.4),Math.atan2(-nx,-nz))}
    else{put(n%3===0?'sakura':'tree',...pt(4.8),0,1);put('bush',...pt(3.4),0,.8);put('bush',...pt(6.5),0,.9);if(n%3===1)put('rock',...pt(3.3),(n*2.1)%6.28,1);if(n%5===2)put('bed',...pt(7.4),Math.atan2(nx,nz),.85)}}}}

// ===== 9) 森・緑地：建物の裏側などの大きな空きには、まとまった木立ち（決まった格子点に、3本ひと組）
const GREEN=[ // px長方形（設計図の「緑」の区画）
 ];
const rect=(x0,z0,x1,z1,kind,step=8.6)=>{let n=0;for(let z=z0;z<=z1;z+=step*.86){const off=(Math.round((z-z0)/(step*.86))%2)*step/2;for(let x=x0+off;x<=x1;x+=step){n++;const k=kind||(n%4===0?'sakura':'tree');
    if(put(k,x,z,(n*1.9)%6.28,1)){put('bush',x+2.4,z+1.2,0,.9);if(n%2)put('tree',x-2.3,z+2,0,.85)}}}};
{const L=C.tr;
 const Z=(a,b,c,d)=>{const [x0,z0]=L([a,b]),[x1,z1]=L([c,d]);return[x0,z0,x1,z1]};
 [...[Z(60,40,480,235)],...[Z(520,10,700,170)],...[Z(740,60,900,200)],...[Z(1000,60,1250,200)],...[Z(40,260,200,300)],...[Z(400,260,560,380)],...[Z(1180,520,1250,760)],...[Z(740,520,880,640)]].forEach(r=>rect(...r));
}
// ===== 10) 大きな空き地：建物・道・コースから十分はなれた広い芝生には、小さな木立ち（3本＋低木）をひとかたまりずつ
{const xs=ISL.map(p=>p[0]),zs=ISL.map(p=>p[1]);const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);let n=0;
 const roomy=(x,z)=>free(x,z,'tree')&&[[4,0],[-4,0],[0,4],[0,-4]].every(([a,b])=>{const X=x+a,Z=z+b;if(!inPoly(X,Z,ISL))return true;return free(X,Z,'tree',1)});
 for(let z=z0;z<=z1;z+=7.5)for(let x=x0+((Math.round((z-z0)/7.5)%2)?4.5:0);x<=x1;x+=9){if(!roomy(x,z))continue;n++;
   const k=n%5;put(k===0?'sakura':'tree',x,z,(n*2.3)%6.28,1);put('tree',x+2.7,z+1.3,0,.85);put(k%2?'sakura':'tree',x-1.6,z+2.9,0,.8);put('bush',x+.2,z-2.2,0,.9);put('bush',x-2.6,z-.6,0,.8);if(k===2)put('bed',x+1.8,z-2.8,0,.85);if(k===4)put('bench',x+3.4,z-1,Math.PI/2,1)}}
// 小さな空き地（道のループの内側など）：2本＋低木のこぢんまりした植え込み
{const xs=ISL.map(p=>p[0]),zs=ISL.map(p=>p[1]);const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);let n=0;
 for(let z=z0;z<=z1;z+=8)for(let x=x0+((Math.round((z-z0)/8)%2)?5:0);x<=x1;x+=10){if(!free(x,z,'tree'))continue;n++;put(n%4===0?'sakura':'tree',x,z,(n*1.9)%6.28,.95);put('bush',x+2.2,z+.8,0,.85);if(n%3===0)put('bed',x-2.3,z+1.2,0,.85);if(n%5===1)put('tree',x-2.6,z-1.6,0,.8)}}
return items;
};
