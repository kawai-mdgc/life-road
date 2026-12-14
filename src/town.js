/* ===== 年代ごとの街（コードで作る、簡単な形の建物と看板）=====
   参考画像：docs/ref/02〜06。建物は「箱＋屋根＋窓＋看板」でつくる。置き場所は、コースのマスのわき（マス番号で指定）。
   ・向き：ローカルの +z が道のほう（正面）。幅は x、奥行きは z。
   ・敷地は nearRect（四角い敷地）で探して登録するので、道・川・ほかの建物とは重ならない。 */
function signTex(title,sub,o={}){
  const W=o.w||512,H=o.h||(sub?220:140);
  return canvasTex(W,H,(c,w,h)=>{
    c.fillStyle=o.bg||'#8a6fb0';rr(c,6,6,w-12,h-12,26);c.fill();c.strokeStyle=o.edge||'#ffffff';c.lineWidth=7;rr(c,6,6,w-12,h-12,26);c.stroke();
    c.fillStyle=o.fg||'#fff';c.textAlign='center';c.textBaseline='middle';
    c.font=`900 ${sub?74:(o.fs||86)}px ${FONT}`;c.fillText(title,w/2,sub?h*.36:h/2+3);
    if(sub){c.font=`800 ${o.sfs||42}px ${FONT}`;c.fillText(sub,w/2,h*.74)}
  });
}
function signMesh(w,h,title,sub,o={}){                                   // 表も裏も、文字が正しく読める板
  const W=640,t=signTex(title,sub,{...o,w:W,h:Math.round(W*h/w)}),G=new THREE.Group();
  const mk=()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));m.userData.noLift=1;return m};
  const f=mk(),bk=mk();bk.rotation.y=Math.PI;bk.position.z=-.04;f.position.z=.0;G.add(f,bk);return G;
}
/* 汎用の建物。o: floors, fh(1階の高さ), wall, roof(色), flat(平らな屋根), awning(色), sign(文字), signBg, door, glass, extra(P,w,d,H) */
function townBldg(g,w,d,o={}){
  const F=o.floors||1,fh=o.fh||2.3,H=F*fh,gl=o.glass||0x9ad2ff;
  const acc=o.accent??(o.signBg?parseInt(o.signBg.slice(1),16):0xe8564b),mix=(a,b,k)=>{const A=new THREE.Color(a),B=new THREE.Color(b);return A.lerp(B,k).getHex()};
  const wall=mix(o.wall||0xfff0d0,acc,.14),P=new Parts(),pitched=o.gable||(F<=2&&!o.flatRoof),rc=o.gable&&o.roof?o.roof:mix(acc,0xffffff,.3);
  P.box(w,.18,d,.06,0xdad4c6,0,.09,0);                                              // 土台
  P.box(w-.5,H,d-.5,.25,wall,0,.18+H/2,0);
  P.box(w-.3,.2,d-.3,.08,mix(acc,0xffffff,.35),0,.18+.1,0);                          // すそのアクセント帯
  if(pitched)P.roof(d-.2,Math.min(2.6,w*.3),w+.2,rc,0,.18+H,0,{ry:Math.PI/2});
  else{P.box(w-.1,.3,d-.1,.1,mix(acc,0xffffff,.45),0,.18+H+.15,0);P.box(w-1.0,.9,d-1.0,.15,o.roof2||0xdcd6c8,-w*.1,.18+H+.75,-d*.1);P.box(.3,.3,.3,.05,acc,w*.3,.18+H+.45,d*.25)}
  const fz=(d-.5)/2+.03,cols=Math.max(2,Math.floor((w-1.6)/2));
  for(let f=0;f<F;f++)for(let k=0;k<cols;k++){
    const x=(k-(cols-1)/2)*((w-1.8)/cols),y=.18+f*fh+fh*.58;
    if(f===0&&Math.abs(x)<1.1)continue;                                             // 入口の分、1階の窓をあける
    P.box(.95,1.05,.1,.05,0xffffff,x,y,fz);P.box(.78,.88,.12,.04,gl,x,y,fz+.02,{},'g');P.box(.05,.88,.14,.01,0xffffff,x,y,fz+.03);
    P.box(.2,1.0,.08,.03,acc,x-.62,y,fz+.02);P.box(.2,1.0,.08,.03,acc,x+.62,y,fz+.02);   // 窓の左右の雨戸
    if(f===0){P.box(1.0,.22,.28,.05,0x7a5a3a,x,y-.7,fz+.12);for(let q=-1;q<=1;q++)P.sph(.1,[0xff8fb8,0xffd25a,0xffffff][q+1],x+q*.3,y-.55,fz+.16)}   // 花のはこ
  }
  P.box(1.9,1.9,.12,.08,0xffffff,0,.18+.95,fz+.01);P.box(1.6,1.75,.12,.08,o.door||0x8a5a34,0,.18+.88,fz+.04);   // 入口（白い枠）
  P.box(2.2,.18,.7,.05,acc,0,.18+2.05,fz+.3);                                                 // 入口のひさし
  if(o.awning){const n=6,aw=w-1,seg=aw/n;for(let k=0;k<n;k++)P.box(seg,.12,.8,.03,k%2?0xffffff:o.awning,-aw/2+seg*(k+.5),.18+fh*.82,fz+.4,{rx:.25})}
  if(o.side)for(let f=0;f<F;f++)P.box(w-.3,.12,.5,.04,o.side,0,.18+f*fh+fh,fz+.2);   // 階ごとの庇（ベランダ風の線）
  if(o.extra)o.extra(P,w,d,H,fz);
  P.build(g);
  if(o.sign){const sw=Math.min(w-1,6.2),sh=sw*.3,m=signMesh(sw,sh,o.sign,null,{bg:o.signBg||'#e86a8a',fs:90});m.position.set(0,.18+Math.min(H-.6,fh+.55+(o.signLift||0)),fz+.16);g.add(m)}
  return g;
}
/* マス tid のわき（左右どちらか）に、四角い敷地で建物を置く */
function townPlace(kind,w,d,tids,build,o={}){
  for(const tid of [].concat(tids)){const s=townPlace1(kind,w,d,tid,build,o);if(s)return s}
  return null;
}
function townPlace1(kind,w,d,tid,build,o={}){
  const p=POS[String(tid)],h=HEAD[String(tid)];if(!p||!h)return null;
  const sides=o.sides||[1,-1];
  for(const off of (o.offs||[8,10.5,13,16]).concat(o.offs?[17,20,24]:[19,23]))for(const sd of sides){
    const cx=p.x-h.z*sd*off,cz=p.z+h.x*sd*off;
    const s=nearRect(cx,cz,{kind,w:w+.8+(o.pad||0),d:d+.8+(o.pad||0),gap:o.gap??1,rim:o.rim??1.5,mg:o.mg??1.6,relax:true,tol:o.tol??.8},o.maxd??9);
    if(!s)continue;
    let hmax=-9,hmin=9;const ww=s.fx?d:w,dd=s.fx?w:d;
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const y=designH(s.x+i/2*ww/2,s.z+j/2*dd/2);hmax=Math.max(hmax,y);hmin=Math.min(hmin,y)}
    const g=new THREE.Group();g.position.set(s.x,hmax,s.z);g.rotation.y=Math.atan2(s.fx,s.fz);g.userData.lifted=1;worldG.add(g);
    {const P=new Parts(),df=hmax-hmin+.35;P.box(w-.2,df,d-.2,.08,0xdad4c6,0,-df/2+.02,0);P.build(g)}                   // 坂のぶんをうめる土台
    if(hmax-hmin>.5){const D=hmax-hmin,n=Math.ceil(D/.4),P=new Parts();                                          // 高低差があるときは、正面に階段
      for(let i=0;i<n;i++){const top=-(i+1)*D/n+.02,hh=Math.max(.3,hmax-hmin+.3+top);P.box(3.4,hh,.7,.05,i%2?0xe9e2d2:0xf4eee0,0,top-hh/2+.02,d/2+.35+i*.62)}
      P.box(w+1.4,.2,.6,.05,0xdad4c6,0,-.08,d/2+.1);P.build(g)}
    build(g,w,d);s.e.g=g;s.e.asset='town:'+kind;occ.push({g});TOWN.push({kind,x:s.x,z:s.z,tid});return s;
  }
  return null;
}
const TOWN=[];
/* エリアの看板：ふたつの柱の上に板。マス tid のわきに立てる（小さいので prop で置く） */
function areaSign(tid,title,sub,bg,o={}){
  const p=POS[String(tid)],h=HEAD[String(tid)];if(!p||!h)return null;
  for(const off of o.offs||[4.4,5.4,6.6])for(const sd of o.sides||[1,-1]){
    const x=p.x-h.z*sd*off,z=p.z+h.x*sd*off;
    const e=prop('sign',x,z,2.6,()=>{
      const g=new THREE.Group();g.userData.lifted=1;g.position.set(x,designH(x,z),z);
      const P=new Parts();P.cyl(.11,.13,3.6,8,0xffffff,-2.1,1.8,0);P.cyl(.11,.13,3.6,8,0xffffff,2.1,1.8,0);P.build(g);
      const m=signMesh(5,sub?2.0:1.3,title,sub,{bg,fs:98,sfs:46});m.position.set(0,3.2,0);g.add(m);
      g.rotation.y=Math.atan2(p.x-x,p.z-z);worldG.add(g);return g;
    },[],true);
    if(e)return e;
  }
  return null;
}
function archAt(tid,title,sub,bg,o={}){                                          // 道をまたぐアーチ（マスの上、高い位置に看板）
  const p=POS[String(tid)],h=HEAD[String(tid)];if(!p||!h)return null;
  const g=new THREE.Group();g.userData.lifted=1;g.position.set(p.x,designH(p.x,p.z)+LAT.T,p.z);g.rotation.y=Math.atan2(-h.x,-h.z);
  const P=new Parts(),hw=LAT.W/2+.8;
  P.box(.7,4.4,.7,.2,0xfff0e0,-hw,2.2,0);P.box(.7,4.4,.7,.2,0xfff0e0,hw,2.2,0);P.box(hw*2+1,.5,.8,.2,0xffe0e8,0,4.5,0);
  P.build(g);
  const m=signMesh(hw*2+.4,sub?1.9:1.3,title,sub,{bg,fs:98,sfs:48});m.position.set(0,5.7,.45);g.add(m);
  worldG.add(g);return g;
}

