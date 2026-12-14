// 2D設計データ生成：design/island.json を作る（2D図・3D再構築で共通に使う）。マスの数・番号・順番・分岐は既存ゲームのまま。
const fs=require('fs');const {fillet,resample}=require('./course');
const ISL=[[-90,52],[-62,60],[-30,56],[0,54],[30,55],[58,58],[82,46],[90,15],[89,-6],[92,-26],[93,-54],[56,-77],[22,-80],[-10,-79],[-44,-75],[-76,-65],[-91,-38],[-92,-10],[-92,12],[-92,34]];
const MAIN=[[-72,52],[-72,-46],[-48,-46],[-48,12],[-30,12],[-30,-20],[46,-20],[64,-20],[64,-50],[78,-50],[78,40],[54,52]];
const {pts:main,L}=resample(fillet(MAIN,8),150);const sp=L/149;
const tiles={};const T=(id,p,ch,n,extra)=>{tiles[id]=Object.assign({id,x:+p[0].toFixed(2),z:+p[1].toFixed(2),chain:ch,n},extra||{})};
main.forEach((p,i)=>T(String(i+1),p,'main',i+1));
// 本線のタイルを色帯：1-20 幼少/学生, 21-60 社会人前半…（既存の AGE_A に合わせる前提・ここでは目安だけ）
const loopDefs=[['U',12,20,21,1,{e:3.0,h:5}],['W',8,20,21,-1,{e:2.4,h:5}],['S',10,80,81,-1,{e:2.6,h:5}],['R',10,80,81,1,{e:2.6,h:5}],['D',8,86,90,-1,{e:0,h:0}],['C',8,86,90,1,{e:0,h:0}],['G',8,120,124,1,{e:0,h:0}]];
function loopPath(pa,pb,side,D,e,h){const ex=[pb[0]-pa[0],pb[1]-pa[1]],c=Math.hypot(...ex),u=[ex[0]/c,ex[1]/c],v=[-u[1]*side,u[0]*side];const mid=[(pa[0]+pb[0])/2,(pa[1]+pb[1])/2];const W=(x,y)=>[mid[0]+u[0]*x+v[0]*y,mid[1]+u[1]*x+v[1]*y];
  if(e===0)return fillet([W(-c/2,-.001),W(-c/2,D),W(c/2,D),W(c/2,-.001)],3.4);
  return fillet([W(-c/2,-.001),W(-c/2,h),W(-c/2-e,h+e),W(-c/2-e,D),W(c/2+e,D),W(c/2+e,h+e),W(c/2,h),W(c/2,-.001)],3.4)}
const plen=P=>{let s=0;for(let i=1;i<P.length;i++)s+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return s};
const loops={};
for(const [pre,cnt,a,b,side,o] of loopDefs){const pa=main[a-1],pb=main[b-1],target=(cnt+1)*sp;let lo=.5,hi=40,P;for(let k=0;k<30;k++){const D=(lo+hi)/2;P=loopPath(pa,pb,side,D,o.e,o.h);if(plen(P)<target)lo=D;else hi=D}
  const D=(lo+hi)/2;P=loopPath(pa,pb,side,D,o.e,o.h);const {pts}=resample(P,cnt+2);for(let k=1;k<=cnt;k++)T(pre+k,pts[k],pre,k,{from:String(a),to:String(b)});loops[pre]={a,b,side,cnt,depth:+D.toFixed(1)}}
// ---- 川（島をたてに流れる）。橋はマス98の位置
const RIVER={w:6,pts:[[52,-79],[54,-52],[55,-32],[55,-20],[54,-8],[50,6],[47,30],[48,58]]};
const BRIDGES=[{id:'B98',x:55,z:-20,len:14,w:6,course:'98'},{id:'B-n',x:53,z:-62,len:10,w:5,course:null},{id:'B-s',x:47,z:30,len:10,w:5,course:null}];
// ---- エリア（1幼少〜学生 2大学 3社会人前半 4後半戦 5老後）：多角形（x,z）
const AREAS=[
 {id:1,name:'幼少〜学生期',tiles:'1-19',poly:[[-90,56],[-50,60],[-50,22],[-72,22],[-90,22]]},
 {id:2,name:'大学期（Uルート）',tiles:'20-39,U1-U12,W1-W8',poly:[[-90,22],[-72,22],[-50,22],[-50,-40],[-48,-46],[-50,-77],[-76,-65],[-91,-38]]},
 {id:3,name:'社会人前半',tiles:'40-97',poly:[[-50,-77],[-10,-79],[20,-80],[20,-44],[44,-44],[44,-10],[40,60],[-30,56],[-50,60],[-50,22]]},
 {id:4,name:'後半戦',tiles:'98-125,D,C,G',poly:[[20,-80],[56,-77],[93,-54],[92,-26],[89,-6],[90,15],[60,15],[44,-10],[44,-44],[20,-44]]},
 {id:5,name:'老後・ゴール',tiles:'126-150',poly:[[60,15],[90,15],[82,46],[58,58],[40,60],[44,-10]]}];
