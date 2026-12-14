/* ===== 街区表（島の設計図）=====
   島を「街区＝水平な区画」に分け、1か所に書く。ここから ①地形の段（高さ）②擁壁 ③階段の両端 ④地面の舗装 を作る。
   ・tier があるものは、その長方形を水平な段（low/mid/high）にする（あとに書いたものが優先。書かれていない所は mid）
   ・built=true は「舗装・建物のある街区」。擁壁は、built どうしの境目（用途がちがう街区の間）にだけ作る。
     片側が open（芝生・空き地）の段差は、擁壁にせず芝生のゆるい斜面にする
   ・paving は地面の舗装：['lot',x0,z0,x1,z1]=敷地（ふち付き）／['pat',柄番号,x0,z0,x1,z1]=石畳・レンガ・タイルの街区
   座標は x=東西, z=南北（北が小さい値） */
const DISTRICTS=[
  // --- mid（既定の高さ）の街区：境目の判定にだけ使う ---
  {id:'ridge',  name:'オフィス街（北の台地）',use:'office',     built:true, rect:[-42,0.5,40,11.5],  paving:[['lot',-38,0.5,38,11.5]]},
  {id:'park',   name:'西の公園',             use:'park',       built:true, rect:[-95,-10,-34,11.5], paving:[]},
  {id:'east',   name:'東の住宅地・病院',     use:'residential',built:true, rect:[28,-20,95,30],     paving:[]},
  {id:'west',   name:'西の学校・遊歩道',     use:'public',     built:true, rect:[-95,11.5,-50,80],  paving:[]},
  {id:'leisure',name:'南東のレジャー',       use:'leisure',    built:true, rect:[40,30,95,80],      paving:[['pat',0,48,24,80,42],['pat',0,30,26,50,40]]},
  // --- 段をつくる街区（TERR のもと）---
  {id:'shop',   name:'商店街の谷',           use:'commercial', built:true, tier:'low',  rect:[-50,11.5,40,80],  paving:[['lot',-50,9,40,32.2],['pat',0,-50,32.8,40,38],['lot',-70,19,-50,45]]},
  {id:'plaza',  name:'中央広場の谷',         use:'civic',      built:true, tier:'low',  rect:[-34,-20,28,0.5],  paving:[['lot',-31,-19,28,0.2]]},
  {id:'luxury', name:'北の高台（高級住宅）', use:'luxury',     built:true, tier:'high', rect:[-42,-100,98,-20],  paving:[]},
  {id:'castle', name:'城の丘（ゴール）',     use:'castle',     built:true, tier:'high', rect:[-98,-100,-40,-10], paving:[['pat',0,-64,-35,-46,-21]]}
];
const OPEN_DISTRICT={id:'open',name:'空き地・芝生',use:'open',built:false};
function districtAt(x,z){let r=OPEN_DISTRICT;for(const d of DISTRICTS){const q=d.rect;if(x>=q[0]&&x<q[2]&&z>=q[1]&&z<q[3])r=d}return r}