/* ===== 年代ごとの街 ===== */
const TW={                                                              // 建物の見本（色・屋根・看板）
  station:(g,w,d)=>{const inner=new THREE.Group();inner.position.z=2.2;g.add(inner);
    townBldg(inner,w,d-4.4,{flatRoof:1,floors:2,wall:0xf3ecdd,roof:0xd7e8f5,sign:'中央駅',signBg:'#3f6fb5',signLift:1.4,
      extra:(P,w,d,H)=>{P.cyl(d/2-.2,d/2-.2,w-.6,14,0xcfe6f7,0,H+.2,0,{rz:Math.PI/2,ry:0},'g')}});
    const P=new Parts();P.box(w-1,.12,.9,.03,0x8a8a92,0,.12,-d/2+2.6);P.box(w-1,.12,.9,.03,0x8a8a92,0,.12,-d/2+1.5);
    for(let k=0;k<3;k++){P.box(4.4,1.8,1.3,.3,k?0xf4f4f4:0xe8433b,-w/2+3.2+k*4.7,1.1,-d/2+2.05);P.box(4.0,.55,1.34,.1,0x9ad2ff,-w/2+3.2+k*4.7,1.5,-d/2+2.05,{},'g');P.box(4.42,.3,1.32,.1,0x3f6fb5,-w/2+3.2+k*4.7,.45,-d/2+2.05)}
    P.build(g)},
  cowork:(g,w,d)=>townBldg(g,w,d,{floors:3,wall:0xf4f1ea,roof:0xe0ddd6,glass:0xbfe3ff,sign:'COWORKING',signBg:'#6b5b4a',signLift:.8}),
  cafe:(g,w,d)=>townBldg(g,w,d,{floors:1,fh:2.9,wall:0xd98b5f,roof:0xb5703f,awning:0xe8564b,sign:'CAFE',signBg:'#8a5a34',signLift:.7,
      extra:(P,w,d,H)=>{P.cyl(.55,.45,.5,14,0xffffff,w*.28,H+.55,0);P.cyl(.4,.4,.1,14,0x6b3f1f,w*.28,H+.82,0)}}),
  resto:(g,w,d)=>townBldg(g,w,d,{floors:2,wall:0xe9b3a8,roof:0xcf9488,awning:0xc0392b,sign:'RESTAURANT',signBg:'#a03a2f',signLift:.6}),
  conv:(g,w,d)=>townBldg(g,w,d,{flatRoof:1,floors:1,fh:3,wall:0xffffff,roof:0xf2f2f2,glass:0xd6f0ff,sign:'24H STORE',signBg:'#2f9e5a',signLift:.5,
      extra:(P,w,d,H,fz)=>{P.box(w-.7,.35,.4,.06,0xe8433b,0,H-.1,fz+.15);P.box(w-.7,.3,.4,.06,0x2f9e5a,0,H-.45,fz+.15)}}),
  lib:(g,w,d)=>townBldg(g,w,d,{floors:2,wall:0xf1e3c8,roof:0xcdbf9f,glass:0xffe9b0,sign:'図書館',signBg:'#6b5b4a',signLift:1.2}),
  dorm:(g,w,d)=>townBldg(g,w,d,{floors:4,fh:2.2,wall:0xe9c9b8,roof:0xcfb2a2,side:0xffffff,sign:'学生寮',signBg:'#9a6b55',signLift:.3}),
  book:(g,w,d)=>townBldg(g,w,d,{floors:1,fh:2.9,wall:0xf3d7dd,roof:0xdcb9c1,awning:0xe38aa0,sign:'書店',signBg:'#8a4a5a',signLift:.7}),
  community:(g,w,d)=>townBldg(g,w,d,{floors:2,wall:0xf6e3c0,roof:0xd9c8a4,glass:0xffe9b0,sign:'コミュニティセンター',signBg:'#c9953a',signLift:1.3}),
  hall:(g,w,d)=>townBldg(g,w,d,{flatRoof:1,floors:2,fh:2.8,wall:0xf0e6d2,roof:0xcdbf9f,sign:'文化ホール',signBg:'#8a6fb0',signLift:1,
      extra:(P,w,d,H,fz)=>{for(let k=0;k<4;k++)P.cyl(.28,.28,H,10,0xffffff,-2.4+k*1.6,.18+H/2,fz+.35);P.box(w-3,.3,1.1,.08,0xfff8ea,0,H+.3,fz+.3)}}),
  shops:(g,w,d)=>{const n=3,sw=w/n;for(let k=0;k<n;k++){const c=new THREE.Group();c.position.x=-w/2+sw*(k+.5);g.add(c);
      townBldg(c,sw-.2,d,{floors:2,fh:2.3,wall:[0xf9c9c9,0xcdeac0,0xfff0b0][k],roof:0xe0d6c4,awning:[0xe8564b,0x3fa05a,0xe0a020][k],sign:['SHOP','BAKERY','FLOWER'][k],signBg:['#d9534f','#3f8f55','#c8901a'][k],signLift:.2})}},
  house:(g,w,d)=>townBldg(g,w,d,{floors:2,fh:2.5,wall:0xf4e8d4,gable:true,roof:0x5a4f78,door:0x6a4a2c,sign:null}),
  onsen:(g,w,d)=>townBldg(g,w,d,{floors:1,fh:3,wall:0xd8b98e,gable:true,roof:0x4a4650,awning:0xc0392b,sign:'ゆ',signBg:'#c0392b',signLift:.5,
      extra:(P,w,d,H,fz)=>{P.box(w-1.4,2.0,.12,.04,0xc0392b,0,2.1,fz+.3)}}),
  clinic:(g,w,d)=>townBldg(g,w,d,{floors:1,fh:3,wall:0xf4f7fb,roof:0xdfe8f3,sign:'クリニック',signBg:'#4a8ad0',signLift:.6,
      extra:(P,w,d,H)=>{P.box(1.1,.3,.3,.05,0xe8433b,0,H+.9,0);P.box(.3,1.1,.3,.05,0xe8433b,0,H+.9,0)}}),
  salon:(g,w,d)=>townBldg(g,w,d,{floors:1,fh:2.9,wall:0xf6e6c8,roof:0xc9786a,gable:true,awning:0xe38aa0,sign:'シニアサロン',signBg:'#b5651d',signLift:.4}),
  light:(g,w,d)=>{const P=new Parts();P.cyl(1.7,2.0,.5,14,0x9a9a9a,0,.25,0);for(let k=0;k<4;k++)P.cyl(1.0-k*.1,1.1-k*.1,1.5,14,k%2?0xe8433b:0xffffff,0,.5+.75+k*1.5,0);
    P.cyl(.9,.9,.5,14,0xffe9a0,0,.5+6.25,0,{},'e');P.cyl(1.2,1.2,.2,14,0x444444,0,7.1,0);P.cyl(.1,.6,.9,10,0xe8433b,0,7.6,0);P.build(g)},
};
function buildTown(){
  const T=TW;
  // ── START と 幼少〜学生期（マス1〜20）──
  areaSign(2,'幼少〜学生期','0〜18歳　マス1〜20','#f08ab0',{sides:[-1,1]});
  townPlace('maternity',8,6,[1,2,3],(g,w,d)=>townBldg(g,w,d,{floors:2,wall:0xfde6ef,roof:0xffc4d8,sign:'産婦人科',signBg:'#f08ab0',door:0xd9788f,signLift:.2,
     extra:(P,w,d,H)=>{P.box(1.4,.36,.36,.06,0xe8433b,0,H+.9,(d-.5)/2);P.box(.36,1.4,.36,.06,0xe8433b,0,H+.9,(d-.5)/2)}}),{offs:[7,9,11]});
  townPlace('kinder',9,6.5,[5,6,7],(g,w,d)=>townBldg(g,w,d,{floors:1,fh:2.8,wall:0xffe0ec,gable:true,roof:0xff9cc0,sign:'ようちえん',signBg:'#ff9cc0',awning:0xffffff,signLift:.2,
     extra:(P,w,d,H)=>{for(let k=0;k<5;k++)P.cyl(.5-k*.07,.5-k*.07,.1,16,[0xff6b6b,0xffb347,0xffe066,0x6fcf6f,0x6ab7ff][k],0,H+2.6,(d-.5)/2+.1,{rx:Math.PI/2})}}));
  townPlace('junior',11,6.5,[11,12,13,14],(g,w,d)=>townBldg(g,w,d,{floors:3,wall:0xf6f0dc,roof:0xdcd6c8,sign:'中学校',signBg:'#5b8bd6',side:0xe2d8bd,signLift:1.2}),{offs:[9,12,15]});
  townPlace('high',11,6.5,[16,17,18,19],(g,w,d)=>townBldg(g,w,d,{floors:3,wall:0xf7e4ea,roof:0xdcd0d4,sign:'高校',signBg:'#b05d7e',side:0xe9cdd6,signLift:1.2}),{offs:[9,12,15]});
  // ── 大学期（Uルート）──
  areaSign('U2','大学期','Uルート（進学したときだけ）','#7a5a9e',{offs:[4.4,5.6]});
  townPlace('library',9,6.5,['U4','U6','U8','U10'],T.lib,{offs:[8,10.5,13]});
  townPlace('dorm',9,6.5,['U8','U10','U5','U9'],T.dorm,{offs:[8,10.5,13]});
  townPlace('ucafe',7,6,['U3','U7','U11'],T.cafe);
  townPlace('ubook',7,6,['U5','U9','U12'],T.book);
  // ── 社会人前半（マス21〜80）──
  areaSign(22,'社会人期','22〜42歳　マス21〜80','#7a6aa8');
  townPlace('station',13,9,[30,34,38,26],T.station,{offs:[9,12,15],pad:2.4});
  townPlace('cowork',8,6,[26,42,48,54],T.cowork);
  townPlace('wcafe',7,6,[28,44,50],T.cafe);
  townPlace('resto',8,6,[32,46,56],T.resto);
  townPlace('conv',8,6,[36,52,58],T.conv);
  // ── 後半戦（マス81〜135）──
  areaSign(92,'後半戦','45〜64歳　マス81〜135','#c9953a');
  townPlace('community',10,6.5,[100,104,108,96],T.community,{offs:[9,12,15]});
  townPlace('hall',10,6.5,[112,116,120,124],T.hall,{offs:[9,12,15],pad:2});
  townPlace('shops',12,6,[96,128,132,102],T.shops,{offs:[8,10.5,13]});
  townPlace('bighouse',9,7.5,[118,126,130,106],T.house,{offs:[9,12,15]});
  // ── 老後（マス136〜150）──
  areaSign(138,'シニアタウン','65〜100歳　マス136〜150','#c0783a');
  townPlace('onsen',10,7.5,[140,143,142,146],T.onsen,{offs:[8,10.5,13]});
  townPlace('clinic',8,6,[137,139,144],T.clinic);
  townPlace('salon',8,6,[141,145,147],T.salon);
  {for(const x0 of [-30,-14,-48,0,-60]){let z=-48;while(z>-90&&islM(x0,z)>7.6)z-=.5;                           // 灯台：北の海岸ぎわ
     const e=prop('lighthouse',x0,z,3.3,()=>{const g=new THREE.Group();g.userData.lifted=1;g.position.set(x0,designH(x0,z),z);TW.light(g,4.5,4.5);worldG.add(g);occ.push({g});return g},[],true);if(e){TOWN.push({kind:'lighthouse',x:x0,z,tid:0});break}}}
}

