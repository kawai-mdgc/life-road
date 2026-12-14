const fs=require('fs');const B=require('./build_design2');const {tiles,loops,ISL,RIVER,AREAS,tr}=B;
const F=[];const f=(id,name,kind,glb,px,py,w,d,o)=>{const [x,z]=tr([px,py]);F.push(Object.assign({id,name,kind,glb,x:+x.toFixed(1),z:+z.toFixed(1),w,d,rot:0},o||{}))};
// 1 幼少〜学生（左）
f('start','START','gate','start_gate',100,565,7,4,{area:1});
f('kinder','幼稚園','school','kindergarten',190,402,14,10,{area:1,need:'新規GLB'});
f('play','園庭・遊具','ground',null,175,458,12,8,{area:1,parent:'kinder'});
f('junior','中学校','school','school',270,448,16,10,{area:1});
f('elem','小学校','school','school',195,580,16,10,{area:1});
f('field','校庭','ground',null,285,590,18,11,{area:1,parent:'elem'});
f('park1','公園','park','bench',60,625,9,9,{area:1});
// 2 大学（左上）
f('univ','大学','univ','university',215,205,20,12,{area:2,need:'新規GLB（大学本館）'});
f('library','図書館','lib','library',335,175,12,9,{area:2,parent:'univ',need:'新規GLB'});
f('dorm','学生寮','dorm','studio_apartment',325,235,9,8,{area:2,parent:'univ'});
f('ucafe','カフェ','cafe','cafe',100,215,8,7,{area:2,parent:'univ'});
f('ufountain','噴水','park','fountain',390,250,7,7,{area:2,parent:'univ'});
// 3 中央（都市部）
f('office1','高層オフィス1','office','office',470,375,10,10,{area:3});
f('office2','高層オフィス2','office','office',532,370,10,10,{area:3});
f('office3','高層オフィス3','office','office',620,360,10,10,{area:3});
f('tower1','タワーマンション1','mansion','tower_apartment',715,310,9,9,{area:3});
f('tower2','タワーマンション2','mansion','tower_apartment',760,370,9,9,{area:3});
f('tower3','タワーマンション3','mansion','tower_apartment',990,300,9,9,{area:4});
f('commerce','商業施設','shop','convenience_store',445,465,14,8,{area:3});
f('bank1','銀行','bank','bank',600,414,12,9,{area:3});
f('station','駅','station','station',600,468,14,8,{area:3,need:'新規GLB'});
f('bank2','銀行','bank','bank',722,430,10,8,{area:3});
f('conv','コンビニ','shop','convenience_store',720,488,8,7,{area:3});
f('wedding','結婚式場','wedding','wedding_standard',820,455,12,10,{area:3});
f('studio1','ワンルームマンション1','mansion','studio_apartment',420,400,8,8,{area:3});
f('studio2','ワンルームマンション2','mansion','studio_apartment',520,420,8,8,{area:3});
f('plaza','噴水広場（ルーレット）','plaza','fountain',590,545,20,20,{area:3});
f('cafe','カフェ','cafe','cafe',690,540,8,7,{area:3});
f('cityhall','市役所','civic','city_hall',475,578,16,11,{area:3});
f('hospital','病院','civic','hospital',705,592,14,10,{area:3});
f('police','警察署','civic','police_station',810,612,13,10,{area:3});
f('police_p','警察署 駐車場','parking',null,790,655,9,6,{area:3,parent:'police',stalls:8});
// 上部中央・右上（高台・遊園地）
f('lookout','展望台','tower','lookout',610,70,10,10,{area:4,need:'新規GLB'});
f('amuse','遊園地','amuse','amusement_park',790,110,16,12,{area:4});
f('merry','メリーゴーランド','amuse','merry_go_round',705,118,10,10,{area:4,parent:'amuse'});
f('ferris','観覧車','amuse','ferris_wheel',935,85,12,12,{area:4,parent:'amuse'});
// 右・後半戦
f('lux1','高級マンション1','mansion','tower_apartment',1185,450,9,9,{area:4});
f('lux2','高級マンション2','mansion','tower_apartment',1175,505,9,9,{area:4});
f('fam1','ファミリー住宅','house','family_house',1040,450,9,8,{area:4});
f('fam2','ファミリー住宅','house','standard_house',1090,495,9,8,{area:4});
f('hh1','高級住宅','house','castle_house',1000,250,11,10,{area:4,note:'購入物件の完成見本ではなく既存建物'});
// 5 老後
f('onsen','温泉','onsen','hot_spring',950,705,14,10,{area:5});
f('garden','庭園','park','flower_bed',1100,650,10,8,{area:5});
f('lighthouse','灯台','tower','lighthouse',1215,565,5,5,{area:5,need:'新規GLB'});
f('goal','GOAL','gate','goal_gate',1160,555,7,4,{area:5});
// 住宅（一般住宅街・海辺）：既存の家GLBで並べる
const H=[];const hs=(id,px,py,glb,w,d)=>{f(id,'住宅','house',glb,px,py,w,d,{area:0,block:true})};
// 住宅購入用地（既存の購入できる家のサイズ）
const LOTS=[];let li=0;const lot=(dist,px,py,w,d,house,nm)=>{const [x,z]=tr([px,py]);LOTS.push({id:'lot'+String(++li).padStart(2,'0'),name:nm||house+'の用地',district:dist,x:+x.toFixed(1),z:+z.toFixed(1),w,d,rot:0,house,owner:null})};
lot('general',290,735,13,12,'平屋','住宅購入用地A（一般住宅）');lot('general',210,735,13,12,'2階建てファミリーハウス','住宅購入用地A2');lot('general',340,650,13,12,'平屋','住宅購入用地A3');
lot('urban',688,680,13,12,'ワンルームマンション','住宅購入用地6（分譲地）');lot('urban',600,680,13,12,'ワンルームマンション','分譲地2');
lot('seaside',560,742,13,12,'海辺の豪邸','海辺の住宅購入用地B1');lot('seaside',650,745,13,12,'海辺の豪邸','海辺の住宅購入用地B2');lot('seaside',740,745,13,12,'海辺の豪邸','海辺の住宅購入用地B3');lot('seaside',470,740,13,12,'海辺の豪邸','海辺の住宅購入用地B4');
lot('luxury',1000,500,13,12,'お城風の家','高台の購入用地1');lot('luxury',1105,412,13,12,'お城風の家','高台の購入用地2');
lot('nature',150,650,13,12,'ログハウス','緑の購入用地1');lot('nature',400,640,13,12,'ログハウス','緑の購入用地2');
module.exports={F,LOTS};
