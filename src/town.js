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
  const P=new Parts(),F=o.floors||1,fh=o.fh||2.3,H=F*fh,wall=o.wall||0xfff0d0,gl=o.glass||0x9ad2ff;
  P.box(w,.18,d,.06,0xdad4c6,0,.09,0);                                              // 土台
  P.box(w-.5,H,d-.5,.25,wall,0,.18+H/2,0);
  if(o.flat!==false&&!o.gable){P.box(w-.1,.28,d-.1,.1,o.roof||0xe9e2d2,0,.18+H+.14,0);P.box(w-.9,.5,d-.9,.15,o.roof2||0xdcd6c8,-w*.12,.18+H+.5,-d*.1)}
  if(o.gable)P.roof(d-.2,Math.min(2.4,w*.28),w+.2,o.roof||0xe8564b,0,.18+H,0,{ry:Math.PI/2});
  const fz=(d-.5)/2+.03,cols=Math.max(2,Math.floor((w-1.6)/2));
  for(let f=0;f<F;f++)for(let k=0;k<cols;k++){
    const x=(k-(cols-1)/2)*((w-1.8)/cols),y=.18+f*fh+fh*.58;
    if(f===0&&Math.abs(x)<1.1)continue;                                             // 入口の分、1階の窓をあける
    P.box(.95,1.05,.1,.05,0xffffff,x,y,fz);P.box(.78,.88,.12,.04,gl,x,y,fz+.02,{},'g');P.box(.05,.88,.14,.01,0xffffff,x,y,fz+.03);
  }
  P.box(1.7,1.7,.12,.08,o.door||0x8a5a34,0,.18+.85,fz+.02);                         // 入口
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
  for(const off of (o.offs||[8,10.5,13,16]).concat(o.offs?[]:[19,23]))for(const sd of sides){
    const cx=p.x-h.z*sd*off,cz=p.z+h.x*sd*off;
    const s=nearRect(cx,cz,{kind,w:w+.8,d:d+.8,gap:o.gap??1,rim:o.rim??1.5,mg:o.mg??.3,tol:o.tol??.8},o.maxd??7);
    if(!s)continue;
    let hmax=-9,hmin=9;const ww=s.fx?d:w,dd=s.fx?w:d;
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const y=designH(s.x+i/2*ww/2,s.z+j/2*dd/2);hmax=Math.max(hmax,y);hmin=Math.min(hmin,y)}
    const g=new THREE.Group();g.position.set(s.x,hmax,s.z);g.rotation.y=Math.atan2(s.fx,s.fz);worldG.add(g);
    {const P=new Parts(),df=hmax-hmin+.35;P.box(w-.2,df,d-.2,.08,0xdad4c6,0,-df/2+.02,0);P.build(g)}                   // 坂のぶんをうめる土台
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
    const e=prop('sign',x,z,1.7,()=>{
      const g=new THREE.Group();g.position.set(x,designH(x,z),z);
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
  const g=new THREE.Group();g.position.set(p.x,designH(p.x,p.z)+LAT.T,p.z);g.rotation.y=Math.atan2(-h.x,-h.z);
  const P=new Parts(),hw=LAT.W/2+.8;
  P.box(.7,4.4,.7,.2,0xfff0e0,-hw,2.2,0);P.box(.7,4.4,.7,.2,0xfff0e0,hw,2.2,0);P.box(hw*2+1,.5,.8,.2,0xffe0e8,0,4.5,0);
  P.build(g);
  const m=signMesh(hw*2+.4,sub?1.9:1.3,title,sub,{bg,fs:98,sfs:48});m.position.set(0,5.7,.45);g.add(m);
  worldG.add(g);return g;
}

/* ===== 年代ごとの街 ===== */
const TW={                                                              // 建物の見本（色・屋根・看板）
  station:(g,w,d)=>{const inner=new THREE.Group();inner.position.z=2.2;g.add(inner);
    townBldg(inner,w,d-4.4,{floors:2,wall:0xf3ecdd,roof:0xd7e8f5,sign:'中央駅',signBg:'#3f6fb5',signLift:1.4,
      extra:(P,w,d,H)=>{P.cyl(d/2-.2,d/2-.2,w-.6,14,0xcfe6f7,0,H+.2,0,{rz:Math.PI/2,ry:0},'g')}});
    const P=new Parts();P.box(w-1,.12,.9,.03,0x8a8a92,0,.12,-d/2+2.6);P.box(w-1,.12,.9,.03,0x8a8a92,0,.12,-d/2+1.5);
    for(let k=0;k<3;k++){P.box(4.4,1.8,1.3,.3,k?0xf4f4f4:0xe8433b,-w/2+3.2+k*4.7,1.1,-d/2+2.05);P.box(4.0,.55,1.34,.1,0x9ad2ff,-w/2+3.2+k*4.7,1.5,-d/2+2.05,{},'g');P.box(4.42,.3,1.32,.1,0x3f6fb5,-w/2+3.2+k*4.7,.45,-d/2+2.05)}
    P.build(g)},
  cowork:(g,w,d)=>townBldg(g,w,d,{floors:3,wall:0xf4f1ea,roof:0xe0ddd6,glass:0xbfe3ff,sign:'COWORKING',signBg:'#6b5b4a',signLift:.8}),
  cafe:(g,w,d)=>townBldg(g,w,d,{floors:1,fh:2.9,wall:0xd98b5f,roof:0xb5703f,awning:0xe8564b,sign:'CAFE',signBg:'#8a5a34',signLift:.7,
      extra:(P,w,d,H)=>{P.cyl(.55,.45,.5,14,0xffffff,w*.28,H+.55,0);P.cyl(.4,.4,.1,14,0x6b3f1f,w*.28,H+.82,0)}}),
  resto:(g,w,d)=>townBldg(g,w,d,{floors:2,wall:0xe9b3a8,roof:0xcf9488,awning:0xc0392b,sign:'RESTAURANT',signBg:'#a03a2f',signLift:.6}),
  conv:(g,w,d)=>townBldg(g,w,d,{floors:1,fh:3,wall:0xffffff,roof:0xf2f2f2,glass:0xd6f0ff,sign:'24H STORE',signBg:'#2f9e5a',signLift:.5,
      extra:(P,w,d,H,fz)=>{P.box(w-.7,.35,.4,.06,0xe8433b,0,H-.1,fz+.15);P.box(w-.7,.3,.4,.06,0x2f9e5a,0,H-.45,fz+.15)}}),
  lib:(g,w,d)=>townBldg(g,w,d,{floors:2,wall:0xf1e3c8,roof:0xcdbf9f,glass:0xffe9b0,sign:'図書館',signBg:'#6b5b4a',signLift:1.2}),
  dorm:(g,w,d)=>townBldg(g,w,d,{floors:4,fh:2.2,wall:0xe9c9b8,roof:0xcfb2a2,side:0xffffff,sign:'学生寮',signBg:'#9a6b55',signLift:.3}),
  book:(g,w,d)=>townBldg(g,w,d,{floors:1,fh:2.9,wall:0xf3d7dd,roof:0xdcb9c1,awning:0xe38aa0,sign:'書店',signBg:'#8a4a5a',signLift:.7}),
  community:(g,w,d)=>townBldg(g,w,d,{floors:2,wall:0xf6e3c0,roof:0xd9c8a4,glass:0xffe9b0,sign:'コミュニティセンター',signBg:'#c9953a',signLift:1.3}),
  hall:(g,w,d)=>townBldg(g,w,d,{floors:2,fh:2.8,wall:0xf0e6d2,roof:0xcdbf9f,sign:'文化ホール',signBg:'#8a6fb0',signLift:1,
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
  townPlace('station',13,9,[30,34,38,26],T.station,{offs:[9,12,15]});
  townPlace('cowork',8,6,[26,42,48,54],T.cowork);
  townPlace('wcafe',7,6,[28,44,50],T.cafe);
  townPlace('resto',8,6,[32,46,56],T.resto);
  townPlace('conv',8,6,[36,52,58],T.conv);
  // ── 後半戦（マス81〜135）──
  areaSign(92,'後半戦','45〜64歳　マス81〜135','#c9953a');
  townPlace('community',10,6.5,[100,104,108,96],T.community,{offs:[9,12,15]});
  townPlace('hall',10,6.5,[112,116,120,124],T.hall,{offs:[9,12,15]});
  townPlace('shops',12,6,[96,128,132,102],T.shops,{offs:[8,10.5,13]});
  townPlace('bighouse',9,7.5,[118,126,130,106],T.house,{offs:[9,12,15]});
  // ── 老後（マス136〜150）──
  areaSign(138,'シニアタウン','65〜100歳　マス136〜150','#c0783a');
  townPlace('onsen',10,7.5,[140,143,142,146],T.onsen,{offs:[8,10.5,13]});
  townPlace('clinic',8,6,[137,139,144],T.clinic);
  townPlace('salon',8,6,[141,145,147],T.salon);
  townPlace('lighthouse',4.5,4.5,[133,142,146,148],T.light,{offs:[6,8,10]});
}