/* ===== 水辺・崖・小物（改修 C）===== */
function sceneryPond(x,z,rx,rz,y){                                        // 池：石のふち、こい、すいれん
  const g=new THREE.Group();g.userData.lifted=1;g.position.set(x,y,z);
  const w=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.12,36),new THREE.MeshLambertMaterial({color:0x6fc8ee,transparent:true,opacity:.88}));
  w.scale.set(rx,1,rz);w.position.y=.12;w.userData.noLift=1;g.add(w);
  const stone=new THREE.MeshLambertMaterial({color:0xe3dccb});
  for(let i=0;i<30;i++){const a=i/30*6.283,s=new THREE.Mesh(new THREE.SphereGeometry(.55,8,6),stone);s.position.set(Math.cos(a)*(rx+.25),.2,Math.sin(a)*(rz+.25));s.scale.set(1,.7,1);s.userData.noLift=1;g.add(s)}
  const orange=new THREE.MeshLambertMaterial({color:0xff7a2e}),white=new THREE.MeshLambertMaterial({color:0xfff2e0});
  for(let i=0;i<4;i++){const a=i*1.7+.4,k=new THREE.Group(),b=new THREE.Mesh(new THREE.SphereGeometry(.28,8,6),i%2?orange:white);b.scale.set(1.9,.5,.8);const t=new THREE.Mesh(new THREE.ConeGeometry(.2,.4,4),i%2?orange:white);t.rotation.z=Math.PI/2;t.position.x=-.6;k.add(b,t);
    k.position.set(Math.cos(a)*rx*.5,.2,Math.sin(a)*rz*.5);k.rotation.y=-a+1.5;k.traverse(o=>o.userData.noLift=1);g.add(k)}
  for(let i=0;i<5;i++){const a=i*1.3+1,p=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.05,12),new THREE.MeshLambertMaterial({color:0x4fae5c}));p.position.set(Math.cos(a)*rx*.62,.2,Math.sin(a)*rz*.62);p.userData.noLift=1;g.add(p);
    if(i%2){const f=new THREE.Mesh(new THREE.SphereGeometry(.2,8,6),new THREE.MeshLambertMaterial({color:0xff9cc0}));f.position.set(p.position.x,.35,p.position.z);f.userData.noLift=1;g.add(f)}}
  worldG.add(g);return g;
}
function sceneryArchBridge(x,z,y,len,ang){                                 // 赤い太鼓橋
  const g=new THREE.Group();g.userData.lifted=1;const red=new THREE.MeshLambertMaterial({color:0xd9453b}),wd=new THREE.MeshLambertMaterial({color:0xc98a52});
  const N=10;for(let i=0;i<N;i++){const u=i/(N-1),t=(u-.5)*len,h=Math.sin(u*Math.PI)*1.3;const s=new THREE.Mesh(new THREE.BoxGeometry(len/N+.15,.25,2),wd);s.position.set(t,.35+h,0);s.rotation.z=-Math.cos(u*Math.PI)*.55;s.userData.noLift=1;g.add(s);
    if(i%3===0)for(const sd of[-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.9,6),red);p.position.set(t,.85+h,sd*.95);p.userData.noLift=1;g.add(p)}}
  for(const sd of[-1,1]){const r=new THREE.Mesh(new THREE.BoxGeometry(len*.8,.1,.1),red);r.position.set(0,1.45+.55,sd*.95);r.userData.noLift=1;r.scale.y=1;g.add(r)}
  g.position.set(x,y,z);g.rotation.y=ang;worldG.add(g);return g;
}
function sceneryFall(x,zEdge,y0){                                           // 崖から海へ落ちる滝
  const g=new THREE.Group();g.userData.lifted=1;g.position.set(x,0,zEdge);
  const tex=canvasTex(64,256,(c,w,h)=>{c.fillStyle='#bfe9ff';c.fillRect(0,0,w,h);for(let i=0;i<14;i++){c.fillStyle='rgba(255,255,255,.75)';c.fillRect(Math.random()*w,Math.random()*h,3+Math.random()*3,30+Math.random()*60)}});
  const H=y0-SEA_Y+.3,sheet=new THREE.Mesh(new THREE.PlaneGeometry(3.2,H),new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:.92,side:THREE.DoubleSide}));
  sheet.position.set(0,SEA_Y+H/2,.35);sheet.userData.noLift=1;g.add(sheet);
  for(let i=0;i<7;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.6+Math.random()*.4,8,6),new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.9}));f.position.set(-1.5+i*.5,SEA_Y+.2,1.1);f.userData.noLift=1;g.add(f)}
  worldG.add(g);return g;
}
function buildWaterDecor(){
  // 池：島の空き地を探して置く（こいの池 3つ。1つは橋つき）
  const want=[[6.5,4.5,true],[5,3.6,false],[5.5,4,false]],used=[];let nPond=0;
  for(const [rx,rz,bridge] of want){
    for(let t=0;t<400&&!used[nPond];t++){
      const x=R_(-80,84),z=R_(-70,52),r=Math.max(rx,rz)+2.2;
      if(!okProp(x,z,r,[],false))continue;
      if(used.some(u=>Math.hypot(u.x-x,u.z-z)<40))continue;
      let ok=true;for(let i=-3;i<=3&&ok;i++)for(let j=-3;j<=3;j++)if(Math.abs(designH(x+i*rx/3,z+j*rz/3)-designH(x,z))>.35){ok=false;break}
      if(!ok)continue;
      const y=designH(x,z);
      const e=prop('sc_pond',x,z,r,()=>{const g=sceneryPond(x,z,rx,rz,y);if(bridge)sceneryArchBridge(x,z,y+.1,rx*2+1.2,0);return g},[],false);
      if(e){used[nPond]={x,z};nPond++;break}
    }
  }
  // 崖の滝：島の南の縁に、池からの小川をつけて
  for(let t=0;t<60;t++){
    const x=R_(-60,70);let z=44;while(z<80&&islM(x,z)>-2.4)z+=.5;
    if(z>=80)continue;
    const zp=z-12;if(!okProp(x,zp,3.9,[],true))continue;
    const y=designH(x,zp);
    const e=prop('sc_fall',x,zp,3.9,()=>{const g=new THREE.Group();
      const yp=designH(x,zp);sceneryPond(x,zp,3.6,2.6,yp);
      const st=new THREE.Mesh(new THREE.BoxGeometry(2.2,.1,z-zp-2.6),new THREE.MeshLambertMaterial({color:0x6fc8ee}));st.position.set(x,yp+.14,(zp+2.6+z)/2);st.userData.noLift=1;worldG.add(st);
      sceneryFall(x,z,y);return g},[],true);
    if(e)break;
  }
  // 小物：低木と花は、ばらまかずに「花壇のかたまり」にする（InstancedMesh）
  const bush=[],flw=[],CL=[];
  for(let t=0;t<3000&&CL.length<44;t++){
    const x=R_(-88,90),z=R_(-76,58);
    if(!okProp(x,z,2.4,[],false)||CL.some(c=>Math.hypot(c[0]-x,c[1]-z)<9))continue;
    reg('bush',x,z,2.4,{gap:0,deco:true});CL.push([x,z]);
    bush.push([x,designH(x,z),z,R_(1,1.35)]);
    for(let k=0;k<5;k++){const a=k*1.26+Math.random()*.4,d=1.5+Math.random()*.7;flw.push([x+Math.cos(a)*d,designH(x+Math.cos(a)*d,z+Math.sin(a)*d),z+Math.sin(a)*d,k%5])}
    if(Math.random()<.6){const a=Math.random()*6.28;bush.push([x+Math.cos(a)*1.9,designH(x,z),z+Math.sin(a)*1.9,R_(.7,.95)])}
  }
  const IM=(geo,mat,n)=>{const m=new THREE.InstancedMesh(geo,mat,n);m.userData.noLift=1;worldG.add(m);return m},M4=new THREE.Matrix4(),C=new THREE.Color();
  const B=IM(new THREE.SphereGeometry(.85,10,8),new THREE.MeshLambertMaterial({color:0xffffff}),bush.length);
  bush.forEach((b,i)=>{M4.makeScale(b[3],b[3]*.85,b[3]);M4.setPosition(b[0],b[1]+.55*b[3],b[2]);B.setMatrixAt(i,M4);B.setColorAt(i,C.setHex([0x6dbf6a,0x7ccb73,0x5fb464][i%3]))});
  const F=IM(new THREE.SphereGeometry(.3,8,6),new THREE.MeshLambertMaterial({color:0xffffff}),flw.length*3);
  flw.forEach((f,i)=>{for(let k=0;k<3;k++){const a=k*2.1+i,d=.35;M4.makeScale(1,1,1);M4.setPosition(f[0]+Math.cos(a)*d,f[1]+.35,f[2]+Math.sin(a)*d);F.setMatrixAt(i*3+k,M4);F.setColorAt(i*3+k,C.setHex([0xff7fae,0xffc83a,0xffffff,0xa98bff,0xff8a5b][(f[3]+Math.floor(i/5))%5]))}});
  B.instanceColor.needsUpdate=F.instanceColor.needsUpdate=true;
  window.__scenery={pond:nPond,bush:bush.length,flw:flw.length};
}