// ---- 地形（階段状：地区ごとの平らな高さ）h は m、plateau は擁壁・階段つき
const TERR=[
 {id:'t-low-coast',name:'海辺（低地）',h:0.3,rect:[-92,44,92,60]},
 {id:'t-school',name:'学校・駅前（低地）',h:0.5,rect:[-70,22,-50,56]},
 {id:'t-campus',name:'大学キャンパス（中段）',h:2.2,rect:[-88,-75,-44,-50]},
 {id:'t-town',name:'市街地（低地）',h:0.5,rect:[-28,-4,28,52]},
 {id:'t-tower',name:'高層ビル街（中段）',h:1.6,rect:[-28,-76,28,-26]},
 {id:'t-hill',name:'高台住宅地（高台）',h:4.5,rect:[60,-18,80,10]},
 {id:'t-park',name:'遊園地台地（中段）',h:1.8,rect:[56,-76,92,-44]},
 {id:'t-east',name:'東の丘（中段）',h:2.2,rect:[36,-40,56,10]},
 {id:'t-onsen',name:'海辺の町・温泉（低地）',h:0.4,rect:[36,16,80,56]}];
// ---- 施設（親子管理：parent に親のid）x,z=中心 w,d,rot(度)  glb=使うGLB（なければ null＝新規モデルが必要）
const F=[];const f=(id,name,kind,glb,x,z,w,d,rot,area,o)=>F.push(Object.assign({id,name,kind,glb,x,z,w,d,rot:rot||0,area},o||{}));
// 1 幼少〜学生
f('start','START','gate','start_gate',-72,52,6,4,90,1);
f('kinder','幼稚園','school',null,-58,48,14,10,0,1,{need:'新規GLB（幼稚園）'});
f('elem','小学校','school','school',-56,34,20,12,0,1);
f('schoolyard','校庭','ground',null,-39,36,14,14,0,1,{parent:'elem'});
f('junior','中学校','school','school',-40,50,14,9,0,1,{note:'既存schoolの再利用（要確認）'});
// 2 大学
f('univ','大学','univ',null,-46,-64,18,12,0,2,{need:'新規GLB（大学本館）'});
f('library','図書館','lib',null,-61,-54,10,8,0,2,{parent:'univ',need:'新規GLB'});
f('dorm','学生寮','dorm','studio_apartment',-72,-54,8,8,0,2,{parent:'univ'});
f('ucafe','大学カフェ','cafe','cafe',-50,-53,8,6,0,2,{parent:'univ'});
f('ubook','書店','shop','convenience_store',-39,-52,7,6,0,2);
// 3 社会人前半
f('station','駅','station',null,-8,-52,16,10,0,3,{need:'新規GLB（駅）'});
f('office1','高層オフィス1','office','office',-22,-66,10,10,0,3);
f('office2','高層オフィス2','office','office',-6,-66,10,10,0,3);
f('office3','高層オフィス3','office','office',10,-66,10,10,0,3);
f('bank','銀行','bank','bank',-24,-54,9,8,0,3);
f('conv','コンビニ','shop','convenience_store',-1,-41,8,7,0,3);
f('wedding','結婚式場','wedding','wedding_standard',13,-53,12,10,0,3,{note:'wedding_luxuryも使用可'});
f('tower1','タワーマンション1','mansion','tower_apartment',13,-39,9,9,0,3,{note:'最初から存在'});
f('tower2','タワーマンション2','mansion','tower_apartment',24,-66,9,9,0,3);
f('tower3','タワーマンション3','mansion','tower_apartment',26,-50,8,9,0,3);
f('studio1','ワンルームマンション1','mansion','studio_apartment',-24,-42,8,8,0,3);
f('studio2','ワンルームマンション2','mansion','studio_apartment',-23,13,8,8,0,3);
f('cafe','カフェ','cafe','cafe',21,-1,8,7,0,3);
f('cityhall','市役所','civic','city_hall',-4,41,16,11,0,3);
f('hospital','病院','civic','hospital',-23,40,14,12,0,3);
f('police','警察署','civic','police_station',14,40,14,12,0,3);
f('police_p','警察署 駐車場','parking',null,14,50,10,6,0,3,{parent:'police',stalls:8});
f('plaza','中央広場（ルーレット）','plaza','fountain',5,10,18,18,0,3,{note:'ルーレットは広場に一体化'});
f('park','公園','park','bench',-12,8,10,10,0,3);
// 4 後半戦
f('amuse','遊園地','amuse','amusement_park',64,-60,12,8,0,4);
f('ferris','観覧車','amuse','ferris_wheel',43,-62,10,10,0,4,{parent:'amuse'});
f('lookout','展望台','tower',null,70,-41,6,6,0,4,{need:'新規GLB（展望台）'});
// 5 老後・ゴール
f('onsen','温泉','onsen','hot_spring',62,18,14,11,0,5);
f('lighthouse','灯台','tower',null,24,50,5,5,0,5,{need:'新規GLB（灯台）'});
f('goal','GOAL','gate','goal_gate',54,52,6,4,0,5);
const LOTS=[];let li=0;const lot=(dist,x,z,w,d,rot,house)=>{LOTS.push({id:'lot'+String(++li).padStart(2,'0'),name:house+'の用地',district:dist,x,z,w,d,rot:rot||0,house,owner:null})};
lot('general',-60,-38,10,7,0,'平屋');lot('general',-60,-29,10,7,0,'平屋');lot('general',-62,8,10,8,0,'2階建てファミリーハウス');
lot('urban',-41.5,-38,8,8,0,'ワンルームマンション');lot('urban',-41.5,-28,8,8,0,'ワンルームマンション');
lot('luxury',64,-8,12,10,0,'お城風の家');lot('luxury',64,6,12,10,0,'お城風の家');
lot('nature',42,-34,10,9,0,'ログハウス');lot('nature',40,-5,9,8,0,'ログハウス');
lot('seaside',58,31,10,8,0,'海辺の豪邸');lot('seaside',70,31,8,8,0,'海辺の豪邸');lot('seaside',34,42,10,8,0,'海辺の豪邸');lot('seaside',34,30,10,8,0,'海辺の豪邸');
const ROADS=[{id:'seaside-st',name:'海辺の住宅街の道',pts:[[74,38],[54,38]],w:4},{id:'west-sea-st',name:'海辺の住宅街（西）の道',pts:[[40,36],[28,36]],w:4},{id:'plaza-st',name:'中央広場の道',pts:[[-30,10],[16,10]],w:4},{id:'civic-st',name:'市街の道',pts:[[-30,32],[22,32]],w:4}];
// ---- 検証
const issues=[];const iss=(type,target,x,z,why)=>issues.push({type,target,x,z,why});
function inPoly(x,z,P){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const [xi,zi]=P[i],[xj,zj]=P[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c}
function distSeg(px,pz,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((px-a[0])*dx+(pz-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(px-a[0]-t*dx,pz-a[1]-t*dz)}
function distPoly(x,z,P){let m=1e9;for(let i=1;i<P.length;i++)m=Math.min(m,distSeg(x,z,P[i-1],P[i]));return m}
const ids=Object.keys(tiles);
if(ids.length!==214)iss('枚数','全マス',0,0,'マス数が214ではない: '+ids.length);
const neigh=id=>{const t=tiles[id];if(t.chain==='main'){const n=t.n;return [String(n-1),String(n+1)]}const k=t.n,c=loops[t.chain];return [k===1?String(c.a):t.chain+(k-1),k===c.cnt?String(c.b):t.chain+(k+1)]};
for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const a=tiles[ids[i]],b=tiles[ids[j]];const d=Math.hypot(a.x-b.x,a.z-b.z);if(d>=3.0)continue;
  if(neigh(a.id).includes(b.id))continue;iss('マス重なり',a.id+'×'+b.id,a.x,a.z,'中心間 '+d.toFixed(2)+' < 3.0')}
for(const id of ids){const t=tiles[id];const m=inPoly(t.x,t.z,ISL)?distPoly(t.x,t.z,[...ISL,ISL[0]]):-1;if(m<4)iss('海・島外',id,t.x,t.z,'海岸まで '+m.toFixed(1)+' (<4)');
  if(id!=='97'&&id!=='98'&&id!=='99'){const d=distPoly(t.x,t.z,RIVER.pts);if(d<RIVER.w/2+2.4)iss('川に近い',id,t.x,t.z,'川の中心まで '+d.toFixed(1))}}
// 分岐ぶんの隣接マスの間隔
for(const id of ids){for(const n of neigh(id)){const a=tiles[id],b=tiles[n];if(!b)continue;const d=Math.hypot(a.x-b.x,a.z-b.z);if(d>sp*1.35||d<sp*.7)iss('隣接間隔',id+'→'+n,a.x,a.z,'間隔 '+d.toFixed(2)+'（標準 '+sp.toFixed(2)+'）')}}
// 施設：島内・マス・川・他施設との重なり（親子は除外）
const rectOf=o=>{const r=o.rot*Math.PI/180,c=Math.abs(Math.cos(r)),s=Math.abs(Math.sin(r));const hw=(o.w*c+o.d*s)/2,hd=(o.w*s+o.d*c)/2;return [o.x-hw,o.z-hd,o.x+hw,o.z+hd]};
const ov=(a,b,g=0)=>a[0]<b[2]+g&&a[2]>b[0]-g&&a[1]<b[3]+g&&a[3]>b[1]-g;
const anc=id=>{const s=new Set();let o=F.find(q=>q.id===id);while(o&&o.parent){s.add(o.parent);o=F.find(q=>q.id===o.parent)}return s};
const objs=[...F.map(o=>({...o,type:'facility'})),...LOTS.map(o=>({...o,type:'lot'}))];
for(const o of objs){const R=rectOf(o);
  for(const [px,pz] of [[R[0],R[1]],[R[2],R[1]],[R[0],R[3]],[R[2],R[3]],[o.x,o.z]])if(!inPoly(px,pz,ISL)||distPoly(px,pz,[...ISL,ISL[0]])<1)iss('島外/海岸',o.id,o.x,o.z,o.name+' が島の外か海岸ぎわ');
  if(o.kind!=='gate')for(const id of ids){const t=tiles[id];if(t.x>R[0]-2.1&&t.x<R[2]+2.1&&t.z>R[1]-2.1&&t.z<R[3]+2.1){iss('道に重なる',o.id+'×'+id,o.x,o.z,o.name+' がマス'+id+'（幅3）に近い');break}}
  for(let k=1;k<RIVER.pts.length;k++){const a=RIVER.pts[k-1],b=RIVER.pts[k];for(let s=0;s<=10;s++){const x=a[0]+(b[0]-a[0])*s/10,z=a[1]+(b[1]-a[1])*s/10;if(x>R[0]-RIVER.w/2&&x<R[2]+RIVER.w/2&&z>R[1]-RIVER.w/2&&z<R[3]+RIVER.w/2){iss('川に重なる',o.id,o.x,o.z,o.name+' が川にかかる');s=11;k=99}}}}
for(let i=0;i<objs.length;i++)for(let j=i+1;j<objs.length;j++){const a=objs[i],b=objs[j];if(a.type==='facility'&&b.type==='facility'&&(anc(a.id).has(b.id)||anc(b.id).has(a.id)))continue;if(ov(rectOf(a),rectOf(b),1.2))iss('重なり',a.id+'×'+b.id,(a.x+b.x)/2,(a.z+b.z)/2,a.name+' と '+b.name+' が1.2mより近い')}
// 必須施設
for(const [n,k] of [['office',3],['mansion',5],['cafe',2],['civic',3],['wedding',1],['amuse',2]]){const c=F.filter(o=>o.kind===n).length;if(c<k)iss('必須不足',n,0,0,n+' が '+c+' (<'+k+')')}
// 道路アクセス：各施設から最も近いマス
for(const o of objs){let m=1e9,id=null;for(const t of Object.values(tiles)){const d=Math.hypot(t.x-o.x,t.z-o.z);if(d<m){m=d;id=t.id}}o.access={tile:id,dist:+m.toFixed(1)};}
for(const o of objs){let m=1e9;for(const r of ROADS)for(let k=1;k<r.pts.length;k++)m=Math.min(m,distSeg(o.x,o.z,r.pts[k-1],r.pts[k]));if(o.access&&m<o.access.dist){o.access={tile:'road:'+ROADS.find(r=>true).id,dist:+m.toFixed(1)}}}
for(const o of objs)if(o.type==='lot'&&o.access.dist>14)iss('道路に面さない',o.id,o.x,o.z,o.name+' は最寄りの道まで '+o.access.dist);
const out={version:1,generated:new Date().toISOString().slice(0,10),spacing:+sp.toFixed(3),island:ISL,river:RIVER,roads:ROADS,bridges:BRIDGES,areas:AREAS,terrain:TERR,course:{main:MAIN,loops},tiles,facilities:F.map(o=>({...o,access:objs.find(q=>q.id===o.id).access})),lots:LOTS.map(o=>({...o,access:objs.find(q=>q.id===o.id).access})),issues};
fs.writeFileSync('island.json',JSON.stringify(out));
console.log('tiles',ids.length,'sp',sp.toFixed(3),'loops',JSON.stringify(loops));
const g={};issues.forEach(i=>g[i.type]=(g[i.type]||0)+1);console.log('issues',issues.length,JSON.stringify(g));issues.slice(0,60).forEach(i=>console.log(i.type,i.target,i.why));

fs.writeFileSync('map.html',fs.readFileSync('viewer.tpl.html','utf8').replace('/*DATA*/null',JSON.stringify(out)));
