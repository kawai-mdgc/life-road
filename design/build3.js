const fs=require('fs');const B=require('./build_design2');const {F,LOTS}=require('./build2b');const {tiles,loops,ISL,RIVER,AREAS,tr,s}=B;
const ids=Object.keys(tiles);
const inPoly=(x,z,P)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,zi]=P[i],[xj,zj]=P[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c};
const dSeg=(px,pz,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((px-a[0])*dx+(pz-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(px-a[0]-t*dx,pz-a[1]-t*dz)};
const dPoly=(x,z,P)=>{let m=1e9;for(let i=1;i<P.length;i++)m=Math.min(m,dSeg(x,z,P[i-1],P[i]));return m};
const ISLc=[...ISL,ISL[0]];
const rect=o=>[o.x-o.w/2,o.z-o.d/2,o.x+o.w/2,o.z+o.d/2];
const ov=(a,b,g)=>a[0]<b[2]+g&&a[2]>b[0]-g&&a[1]<b[3]+g&&a[3]>b[1]-g;
const nearTile=(R,m)=>ids.some(id=>{const t=tiles[id];return t.x>R[0]-m&&t.x<R[2]+m&&t.z>R[1]-m&&t.z<R[3]+m});
const onRiver=R=>{for(let k=1;k<RIVER.pts.length;k++){const a=RIVER.pts[k-1],b=RIVER.pts[k];for(let q=0;q<=10;q++){const x=a[0]+(b[0]-a[0])*q/10,z=a[1]+(b[1]-a[1])*q/10;if(x>R[0]-RIVER.w/2&&x<R[2]+RIVER.w/2&&z>R[1]-RIVER.w/2&&z<R[3]+RIVER.w/2)return true}}return false};
const inIsl=R=>[[R[0],R[1]],[R[2],R[1]],[R[0],R[3]],[R[2],R[3]]].every(([x,z])=>inPoly(x,z,ISL)&&dPoly(x,z,ISLc)>1.5);
// ---- 道路（車道＝灰色、歩道＝ベージュ）：画像の道をたどる
const ROADSPX=[
 ['街の大通り',[[200,640],[420,642],[640,640],[900,640]],5],['中央通り',[[600,500],[600,640]],4],['駅前通り',[[430,500],[780,500]],4],
 ['住宅街の道A',[[90,690],[330,690],[330,610]],3.5],['学校通り',[[100,445],[330,445],[330,560]],3.5],['大学通り',[[100,300],[215,255],[335,255],[335,200]],3.5],
 ['高台の道',[[1000,440],[1160,440],[1160,380]],3.5],['海辺の道',[[420,740],[800,740]],4],['温泉の道',[[960,590],[1130,590]],3.5],['都心の道',[[420,380],[780,380]],4],
 ['住宅街の道B',[[90,740],[330,740]],3],['住宅街の道C',[[160,610],[160,690]],3],['住宅街の道D',[[250,610],[250,740]],3],['住宅街の道E',[[400,700],[400,610]],3],
 ['高台の道2',[[1030,300],[1030,440]],3],['高台の道3',[[1100,470],[1190,470]],3],['海辺の道2',[[560,700],[560,760]],3],['海辺の道3',[[700,700],[700,760]],3],
 ['温泉の道2',[[1130,590],[1130,700]],3],['学校の道',[[210,560],[330,560]],3]];
const ROADS=ROADSPX.map(([name,p,w],i)=>({id:'road'+i,name,pts:p.map(tr),w}));
// ---- 住宅の列（既存GLBの家。道ぞいに並べ、空いている所だけに置く）
const GL=['standard_house','family_house','single_story_house','log_house','standard_house','beach_house','family_house','single_story_house'];
let hi=0;const houses=[];
const rows=[
 [80,672,330,672],[80,708,330,708],[100,752,330,752],[100,725,230,725],[300,600,380,600],[300,630,380,630],[60,570,130,570],[110,600,150,600],[180,595,240,595],[180,640,240,640],[270,640,330,640],
 [180,375,300,375],[110,620,150,620],
 [1060,320,1200,320],[1040,420,1170,420],[1020,470,1180,470],[1040,500,1190,500],[1040,540,1190,540],[1060,570,1120,570],[1150,610,1190,610],[1150,660,1190,660],[1010,720,1180,720],
 [380,690,520,690],[380,720,520,720],[580,690,800,690],[580,722,800,722],[420,760,560,760],[600,760,820,760],
 [900,330,1000,330],[960,250,1010,250],[1100,250,1150,250],[1010,350,1100,350]];
// ---- 購入用地は、実際の家（約11×10）と庭が入る広さ（14×13）。ぶつかるときは、いちばん近い空きへずらす
const roadClear=R=>ROADS.every(r=>{for(let q=1;q<r.pts.length;q++){for(const [px,pz] of [[R[0],R[1]],[R[2],R[1]],[R[0],R[3]],[R[2],R[3]],[(R[0]+R[2])/2,(R[1]+R[3])/2]])if(dSeg(px,pz,r.pts[q-1],r.pts[q])<r.w/2+1.1)return false}return true});
const lotOk=(o,i)=>{const R=rect(o);if(!inIsl(R)||nearTile(R,2.4)||onRiver(R)||!roadClear(R))return false;if(F.some(q=>ov(rect(q),R,.8)))return false;if(LOTS.some((q,j)=>j!==i&&j<i&&ov(rect(q),R,1.2)))return false;return true};
LOTS.forEach((o,i)=>{if(lotOk(o,i))return;const x0=o.x,z0=o.z;let best=null,bd=1e9;
  for(let dx=-40;dx<=40;dx+=1)for(let dz=-40;dz<=40;dz+=1){const d=Math.hypot(dx,dz);if(d>=bd)continue;o.x=x0+dx;o.z=z0+dz;if(lotOk(o,i)){best=[o.x,o.z];bd=d}}
  if(best){o.x=+best[0].toFixed(1);o.z=+best[1].toFixed(1)}else{o.x=x0;o.z=z0;console.log('用地が置けない',o.id)}});
const pre=[...F.map(o=>({...o,type:'facility'})),...LOTS.map(o=>({...o,type:'lot'}))];
const ZONES=[[60,555,420,765],[380,675,830,768],[1000,285,1215,545],[960,615,1215,735],[60,330,330,400],[900,300,1000,360]];
const cand=[];for(const [x1,y1,x2,y2] of ZONES){const [ax,az]=tr([x1,y1]),[bx,bz]=tr([x2,y2]);for(let x=ax;x<=bx;x+=6.9)for(let z=az;z<=bz;z+=6.6)cand.push([x,z])}
for(const [x,z] of cand){let rd=1e9;for(const r of ROADS)for(let q=1;q<r.pts.length;q++)rd=Math.min(rd,dSeg(x,z,r.pts[q-1],r.pts[q])-r.w/2);if(rd<2.4||rd>14)continue;
  const h={id:'h'+(++hi),name:'住宅',kind:'house',glb:GL[hi%GL.length],x:+x.toFixed(1),z:+z.toFixed(1),w:5.8,d:5.2,rot:0,block:true,area:0};const R=rect(h);
  if(!inIsl(R)||nearTile(R,2.1)||onRiver(R))continue;if([...F,...LOTS,...houses].some(o=>ov(rect(o),R,1)))continue;houses.push(h)}
// ---- 橋：本線が川を横切る所に自動で架ける
const BR=[];{let inside=false,start=null;const seq=[];for(let i=1;i<=150;i++)seq.push(tiles[i]);for(const t of seq){const near=dPoly(t.x,t.z,RIVER.pts)<RIVER.w/2+2.2;if(near&&!inside){inside=true;start=t}if(!near&&inside){inside=false;BR.push({id:'B'+BR.length,x:(start.x+t.x)/2,z:(start.z+t.z)/2,tiles:[start.id,t.id]})}}}
RIVER.crossings=BR.length;
// ---- 検証
const issues=[];const iss=(type,target,x,z,why)=>issues.push({type,target,x:+x.toFixed(1),z:+z.toFixed(1),why});
if(ids.length!==214)iss('枚数','全マス',0,0,'214でない:'+ids.length);
const nb=id=>{const t=tiles[id];if(t.chain==='main'){const n=t.n;return[String(n-1),String(n+1)]}const k=t.n,c=loops[t.chain];return[k===1?String(c.a):t.chain+(k-1),k===c.cnt?String(c.b):t.chain+(k+1)]};
const nearBridge=t=>BR.some(b=>Math.hypot(b.x-t.x,b.z-t.z)<12);
for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const a=tiles[ids[i]],b=tiles[ids[j]];const d=Math.hypot(a.x-b.x,a.z-b.z);if(d>=3.0)continue;if(nb(a.id).includes(b.id))continue;
  // 分岐の入口と同じ位置の本線マス（W は本線上にある）は除外：W=本線と同じ道上
  iss('マス重なり',a.id+'×'+b.id,a.x,a.z,'中心間 '+d.toFixed(2))}
for(const id of ids){const t=tiles[id];const m=inPoly(t.x,t.z,ISL)?dPoly(t.x,t.z,ISLc):-1;if(m<4)iss('海・島外',id,t.x,t.z,'海岸まで '+m.toFixed(1));
  if(!nearBridge(t)&&dPoly(t.x,t.z,RIVER.pts)<RIVER.w/2+2.2)iss('川に近い',id,t.x,t.z,'橋のないところで川に近い '+dPoly(t.x,t.z,RIVER.pts).toFixed(1));
  for(const n of nb(id)){const q=tiles[n];if(!q)continue;const dd=Math.hypot(t.x-q.x,t.z-q.z);const cap=(id==='20'||id==='21'||id==='80'||id==='81')&&(n==='20'||n==='21'||n==='80'||n==='81')?99:3.9;if(dd>cap||dd<2.5)iss('隣接間隔',id+'→'+n,t.x,t.z,'間隔 '+dd.toFixed(2))}}
const objs=[...F.map(o=>({...o,type:'facility'})),...LOTS.map(o=>({...o,type:'lot'})),...houses.map(o=>({...o,type:'house'}))];
const anc=id=>{const set=new Set();let o=F.find(q=>q.id===id);while(o&&o.parent){set.add(o.parent);o=F.find(q=>q.id===o.parent)}return set};
for(const o of objs){const R=rect(o);if(!inIsl(R))iss('島外/海岸',o.id,o.x,o.z,o.name+' が島の外か海岸ぎわ');
  if(o.kind!=='gate'&&nearTile(R,2.1)){const t=ids.find(id=>{const q=tiles[id];return q.x>R[0]-2.1&&q.x<R[2]+2.1&&q.z>R[1]-2.1&&q.z<R[3]+2.1});iss('道に重なる',o.id+'×'+t,o.x,o.z,o.name+' がマス'+t+'に近い')}
  if(onRiver(R))iss('川に重なる',o.id,o.x,o.z,o.name+' が川にかかる')}
for(let i=0;i<objs.length;i++)for(let j=i+1;j<objs.length;j++){const a=objs[i],b=objs[j];if(a.type==='facility'&&b.type==='facility'&&(anc(a.id).has(b.id)||anc(b.id).has(a.id)))continue;if(ov(rect(a),rect(b),.8))iss('重なり',a.id+'×'+b.id,(a.x+b.x)/2,(a.z+b.z)/2,a.name+' と '+b.name)}
for(const [n,k] of [['office',3],['mansion',7],['cafe',2],['civic',3],['wedding',1],['amuse',2],['bank',2]]){const c=F.filter(o=>o.kind===n).length;if(c<k)iss('必須不足',n,0,0,n+' '+c+'<'+k)}
if(BR.length<1)iss('橋なし','川',0,0,'本線が川を渡る橋がない');
for(const o of objs){let m=1e9,id=null;for(const t of Object.values(tiles)){const d=Math.hypot(t.x-o.x,t.z-o.z);if(d<m){m=d;id=t.id}}let rm=1e9;for(const r of ROADS)for(let q=1;q<r.pts.length;q++)rm=Math.min(rm,dSeg(o.x,o.z,r.pts[q-1],r.pts[q]));o.access=rm<m?{tile:'road',dist:+rm.toFixed(1)}:{tile:id,dist:+m.toFixed(1)};if(o.type==='lot'&&o.access.dist>14)iss('道路に面さない',o.id,o.x,o.z,o.name+' 最寄りの道まで '+o.access.dist)}
const acc=Object.fromEntries(objs.map(o=>[o.id,o.access]));
const DECOR=require('./decor')({tiles,ROADS,F,LOTS:LOTS.map(o=>({...o})),houses,RIVER,ISL,BR,AREAS,tr});
const TERR=[ // 地区ごとの平らな高さ（画像の「高さの目安」：平地0／市街地+2〜4／高台+6〜10／展望台+12〜16 を 0.35倍で相対化）
 {id:'t-flat',name:'平地',h:0.5,px:[5,300,1262,792]},{id:'t-city',name:'市街地',h:1.6,px:[400,250,880,520]},{id:'t-hill',name:'高台住宅',h:3.2,px:[980,280,1250,520]},{id:'t-lookout',name:'展望台の丘',h:5.5,px:[500,10,720,170]},{id:'t-campus',name:'大学の丘',h:1.8,px:[200,100,560,260]}].map(t=>({...t,rect:[...tr([t.px[0],t.px[1]]),...tr([t.px[2],t.px[3]])]}));
const out={version:2,decor:DECOR,source:'参考画像トレース（px→ゲーム座標 s='+s.toFixed(4)+'）',spacing:3.1,scale:+s.toFixed(4),island:ISL,river:RIVER,bridges:BR,roads:ROADS,areas:AREAS,terrain:TERR,course:{loops},tiles,facilities:F.map(o=>({...o,access:acc[o.id]})),houses:houses.map(o=>({...o,access:acc[o.id]})),lots:LOTS.map(o=>({...o,access:acc[o.id]})),issues};
fs.writeFileSync('island.json',JSON.stringify(out));fs.writeFileSync('../src/design_data.js','/* 2D設計図(design/island.json)から自動生成。?design=1 のときだけ使う */\nconst DESIGN='+JSON.stringify({bridgeTile:Math.round((+BR[0].tiles[0]+ +BR[0].tiles[1])/2),island:out.island,river:out.river,bridges:out.bridges,terrain:out.terrain,tiles:out.tiles,loops:out.course.loops,facilities:out.facilities,houses:out.houses,lots:out.lots,roads:out.roads,areas:out.areas,decor:out.decor})+';\nconst DM=!/[?&]classic=1/.test(location.search);\n');
fs.writeFileSync('map.html',fs.readFileSync('viewer2.tpl.html','utf8').replace('/*DATA*/null',JSON.stringify(out)));
const g={};issues.forEach(i=>g[i.type]=(g[i.type]||0)+1);console.log('decor',DECOR.length,JSON.stringify(DECOR.reduce((m,i)=>(m[i.t]=(m[i.t]||0)+1,m),{})),'houses',houses.length,'bridges',BR.length,'issues',issues.length,JSON.stringify(g));issues.slice(0,70).forEach(i=>console.log(i.type,i.target,i.why));