/* ===== 空き地の使い道（改修フェーズ3）：駐車場・バス停・ループ内のテーマ ===== */
function sceneryCar(x,z,y,rot,col){
  const P=new Parts();P.box(2.0,.7,3.6,.25,col,0,.55,0);P.box(1.7,.6,1.9,.22,0xcfeaff,0,1.1,-.1,{},'g');P.cyl(.34,.34,.3,10,0x333333,-1.0,.34,1.1,{rz:Math.PI/2});P.cyl(.34,.34,.3,10,0x333333,1.0,.34,1.1,{rz:Math.PI/2});P.cyl(.34,.34,.3,10,0x333333,-1.0,.34,-1.1,{rz:Math.PI/2});P.cyl(.34,.34,.3,10,0x333333,1.0,.34,-1.1,{rz:Math.PI/2});
  const g=P.build(worldG);g.position.set(x,y,z);g.rotation.y=rot;g.userData.lifted=1;return g;
}
function sceneryField(x,z,y,r){                                                   // 畑：うねと作物
  const P=new Parts();P.box(r*2,.25,r*1.6,.1,0xb98a5a,0,.12,0);
  for(let i=-2;i<=2;i++){P.box(r*1.8,.22,.55,.1,0x8b5e34,0,.35,i*(r*.3));for(let k=-3;k<=3;k++)P.sph(.28,[0x5fbf5a,0xe8a33a,0xe05a4a][(i+k+9)%3],k*r*.27,.62,i*(r*.3))}
  const g=P.build(worldG);g.position.set(x,y,z);g.userData.lifted=1;return g;
}
function sceneryTennis(x,z,y,r){
  const P=new Parts();P.box(r*2,.2,r*1.2,.08,0x5aa06a,0,.1,0);P.box(r*1.8,.02,.12,.0,0xffffff,0,.22,0);P.box(.12,.02,r*1.0,.0,0xffffff,0,.22,0);P.box(r*1.8,.02,.1,.0,0xffffff,0,.22,r*.5);P.box(r*1.8,.02,.1,.0,0xffffff,0,.22,-r*.5);
  P.box(.12,.9,r*1.0,.04,0xffffff,0,.65,0);P.cyl(.1,.1,1.3,6,0x888888,0,.8,r*.55);P.cyl(.1,.1,1.3,6,0x888888,0,.8,-r*.55);
  const g=P.build(worldG);g.position.set(x,y,z);g.userData.lifted=1;return g;
}
function sceneryFlowerField(x,z,y,r){
  const P=new Parts();P.cyl(r,r+.2,.2,28,0x7cc572,0,.1,0);
  for(let i=0;i<46;i++){const a=i*2.4,d=Math.sqrt(i/46)*(r-.5);P.sph(.3,[0xff7fae,0xffc83a,0xffffff,0xa98bff][i%4],Math.cos(a)*d,.45,Math.sin(a)*d)}
  const g=P.build(worldG);g.position.set(x,y,z);g.userData.lifted=1;return g;
}
function sceneryBusStop(x,z,y,rot){
  const P=new Parts();P.box(3.2,.14,1.3,.05,0xe9e2d2,0,2.35,0);P.cyl(.07,.07,2.3,6,0xffffff,-1.4,1.2,-.5);P.cyl(.07,.07,2.3,6,0xffffff,1.4,1.2,-.5);P.box(3,.1,.12,.03,0xe9e2d2,0,.22,-.55);P.box(2.6,1.1,.08,.03,0xcfeaff,0,1.3,-.62,{},'g');P.box(.8,.5,.1,.04,0x3f9bd6,0,2.0,.1);
  const g=P.build(worldG);g.position.set(x,y,z);g.rotation.y=rot;g.userData.lifted=1;return g;
}
function buildFill(){
  // ループの内側：1つずつ別のテーマ
  const themes=[['field',sceneryField,2.6],['tennis',sceneryTennis,2.8],['flower',sceneryFlowerField,2.4],['field',sceneryField,2.6],['flower',sceneryFlowerField,2.4],['tennis',sceneryTennis,2.8]];let k=0;
  for(const pre of ['W','S','R','D','C','G']){const ch=(RIB.chains[pre]||[]).filter(id=>POS[id]);if(ch.length<6)continue;
    let cx=0,cz=0;ch.forEach(id=>{cx+=POS[id].x;cz+=POS[id].z});cx/=ch.length;cz/=ch.length;
    const [nm,fn,r]=themes[k++%themes.length];
    const poly=ch.map(id=>[POS[id].x,POS[id].z]),inside=(x,z)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const A=poly[i],B=poly[j];if((A[1]>z)!==(B[1]>z)&&x<(B[0]-A[0])*(z-A[1])/(B[1]-A[1])+A[0])c=!c}return c};
    let best=null;for(let dx=-10;dx<=10;dx+=1)for(let dz=-10;dz<=10;dz+=1){const x=cx+dx,z=cz+dz;if(!inside(x,z))continue;let md=1e9;for(const q of allPts)md=Math.min(md,Math.hypot(q.x-x,q.z-z));if(!best||md>best[0])best=[md,x,z]}
    if(best&&best[0]>r+2.3){const [,x,z]=best;const ign=placed.filter(q=>q.deco&&q.g&&!q.res&&Math.hypot(q.x-x,q.z-z)<r+.3+q.r+.3);
      ign.forEach(q=>{q.g.visible=false;q.removed=true;q.r=.01});                                    // 中央にあった小さな飾りは、どける
      prop('fill_'+nm,x,z,r+.3,()=>fn(x,z,designH(x,z),r),[],true)}}
  // 交番・留置所のとなり：駐車場（白線とクルマ）とバス停
  {const cols=[0xff8a8a,0x7fb8ff,0xffe07a,0xffffff,0x8fd99a];let n=0;
   for(const [x0,z0] of [[28,-14],[28,-6],[26,2],[30,-10],[24,-17]]){
     if(n>=2)break;
     let ok=true;for(let i=0;i<4;i++)if(!okProp(x0,z0+i*2.7,1.7,[],true)){ok=false;break}
     if(!ok)continue;
     const y=designH(x0,z0);{const P=new Parts();P.box(6.8,.12,11.5,.05,0x8d8f96,0,.06,z0+4-z0);P.build(worldG).position.set(x0,y,z0+4);worldG.children[worldG.children.length-1].userData.lifted=1}
     for(let i=0;i<4;i++){reg('fill_car',x0,z0+i*2.7,1.7,{gap:0,deco:true});if(i!==2)sceneryCar(x0-1.6,z0+i*2.7,y+.1,Math.PI/2,cols[(i+n)%5]);{const P=new Parts();P.box(.14,.02,2.2,0,0xffffff,x0,0,0);}}
     n++}
   for(const [x,z,r] of [[22,-20,0],[34,-18,0],[8,-20,0]]){const e=prop('fill_bus',x,z,2.4,()=>sceneryBusStop(x,z,designH(x,z),r),[],true);if(e)break}}
}

/* 波打ち際：島のまわりに、白い泡の帯（改修フェーズ4） */
function buildFoam(){
  const P=islPoly(),N=P.length;let cx=0,cz=0;P.forEach(q=>{cx+=q[0];cz+=q[1]});cx/=N;cz/=N;
  const pos=[],uv=[],idx=[],d1=2.4,d2=4.6;
  for(let i=0;i<N;i++){const a=P[(i-1+N)%N],b=P[(i+1)%N],p=P[i];let nx=b[1]-a[1],nz=-(b[0]-a[0]);const L=Math.hypot(nx,nz)||1;nx/=L;nz/=L;if(nx*(p[0]-cx)+nz*(p[1]-cz)<0){nx=-nx;nz=-nz}
    const w=1+.25*Math.sin(i*.7);pos.push(p[0]+nx*d1,SEA_Y+.08,p[1]+nz*d1,p[0]+nx*d2*w,SEA_Y+.08,p[1]+nz*d2*w);uv.push(i/6,0,i/6,1)}
  for(let i=0;i<N;i++){const j=(i+1)%N,a=i*2,b=a+1,c=j*2,d=c+1;idx.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
  const t=canvasTex(256,32,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.35,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gr;c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.9)';for(let k=0;k<26;k++)c.fillRect(k*10+Math.random()*4,2+Math.random()*4,6,2)});
  t.wrapS=THREE.RepeatWrapping;
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.userData.noLift=1;m.userData.flat=1;m.renderOrder=2;worldG.add(m);
}

/* ===== 桟橋と小舟、屋台、鳥（改修フェーズ4） ===== */
const BIRDS=[];
function buildPier(){
  for(const x0 of [-46,-30,-60,-14,10]){
    let z=40;while(z<90&&islM(x0,z)>-2.4)z+=.5;if(z>=90)continue;
    const y=designH(x0,z-2),L=11,P=new Parts();
    P.box(3.2,.3,L,.08,0xc9955a,0,0,L/2-3);
    for(let k=0;k<5;k++)for(const sd of[-1,1]){P.box(.35,y-SEA_Y+.6,.35,.06,0x8a5a34,sd*1.45,-(y-SEA_Y)/2-.1,k*2.4-1)}
    P.box(3.5,.18,.5,.05,0xd9a96a,0,.12,-2.8);
    const g=P.build(worldG);g.position.set(x0,y-.1,z-1);g.userData.lifted=1;
    const b=sailboat(x0+4.2,z+9,.4);if(b){b.userData.lifted=1}
    for(const sd of [1,-1]){const lamp=new Parts();lamp.cyl(.1,.1,1.6,6,0x444444,0,.8,0);lamp.sph(.28,0xfff2b0,0,1.7,0,{},'e');const lg=lamp.build(worldG);lg.position.set(x0+sd*1.5,y-.1,z+L-4.5);lg.userData.lifted=1}
    return true}
}
function buildStalls(){                                                         // ルーレット広場のまわりの屋台（日よけ付き）
  const cols=[0xe8564b,0x4aa3df,0xf2b134,0x5fb464];let n=0;
  for(let k=0;k<8&&n<4;k++){const a=k/8*6.283+.4,r=17,x=Math.cos(a)*r,z=-8+Math.sin(a)*r;
    const e=prop('stall',x,z,1.9,()=>{const P=new Parts(),c=cols[n%4];P.box(2.6,1.0,1.4,.1,0xf1d9aa,0,.5,0);P.box(2.9,.14,1.8,.05,c,0,2.2,.1,{rx:.2});P.box(2.9,.14,1.8,.05,0xffffff,.0,2.12,.1,{rx:.2});P.cyl(.06,.06,2.1,6,0xffffff,-1.3,1.05,.7);P.cyl(.06,.06,2.1,6,0xffffff,1.3,1.05,.7);P.sph(.28,[0xffd25a,0xff8fb8,0x9ad2ff][n%3],-.6,1.2,0);P.sph(.28,[0xff8fb8,0x9ad2ff,0xffd25a][n%3],.5,1.2,0);
      const g=P.build(worldG);g.position.set(x,designH(x,z),z);g.rotation.y=Math.atan2(-x,-(z+8));g.userData.lifted=1;return g},[],true);if(e)n++}
}
function buildBirds(){
  for(let i=0;i<7;i++){const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide});
    const w1=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.5),m),w2=w1.clone();w1.position.x=-.7;w2.position.x=.7;g.add(w1,w2);g.userData={w1,w2,a:Math.random()*6.28,r:60+Math.random()*50,h:26+Math.random()*14,sp:.12+Math.random()*.1,ph:Math.random()*6};g.userData.cx=-6+Math.random()*10;g.userData.cz=-8+Math.random()*10;g.userData.noLift=1;g.userData.lifted=1;scene.add(g);BIRDS.push(g)}
}
function birdsTick(dt,tm){
  BIRDS.forEach(b=>{const u=b.userData;u.a+=u.sp*dt;b.position.set(u.cx+Math.cos(u.a)*u.r,u.h+Math.sin(u.a*3)*1.5,u.cz+Math.sin(u.a)*u.r*.7);b.rotation.y=-u.a;const f=Math.sin(tm*8+u.ph)*.5;u.w1.rotation.z=f;u.w2.rotation.z=-f;b.visible=!Cam.is2D})
}
