// ===== 3D ワールド（後半）：背景・ルーレット・銀行・車・人形・お札・カメラ =====
const BANK_POS=new V3(-19,0,-8),ROUL_POS=new V3(0,0,-8);
const POLICE_POS=new V3(19,0,-14),JAIL_POS=new V3(19,0,-2),PATROL_HOME=new V3(11,0,-14),JAIL_GATE=new V3(12,0,-2);
const DFAC=id=>DM&&DESIGN.facilities.find(o=>o.id===id);
if(DM){const pl=DFAC('plaza'),bk=DFAC('bank1'),po=DFAC('police');   // 中心部は設計図の位置へ
  ROUL_POS.set(pl.x,0,pl.z);BANK_POS.set(bk.x,0,bk.z);POLICE_POS.set(po.x,0,po.z);JAIL_POS.set(po.x,0,po.z-15);PATROL_HOME.set(po.x-8,0,po.z-14);JAIL_GATE.set(po.x-7,0,po.z-15)}
let patrol=null;
const RAINBOW=[0xff3b3b,0xff8a1f,0xffd21f,0xa6e22e,0x2fd36f,0x1fd0d6,0x2f8cff,0x5b5bff,0x9b4dff,0xff4fb0];
const Roul={free:false,speed:0,max:8,last:-1};
const occ=[];
const sway=[],clouds=[],placed=[],cars={},houseSlots=[];
const chSquares=[[],[],[],[],[],[]],allPts=[];
let roulCloud=null,roulDisc=null,bankDoor=null,bankCoin=null,bubbleSpr=null,confetti=[];

/* ---------- 背景パーツ ---------- */
function winTex(col){
  return G_('win'+col,()=>canvasTex(64,128,(ctx,w,h)=>{
    ctx.fillStyle=hex(col);ctx.fillRect(0,0,w,h);
    for(let y=6;y<h-6;y+=20)for(let x=6;x<w-6;x+=18){ctx.fillStyle=(x*y)%3?'#cfeaff':'#ffe9a0';ctx.fillRect(x,y,10,12)}
  }));
}
/* ---------- 木：不揃いな葉のかたまりを重ねる／針葉樹は段々の枝 ---------- */
const hash3=(x,y,z,sd)=>{const n=Math.sin(x*12.9898+y*78.233+z*37.719+sd*4.1)*43758.5453;return n-Math.floor(n)};
function blobGeo(i){return G_('blob'+i,()=>{                  // でこぼこした葉のかたまり（4種類を使い回す）
  const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position;
  for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k),f=.84+hash3(Math.round(x*50),Math.round(y*50),Math.round(z*50),i)*.32;p.setXYZ(k,x*f,y*f*.9,z*f)}
  g.computeVertexNormals();return g})}
function tierGeo(i){return G_('tier'+i,()=>{                  // 針葉樹の枝の段（すそが不揃いに垂れる）
  const g=new THREE.ConeGeometry(1,1,11,2),p=g.attributes.position;
  for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k);if(y<.45){const f=.86+hash3(Math.round(x*40),0,Math.round(z*40),i)*.3;p.setXYZ(k,x*f,y-(y<-.4?hash3(Math.round(x*40),1,Math.round(z*40),i)*.16:0),z*f)}}
  g.computeVertexNormals();return g})}
const leafMat=c=>mat(c,12,{flatShading:true});
const shade=(c,k)=>new THREE.Color(c).multiplyScalar(k).getHex();
function tree(x,z,kind,s=1){                                 // ミニチュアの木：やわらかい角丸ブロックを重ねた葉
  const P=new Parts(),g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);g.rotation.y=Math.random()*6.28;
  const blk=(sz,cx,cy,cz,col,r=.42,sy=.88)=>P.box(sz,sz*sy,sz,sz*r,col,cx,cy,cz,{ry:Math.random()*1.5,v:.1});
  const trunk=()=>{P.box(.55,1.9,.55,.2,0x8f5d38,0,.95,0);P.box(.95,.28,.95,.3,0x8f5d38,0,.12,0)};
  const crown=(cols)=>{
    blk(2.9,0,3.0,0,cols[0]);blk(1.8,0,4.5,0,cols[3]);
    const n=5;for(let i=0;i<n;i++){const a=i/n*6.28+Math.random()*.6,d=1.15+Math.random()*.25;blk(1.45+Math.random()*.4,Math.cos(a)*d,2.45+Math.random()*1.1,Math.sin(a)*d,cols[1+rnd(3)])}
  };
  if(kind==='pine'){
    trunk();const cs=[0x2c9457,0x34a362,0x3fb26c,0x4cc27a,0x62d48c];
    [[3.2,2.2],[2.6,3.15],[2.05,4.05],[1.5,4.85],[.95,5.5]].forEach((t,i)=>blk(t[0],0,t[1],0,cs[i],.3,.7));
  }
  else if(kind==='sakura'){
    trunk();const pk=[0xffb3cf,0xffc4da,0xffa3c4,0xffd5e4,0xff98bc];
    blk(2.3,0,3.15,0,pk[0],.4);
    for(let i=0;i<20;i++){const th=Math.random()*6.28,ph=Math.acos(Math.random()*1.7-.85),R=1.2+Math.random()*.35,sz=.7+Math.random()*.45;
      P.box(sz,sz,sz,sz*.38,pk[rnd(5)],Math.sin(ph)*Math.cos(th)*R,3.25+Math.cos(ph)*R*.85,Math.sin(ph)*Math.sin(th)*R,{ry:Math.random()*1.5,v:.06})}
    for(let i=0;i<7;i++){const a=Math.random()*6.28,d=1.2+Math.random()*.8;P.box(.34,.08,.34,.1,0xffc4da,Math.cos(a)*d,.05,Math.sin(a)*d,{ry:a})}   // 地面に落ちた花びら
  }
  else if(kind==='autumn'){trunk();crown([[0xe8602a,0xf28a2e,0xffb43a,0xffd24a],[0xd0402c,0xe8632b,0xf2883d,0xffa84a],[0xe0a622,0xf0b82b,0xffc933,0xffdc5e]][rnd(3)])}
  else if(kind==='palm'){
    let px=0,py=0;for(let i=0;i<6;i++){P.cyl(.17,.22,.68,8,i%2?0xc9985c:0xb98a52,px,py+.32,0,{rz:-.06*i});px+=.07*i*.5;py+=.6}
    const tx=px,ty=py+.3;
    for(let i=0;i<8;i++){const a=i*Math.PI/4;P.box(2.3,.12,.62,.1,i%2?0x35b562:0x44cc72,tx+Math.cos(a)*1.0,ty-.15,-Math.sin(a)*1.0,{ry:a,rz:-.42-(i%2)*.18})}
    P.box(.6,.35,.6,.16,0x44cc72,tx,ty+.1,0);[[.25,-.25,.1],[-.2,-.3,.15],[0,-.3,-.25]].forEach(q=>P.sph(.19,0x7a5232,tx+q[0],ty+q[1],q[2]));
  }
  else{trunk();crown(TOY.leaf)}
  P.build(g);g.userData.ph=Math.random()*6;sway.push(g);worldG.add(g);occ.push({g});
  if(kind==='sakura')glbSwap(g,'cherry_blossom',{s:.9});
  else if(kind==='autumn'){const hh=[.03,.07,.11][rnd(3)];glbSwap(g,'tree',{s:1.1,tint:autumnTint(hh),tkey:'a'+hh})}
  else if(kind!=='pine'&&kind!=='palm')glbSwap(g,'tree',{s:1.1});
  return g;
}
function houseSmall(x,z,wall,roof,s=1,rot=0,gn=null){                 // おうち：角丸の壁・厚みのある屋根・えんとつ・玄関・窓のお花・さく・ポスト
  const P=new Parts(),g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;g.scale.setScalar(s);
  const W=0xffffff,ro=shade(roof,.82),stone=0xd2ccbe;
  P.box(3.3,.22,2.9,.08,stone,0,.11,0);
  P.box(3,2,2.6,.22,wall,0,1.2,0,{v:.03});P.box(3.06,.2,2.66,.07,shade(wall,.88),0,.3,0);
  P.roof(2.95,1.45,3.75,roof,0,2.1,0,{ry:Math.PI/2});P.roof(2.4,1.1,3.55,ro,0,2.14,0,{ry:Math.PI/2});   // 屋根は2枚重ねで厚みを出す
  P.roof(3.15,1.55,3.9,shade(roof,.95),0,2.04,0,{ry:Math.PI/2,sy:.18,sz:1});
  P.box(3.95,.12,.28,.05,shade(roof,.75),0,3.62,0);
  P.box(.46,1.05,.46,.07,0xc8674a,.95,3.1,.35);P.box(.62,.13,.62,.05,0x9a4a38,.95,3.66,.35);P.box(.3,.06,.3,.02,0x3a2a2a,.95,3.74,.35);
  P.box(.9,1.35,.14,.06,W,0,.88,1.3);P.box(.64,1.12,.14,.05,0xa8613a,0,.78,1.34);P.sph(.05,0xffd23f,.2,.8,1.43);P.box(1.15,.14,.5,.05,stone,0,.14,1.62);
  P.box(1.25,.12,.62,.04,ro,0,1.62,1.5,{rx:.22});
  [-1,1].forEach(sd=>{const wx=sd*.98;
    P.box(.78,.74,.12,.06,W,wx,1.4,1.3);P.box(.56,.54,.14,.04,0xa9dcff,wx,1.4,1.32,{},'g');P.box(.05,.56,.16,.01,W,wx,1.4,1.33);P.box(.58,.05,.16,.01,W,wx,1.4,1.33);
    P.box(.9,.18,.26,.06,0xa8613a,wx,.98,1.4);[-.25,0,.25].forEach((o,k)=>P.sph(.1,[0xff6b9d,0xffd23f,0xff8a4f][k],wx+o,1.14,1.42,{v:.1}));
  });
  P.box(.7,.62,.7,.26,0x5cc94c,-1.75,.36,1.55,{v:.1});P.sph(.1,0xff6b9d,-1.75,.7,1.9);P.sph(.1,0xffd23f,-1.55,.74,1.85);
  for(let i=-5;i<=5;i++){if(Math.abs(i*.36)<.55)continue;P.box(.2,.78,.07,.03,0xfff6e8,i*.36,.4,2.5)}
  [[-1.2,1.3],[1.2,1.3]].forEach(a=>{P.box(1.3,.09,.06,.02,0xfff6e8,a[0]*(1.07),.3,2.5,{sx:a[1]/1.3});P.box(1.3,.09,.06,.02,0xfff6e8,a[0]*1.07,.62,2.5,{sx:a[1]/1.3})});
  P.box(.15,.9,.15,.04,0x8a6a4a,1.95,.45,2.35);P.box(.5,.4,.36,.15,0xe8433b,1.95,1.0,2.35);
  P.build(g);worldG.add(g);occ.push({g});glbSwap(g,gn||HOUSE_GLB[houseN++%6],{r:3.85,face:true});return g;
}
function building(x,z,w,h,d,col,i=0,go=null){                        // オフィスビル：窓わくの壁・ふちどり・1階のお店・屋上の設備。形は4種類
  const g=new THREE.Group();g.position.set(x,0,z);
  const P=new Parts(),cw=Math.max(2,Math.round(w/1.5)),cd=Math.max(2,Math.round(d/1.5)),rows=Math.max(3,Math.round(h/1.6));
  const tex={w:facadeTex(col,cw,rows),d:facadeTex(col,cd,rows),t:facadeTex(col,1,1)},mk=t=>new THREE.MeshPhongMaterial({map:t,shininess:10,specular:0x222222});
  const ms=[mk(tex.d),mk(tex.d),new THREE.MeshPhongMaterial({color:0xffffff,shininess:6}),new THREE.MeshPhongMaterial({color:0xffffff}),mk(tex.w),mk(tex.w)];
  const body=(bw,bh,bd,bx,by,bz,tx)=>{
    const t1=facadeTex(col,Math.max(2,Math.round(bw/1.5)),Math.max(2,Math.round(bh/1.6))),t2=facadeTex(col,Math.max(2,Math.round(bd/1.5)),Math.max(2,Math.round(bh/1.6)));
    const a=[mk(t2),mk(t2),new THREE.MeshPhongMaterial({color:0xffffff}),new THREE.MeshPhongMaterial({color:0xffffff}),mk(t1),mk(t1)];
    ms.push(...a);const bm=new THREE.Mesh(rbGeo(bw,bh,bd,.28),a);bm.position.set(bx,by+bh/2,bz);g.add(bm);
    P.box(bw+.3,.34,bd+.3,.12,0xffffff,bx,by+bh+.17,bz);                                              // 屋上のふちどり
    return by+bh+.34;
  };
  const v=i%4,main=v===3?w*.62:w;
  P.box(w+.24,.9,d+.24,.22,shade(col,.8),0,.45,0);                                                    // 1階：お店のはいった土台
  P.box(Math.min(w-1,main*.75),.55,.12,.04,0xa9dcff,v===3?-w*.19:0,.5,d/2+.14,{},'g');
  P.box(1.7,.16,.85,.06,[0xff6b6b,0x4f86e0,0xffb43a,0x4fb59a][i%4],v===3?-w*.19:0,1.15,d/2+.4,{rx:.15});
  let top;
  if(v===1){body(main,h*.68,d,0,.9,0);top=body(main*.64,h*.34,d*.64,0,.9+h*.68+.34,0);P.cyl(.04,.04,1.6,5,0x777788,0,top+.8,0);P.sph(.12,0xff4d5a,0,top+1.65,0,{},'e')}
  else if(v===2){top=body(main,h,d,0,.9,0);P.cyl(.7,.7,.9,12,0xc9b89a,w*.22,top+.45,0);P.cyl(.78,.5,.4,12,0xa0907a,w*.22,top+1.1,0);P.box(1.2,.7,.9,.2,0xd8dde6,-w*.22,top+.35,0)}
  else if(v===3){top=body(main,h,d,-w*.19,.9,0);const t2=body(w*.34,h*.5,d*.8,w*.33,.9,0);P.box(.7,.5,.6,.15,0xd8dde6,w*.33,t2+.25,0);P.cyl(.04,.04,1.8,5,0x777788,-w*.19,top+.9,0)}
  else{top=body(main,h,d,0,.9,0);P.box(1.2,.7,.9,.2,0xd8dde6,w*.2,top+.35,0);P.box(.9,.5,.7,.15,0xd8dde6,-w*.2,top+.25,.1);P.cyl(.05,.05,1.2,5,0x777788,0,top+.6,0)}
  P.build(g);worldG.add(g);occ.push({g});glbSwap(g,(go&&go.name)||OFFICE_GLB[(typeof i==='number'?i:0)%6],{r:Math.max(w,d)/2+.45,face:true,ky:go&&go.ky});return g;
}
/* ---------- 山：ごつごつした岩山。ふもとは森、中腹は岩肌、頂上は雪（1つの形に色を塗り分ける） ---------- */
function peakGeo(r,h,sd,snow){
  const S=18,RN=9,pos=[],col=[],idx=[],c=new THREE.Color();
  const ph=[hash3(sd,1,2,3)*6.28,hash3(sd,4,5,6)*6.28,hash3(sd,7,8,9)*6.28];
  const ridge=a=>1+.2*Math.sin(a*3+ph[0])+.12*Math.sin(a*5+ph[1])+.07*Math.sin(a*9+ph[2]);   // 尾根と谷
  const put=(x,y,z,t,a)=>{
    pos.push(x,y,z);const hf=y/h,n=hash3(Math.round(x*3),Math.round(y*3),Math.round(z*3),sd);
    const line=.6+.09*Math.sin(a*4+ph[1])+.05*Math.sin(a*7+ph[2]);                              // ぎざぎざの雪線
    if(snow&&hf>line)c.setHex(0xffffff).multiplyScalar(.93+n*.07);
    else if(hf>.34)c.setHex(n>.5?0x8a8478:0x7a7468).lerp(new THREE.Color(0x9a9488),hf-.34);     // 岩肌
    else c.setHex(n>.55?0x4f8a5a:0x5a9a62).lerp(new THREE.Color(0x7a8a68),Math.max(0,hf-.15)*2); // ふもとの森
    col.push(c.r,c.g,c.b);
  };
  put(0,h,0,0,0);
  for(let i=1;i<=RN;i++){const t=i/RN;for(let j=0;j<S;j++){
    const a=j/S*6.28+(i%2)*.17,n=hash3(i,j,sd,1)-.5;
    const rad=r*Math.pow(t,.9)*ridge(a)*(1+n*.14),y=Math.max(0,h*Math.pow(1-t,1.25)*(1+n*.1)+(i<RN?n*h*.03:0));
    put(Math.cos(a)*rad,i===RN?0:y,Math.sin(a)*rad,t,a)}}
  for(let j=0;j<S;j++)idx.push(0,1+(j+1)%S,1+j);
  for(let i=0;i<RN-1;i++)for(let j=0;j<S;j++){const a=1+i*S+j,b=1+i*S+(j+1)%S,d=a+S,e=b+S;idx.push(a,b,d,b,e,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function mountain(x,z,r,h){                                   // 丸みのあるブロックを積んだ山：ふもとは森、中ほどは岩、高い山のてっぺんは雪
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rnd(4)*Math.PI/2;
  const P=new Parts(),sd=Math.random()*1000;
  const stack=(R,H,ox,oz,tag,snow)=>{
    const n=Math.max(5,Math.round(H/2.1)),lh=H/n;
    for(let k=0;k<n;k++){
      const t=k/n,wd=R*2*(1-t*.9)*(.94+hash3(k,tag,1,2)*.12),hf=(k+.5)/n;
      const col=snow&&hf>.64?0xf6f8fc:hf>.36?(k%2?0xa39a8a:0x8f877a):(k%2?0x5cc65a:0x4eb552);
      P.box(wd,lh*1.05,wd*(.92+hash3(k,tag,3,4)*.14),Math.min(.9,lh*.4),col,ox+(hash3(k,tag,5,6)-.5)*R*.14,k*lh+lh/2,oz+(hash3(k,tag,7,8)-.5)*R*.14,{v:.06});
    }
  };
  stack(r*.8,h,0,0,sd|0,h>9);
  const n=1+rnd(2);for(let i=0;i<n;i++){const a=(i*2+rnd(2))*Math.PI/2,d=r*.62,k=.5+Math.random()*.15;stack(r*.8*k,h*k,Math.cos(a)*d,Math.sin(a)*d,(sd|0)+i+1,h*k>9)}
  P.build(g);worldG.add(g);occ.push({g});return g;
}
function cloud(x,y,z,s){                                      // ふわふわの角丸ブロックの雲
  const g=new THREE.Group();g.position.set(x,y,z);const P=new Parts();
  [[0,0,0,6,2.6,4.2],[3.6,-.5,.4,4.2,2.0,3.2],[-3.6,-.4,-.3,4.2,2.2,3.4],[1,1.5,0,3.6,2.2,3],[-1.6,1.2,.6,2.6,1.8,2.4]].forEach(a=>P.box(a[3],a[4],a[5],Math.min(a[4],a[3])*.45,0xffffff,a[0],a[1],a[2],{v:.03}));
  const m=new THREE.MeshLambertMaterial({vertexColors:true,emissive:0x8a94b0,transparent:true,opacity:.97});m.userData.lin=1;m.emissive.convertSRGBToLinear();
  P.build(g,{m});
  g.scale.setScalar(s);g.userData.sp=.4+Math.random()*.6;clouds.push(g);scene.add(g);
}
function school(x,z,rot){                                     // 学校：時計塔・青い屋根・窓・玄関・校門・校庭・旗
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;
  const P=new Parts(),wall=0xf6dfae,blue=0x4a6fd8,W=0xffffff;
  P.box(9.4,.25,4,.1,0xd9d2c0,0,.12,0);
  P.box(9,3.6,3.6,.3,wall,0,2.05,0);P.box(9.3,.3,3.9,.12,blue,0,3.95,0);P.box(8.4,.25,3.4,.1,shade(blue,1.1),0,4.2,0);
  P.box(2.6,5.8,2.6,.3,wall,0,2.9,-.2);P.pyr(3.4,1.9,blue,0,5.8,-.2);P.pyr(3.6,.3,shade(blue,.8),0,5.78,-.2);P.sph(.15,0xffd23f,0,7.8,-.2);
  P.box(1.7,.25,.2,.05,W,0,6.0,1.15);
  for(let k=0;k<5;k++)[1.2,2.9].forEach(y=>{const px=-3.4+k*1.7;if(k===2&&y<2)return;P.box(.95,1.0,.12,.06,W,px,y,1.85);P.box(.74,.8,.14,.04,0xa9dcff,px,y,1.87,{},'g');P.box(.05,.8,.16,.01,W,px,y,1.88);P.box(.76,.05,.16,.01,W,px,y,1.88)});
  P.box(1.4,1.8,.14,.1,W,0,1.02,1.86);P.box(1.0,1.6,.16,.08,0xa8613a,0,.9,1.88);P.box(1.9,.18,.8,.06,blue,0,2.05,2.2);P.box(2.2,.16,1.1,.05,0xd9d2c0,0,.12,2.4);
  [-1,1].forEach(a=>P.cyl(.07,.07,1.9,6,W,a*.9,1.05,2.6));
  P.box(8.6,.08,2.8,.03,0xe9c58a,0,.05,4.4);
  P.box(.12,1.2,.12,.03,0xfff6e8,-1.9,.6,5.9);P.box(.12,1.2,.12,.03,0xfff6e8,1.9,.6,5.9);P.box(3.8,.1,.1,.02,0xfff6e8,0,1.1,5.9);
  [-3,-2.4,-1.8].forEach(px=>{P.box(.15,.6,.07,.03,0xfff6e8,px-.4,.35,5.9);P.box(.15,.6,.07,.03,0xfff6e8,-px+.4,.35,5.9)});
  P.cyl(.06,.06,4.2,6,0xeeeeee,3.9,2.2,3.9);P.box(1.3,.8,.06,.04,0xff4d5a,4.5,3.9,3.9);
  P.build(g);
  const clk=new THREE.Mesh(new THREE.CircleGeometry(.62,24),new THREE.MeshBasicMaterial({map:canvasTex(128,128,(c,w,h)=>{c.fillStyle='#fff';c.beginPath();c.arc(64,64,62,0,6.3);c.fill();c.strokeStyle='#7a5a3a';c.lineWidth=7;c.stroke();c.strokeStyle='#4a3a2a';c.lineCap='round';c.lineWidth=7;c.beginPath();c.moveTo(64,64);c.lineTo(64,28);c.stroke();c.lineWidth=5;c.beginPath();c.moveTo(64,64);c.lineTo(88,74);c.stroke()})}));
  clk.position.set(0,5.1,1.12);g.add(clk);
  worldG.add(g);occ.push({g});glbSwap(g,'school',{r:7.4});return g;
}
function cafeProc(x,z,rot){                                       // カフェ：ストライプのひさし・テラス席・パラソル・看板のカップ
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;const P=new Parts(),W=0xffffff;
  P.box(3.8,.22,3.4,.08,0xdcd2c0,0,.11,0);
  P.box(3.4,2.4,2.8,.26,0xffd9a6,0,1.4,-.2);P.box(3.55,.22,2.95,.1,0xc7774a,0,2.7,-.2);P.box(3.1,.2,2.5,.08,0xe98a56,0,2.95,-.2);
  for(let k=0;k<8;k++)P.box(.5,.1,.95,.03,k%2?W:0xe8433b,-1.75+k*.5,2.28,1.45,{rx:.5});
  P.box(2.2,1.3,.12,.08,0xa9dcff,-.5,1.35,1.2,{},'g');P.box(.9,1.7,.12,.08,0xa8613a,1.1,.95,1.2);P.box(2.3,.1,.16,.03,W,-.5,.72,1.2);
  P.box(.7,.85,.1,.05,0x3a4a3a,1.3,1.1,1.75,{rx:-.12});P.box(.5,.04,.05,.01,W,1.3,1.35,1.8);
  P.cyl(.55,.42,.5,12,W,0,3.35,-.2);P.cyl(.5,.5,.06,12,0x6a3a22,0,3.6,-.2);P.box(.5,.1,.14,.05,W,.62,3.35,-.2);P.sph(.1,0xdddddd,0,3.9,-.2);P.sph(.12,0xdddddd,.12,4.2,-.15);
  [[-1.2,2.3],[.9,2.7]].forEach(a=>{P.cyl(.4,.4,.08,10,0xc08a58,a[0],.75,a[1]);P.cyl(.06,.06,.7,6,0x8a6a4a,a[0],.4,a[1]);
    [[.65,0],[-.65,0]].forEach(c=>{P.box(.42,.08,.42,.1,0xe0a874,a[0]+c[0],.45,a[1]+c[1]);P.box(.42,.5,.08,.04,0xe0a874,a[0]+c[0]+(c[0]>0?.2:-.2),.7,a[1]+c[1],{ry:Math.PI/2})})});
  P.cyl(.04,.04,2.1,6,0xeeeeee,-1.2,1.55,2.3);P.pyr(2.2,.45,0xff8aa8,-1.2,2.5,2.3);
  P.box(.9,.12,.7,.04,0x6fcf6f,1.7,.3,2.2);P.sph(.2,0x5cc94c,1.55,.45,2.2);P.sph(.18,0xff6b9d,1.8,.5,2.3);
  P.build(g);worldG.add(g);occ.push({g});return g;
}
function cafe(x,z,rot){                                        // カフェ：Blender製モデル。読み込み中（または失敗時）は簡易版を表示
  const g=cafeProc(x,z,rot);glbSwap(g,'cafe',{r:3.9});return g;
}
function hospital(x,z,rot,hr=5.4){                                   // 病院：白い建物・赤十字・青い窓・入口の屋根・救急車
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;const P=new Parts(),W=0xffffff,red=0xe8433b;
  P.box(7.4,.22,4.2,.08,0xd9d6cf,0,.11,0);
  P.box(6.2,4.2,3.2,.3,0xf4f7fb,0,2.3,-.4);P.box(6.5,.3,3.5,.12,0xd7e2f2,0,4.5,-.4);P.box(2.2,5.4,2.6,.3,0xf4f7fb,-2.6,2.9,-.4);
  P.box(1.3,.34,.34,.06,red,0,5.1,.9);P.box(.34,1.3,.34,.06,red,0,5.1,.9);
  P.box(1.1,.8,.14,.06,W,0,3.2,1.22);P.box(.9,.24,.16,.03,red,0,3.2,1.28);P.box(.24,.9,.16,.03,red,0,3.2,1.28);
  for(let k=0;k<4;k++)[1.5,3.3].forEach(y=>{const px=-1.9+k*1.4;if(k===1&&y<2)return;P.box(.9,.9,.12,.06,W,px,y,1.25);P.box(.7,.7,.14,.04,0x9ad2ff,px,y,1.27,{},'g');P.box(.05,.7,.16,.01,W,px,y,1.28)});
  P.box(1.8,2.0,.12,.1,0x9ad2ff,.2,1.15,1.25,{},'g');P.box(2.6,.22,1.3,.08,red,.2,2.35,1.7);P.box(2.8,.15,1.5,.05,0xfff5f5,.2,.14,1.8);
  P.box(.75,.1,.06,.02,red,-2.6,5.65,.95);P.box(.1,.75,.06,.02,red,-2.6,5.65,.95);
  const ax=-1.9,az=3.2;P.box(2.4,1.1,1.1,.28,W,ax,.85,az);P.box(1.0,.9,1.0,.26,W,ax+1.2,.75,az);P.box(.7,.38,.9,.12,0x9ad2ff,ax+1.38,.95,az,{},'g');
  P.box(2.42,.14,1.12,.04,red,ax,.62,az);P.box(.5,.1,.1,.03,red,ax-.2,1.0,az+.56);P.box(.1,.5,.1,.03,red,ax-.2,1.0,az+.56);P.box(.35,.2,.3,.08,0xff4d5a,ax-.5,1.5,az,{},'e');
  [[.7,.55],[-.7,.55],[.7,-.55],[-.7,-.55]].forEach(a=>P.cyl(.26,.26,.2,10,0x333340,ax+a[0]+.1,.27,az+a[1],{rx:Math.PI/2}));
  P.box(1.7,.12,.8,.04,0x6fcf6f,2.4,.2,3.6);P.sph(.35,0x5cc94c,2.0,.5,3.6);P.sph(.28,0x5cc94c,2.8,.42,3.5);
  P.build(g);worldG.add(g);occ.push({g});glbSwap(g,'hospital',{r:hr});return g;
}
function swings(x,z,rot){
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;const P=new Parts();
  [-1.6,1.6].forEach(a=>[-.8,.8].forEach(b=>P.cyl(.08,.1,2.9,6,0xff6b9d,a,1.4,b,{rx:b>0?.2:-.2})));
  P.cyl(.09,.09,3.8,8,0xff4f8a,0,2.75,0,{rz:Math.PI/2});
  [-.7,.7].forEach(a=>{P.box(.04,1.8,.04,.01,0xdddddd,a-.2,1.8,0);P.box(.04,1.8,.04,.01,0xdddddd,a+.2,1.8,0);P.box(.6,.1,.34,.04,0xffc933,a,.9,0)});
  P.box(4.6,.06,2.6,.03,0xf0d9a0,0,.03,0);
  P.build(g);worldG.add(g);return g;
}
function slide(x,z,rot){
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;const P=new Parts();
  P.box(1.3,2,1.3,.2,0x4f86e0,0,1,0);P.box(1.4,.18,1.4,.07,0xffc933,0,2.05,0);
  P.box(.9,.12,3,.05,0xffd23f,0,1.0,1.9,{rx:-.6});[-1,1].forEach(sd=>P.box(.1,.3,3,.04,0xff6b9d,sd*.48,1.1,1.9,{rx:-.6}));
  P.box(.8,.12,.9,.04,0xff8a4f,0,1.0,.9,{rx:.1});
  [-1,1].forEach(sd=>P.box(.1,.9,.08,.03,0xffffff,sd*.55,2.4,.4));P.box(1.2,.1,.08,.03,0xffffff,0,2.8,.4);
  P.box(3.4,.06,5,.03,0xf0d9a0,0,.03,1.2);
  P.build(g);worldG.add(g);return g;
}
function flowerPatch(x,z){
  const P=new Parts(),cs=[0xff6b9d,0xffd23f,0xffffff,0xb98cff,0xff8a4f];
  for(let i=0;i<9;i++){const a=(Math.random()-.5)*2.4,b=(Math.random()-.5)*2.4;P.box(.1,.34,.1,.03,0x4fb843,a,.17,b);P.sph(.16,cs[rnd(5)],a,.42,b,{v:.1})}
  const g=P.build(worldG);g.position.set(x,0,z);return g;
}
function sailboat(x,z,r){
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=r;
  mesh(new THREE.BoxGeometry(3,.7,1.2),mat(0xffffff),0,.3,0,g);
  mesh(new THREE.CylinderGeometry(.05,.05,3.4,6),mat(0x888888),0,2,0,g);
  mesh(new THREE.ConeGeometry(1,3,3),mat(0xff6b9d),0,2.1,0,g).rotation.z=0;
  worldG.add(g);return g;
}
function lighthouse(x,z){
  const g=new THREE.Group();g.position.set(x,0,z);
  mesh(new THREE.CylinderGeometry(1,1.6,8,12),mat(0xffffff),0,4,0,g);
  [1.5,4,6.5].forEach(y=>mesh(new THREE.CylinderGeometry(1.05,1.05,.9,12),mat(0xff4d5a),0,y,0,g));
  mesh(new THREE.CylinderGeometry(1.2,1.2,1.2,12),mat(0xffe27a,40,{emissive:0x886600}),0,8.7,0,g);
  mesh(new THREE.ConeGeometry(1.4,1.2,12),mat(0xff4d5a),0,9.9,0,g);
  worldG.add(g);return g;
}
/* =====================================================================
   地形と配置のルール
   - 地形は関数で決まる：陸 → 砂浜 → 海（波打つ海岸線）、川（水源の池 → 橋 → 海）
   - 物を置く前に必ず canPlace() を通す：地形が合うか／道から（半径＋余白）離れているか／
     川から離れているか／ほかの物と重ならないか。置いた物は台帳 placed に登録する
   - 乱数は固定シード：毎回同じマップになる
   ===================================================================== */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function withSeed(seed,fn){const o=Math.random;Math.random=mulberry32(seed);try{return fn()}finally{Math.random=o}}
const WORLD_SEED=20261112;
const coastZ=x=>DM?999:63+2.4*Math.sin(x*.045)+1.3*Math.sin(x*.11+1.3);          // 陸と砂浜の境目
const seaZ=x=>DM?1100:coastZ(x)+12+1.2*Math.sin(x*.07+2);                          // 砂浜と海の境目
const zoneAt=(x,z)=>z>seaZ(x)?'sea':z>coastZ(x)?'sand':'land';
const RIVER={w:6,pts:[],curve:null,src:null,bridge:[],half:4};
function buildRiverPath(){
  if(DM){const pts=DESIGN.river.pts.map(p=>new V3(p[0],0,p[1])),p=POS[BRIDGE_N];RIVER.w=DESIGN.river.w;
    RIVER.curve=new THREE.CatmullRomCurve3(pts,false,'catmullrom',.5);RIVER.pts=RIVER.curve.getSpacedPoints(240);RIVER.src=pts[0];
    RIVER.bridge=SQDATA.map(q=>q.id).filter(id=>POS[id]&&DESIGN.bridges.some(b=>Math.hypot(POS[id].x-b.x,POS[id].z-b.z)<14)&&riverDist(POS[id].x,POS[id].z)<RIVER.w/2+1.4);
    RIVER.half=Math.max(4,...RIVER.bridge.filter(id=>POS[id].distanceTo(p)<14).map(id=>POS[id].distanceTo(p)))+1.6;return}                                                 // 川：北東の池 → マス95の橋 → 東の海へ（橋は1本だけ）
  const p=POS[BRIDGE_N],h=HEAD[BRIDGE_N];let d=new V3(-h.z,0,h.x).normalize();if(d.z>0)d.multiplyScalar(-1);   // 北（海）へ向かう向き
  const side=new V3(h.x,0,h.z).normalize(),P=(t,sd=0)=>p.clone().addScaledVector(d,t).addScaledVector(side,sd).setY(0);
  const pts=[P(-9,8.5),P(-6,5),P(-3,2),P(0,0),P(5,0),P(10,.5),P(16,1),P(24,1),P(34,1)];
  RIVER.curve=new THREE.CatmullRomCurve3(pts,false,'catmullrom',.5);RIVER.pts=RIVER.curve.getSpacedPoints(160);RIVER.src=pts[0];
  RIVER.bridge=SQDATA.map(q=>q.id).filter(id=>riverDist(POS[id].x,POS[id].z)<RIVER.w/2+1.4);          // 橋の上になるマス
  RIVER.half=Math.max(4,...RIVER.bridge.map(id=>POS[id].distanceTo(p)))+1.6;
}
function riverDist(x,z){let m=1e9;for(const q of RIVER.pts){const d=(q.x-x)**2+(q.z-z)**2;if(d<m)m=d}return Math.sqrt(m)}
const ROAD_GAP=2.4;                                                        // 道（マス）から空ける余白
function zoneOk(x,z,r,zone){
  if(zone==='land')return z+r<=coastZ(x)-1;
  if(zone==='sand')return z-r>=coastZ(x)+.5&&z+r<=seaZ(x)-.5;
  if(zone==='sea')return z-r>=seaZ(x)+2;
  return true;
}
/* 四角い敷地（建物の実際の外形）での配置：o.w,o.d=横・奥行き（軸にそろえた長方形）。円で近似すると、通りに面して建物を詰められないため */
function canPlaceRect(x,z,o){
  const hw=o.w/2,hd=o.d/2,zone=o.zone||'land';
  if(Math.abs(x)>150||z<-92)return false;
  const rr=Math.min(hw,hd);if(!zoneOk(x,z,rr,zone))return false;
  for(const [a,b] of [[0,0],[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]])if(islM(x+a,z+b)<(o.rim??2.5))return false;
  const h0=designH(x,z);for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(Math.abs(designH(x+i/3*(hw+.1),z+j/3*(hd+.1))-h0)>(o.tol??.02))return false;   // 敷地ぜんたいが水平（tol：ゆるい坂まで許す。土台でうめる）
  const gap=o.gap??1.2,TH=LAT.s/2;
  for(const q of allPts)if(Math.abs(q.x-x)<hw+gap+TH&&Math.abs(q.z-z)<hd+gap+TH)return false;       // マス（正方形ブロック）に近すぎない
  if(riverDist(x,z)<Math.hypot(hw,hd)+RIVER.w/2+.8)return false;
  const mg=o.mg??.4;
  for(const q of placed){if(q.hw){const m2=(o.w>=7&&q.hw>=3.5&&!q.deco&&!o.relax)?Math.max(mg,.42*Math.min(o.w,q.hw*2)):mg;if(Math.abs(q.x-x)<q.hw+hw+m2&&Math.abs(q.z-z)<q.hd+hd+m2)return false}   // 建物どうしは幅の約4割は離す
    else{const cx=Math.max(Math.abs(q.x-x)-hw,0),cz=Math.max(Math.abs(q.z-z)-hd,0);if(Math.hypot(cx,cz)<q.r+mg)return false}}
  return true;
}
function nearRect(cx,cz,o={},maxd=10){
  for(let d=0;d<=maxd;d+=1){const n=d<1?1:Math.ceil(d*1.6);for(let k=0;k<n;k++){const a=k/n*6.2832+d*.7,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;
    // 向き：いちばん近いマスのほうへ正面を向ける（東西南北のどれか）。向きによって横と奥行きを入れかえる
    let bq=null,bd=1e9;for(const q of allPts){const dd=(q.x-x)**2+(q.z-z)**2;if(dd<bd){bd=dd;bq=q}}
    const dx=bq.x-x,dz=bq.z-z,fx=Math.abs(dx)>Math.abs(dz)?Math.sign(dx):0,fz=fx?0:Math.sign(dz)||1;
    const ww=fx?o.d:o.w,dd2=fx?o.w:o.d,oo={...o,w:ww,d:dd2};
    if(canPlaceRect(x,z,oo))return{x,z,fx,fz,e:reg(o.kind||'obj',x,z,0,oo)}}}
  return null;
}
function canPlace(x,z,r,o={}){
  const lim=o.far?420:150;if(Math.abs(x)>lim||z<(o.far?-300:-92))return false;
  const zone=o.zone||'land';if(!zoneOk(x,z,r,zone))return false;
  if(zone==='sea'){if(islM(x,z)>-r-1)return false}else if(islM(x,z)<r+(o.rim??4.5))return false;                 // 島の外にはみ出さない
  if(!flatOk(x,z,r))return false;
  const gap=o.gap??ROAD_GAP;
  for(const q of allPts)if((q.x-x)**2+(q.z-z)**2<(r+gap)**2)return false;
  if(zone!=='sea'&&riverDist(x,z)<r+RIVER.w/2+.8)return false;
  for(const q of placed)if((q.x-x)**2+(q.z-z)**2<(q.r+r)**2)return false;
  return true;
}
function reg(kind,x,z,r,o={}){const e={kind,x,z,r,zone:o.zone||'land',gap:o.gap??ROAD_GAP,res:!!o.res,deco:!!o.deco,g:null};if(o.w){e.hw=o.w/2;e.hd=o.d/2;e.r=Math.hypot(e.hw,e.hd)}placed.push(e);return e}
function nearSpot(cx,cz,r,o={},maxd=14){                                  // 設計図の位置のいちばん近くで、ルールに合う場所を探す
  for(let d=0;d<=maxd;d+=1.2){const n=d<1?1:Math.ceil(d*1.6);for(let k=0;k<n;k++){const a=k/n*6.2832+d*.7,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d;if(canPlace(x,z,r,o))return{x,z,e:reg(o.kind||'obj',x,z,r,o)}}}
  return null;
}
function freeSpot(ch,_unused,r,rad0=5,rad1=22,tries=140,o={}){             // 章のマスのまわりで、ルールに合う場所を探す
  for(let t=0;t<tries;t++){
    const b=chSquares[ch][rnd(chSquares[ch].length)],a=Math.random()*Math.PI*2,d=rad0+Math.random()*(rad1-rad0);
    const x=b.x+Math.cos(a)*d,z=b.z+Math.sin(a)*d;
    if(canPlace(x,z,r,o))return{x,z,e:reg(o.kind||'obj',x,z,r,o)};
  }
  return null;
}
function anySpot(r,o={}){                                                  // 最後の手段：マップ全体を順に調べて、最初に置ける場所
  const zone=o.zone||'land';
  for(let ring=0;ring<40;ring++)for(let k=0;k<24;k++){
    const a=k/24*6.283+ring*.37,d=18+ring*3.2,x=Math.cos(a)*d*1.5,z=zone==='sand'?(coastZ(x)+seaZ(x))/2:Math.sin(a)*d*.8;
    if(canPlace(x,z,r,o))return{x,z,e:reg(o.kind||'obj',x,z,r,o)};
  }
  return null;
}
function landSpot(chs,_unused,r,r0,r1,o={}){
  for(const ch of chs){const s=freeSpot(ch,0,r,r0,r1,140,o);if(s)return s}
  for(const ch of [0,1,2,3,4,5]){const s=freeSpot(ch,0,r,r1,r1+22,160,o);if(s)return s}
  return anySpot(r,o);
}
// まとめて置く：大きさを先に決める → その大きさで場所を探す → 作る（台帳に実物をひもづける）
function scatter(ch,n,sizeFn,make,rad0,rad1,o={}){
  for(let i=0;i<n;i++){const sz=sizeFn(i),s=freeSpot(ch,0,sz.r,rad0,rad1,140,o);if(s){const g=make(s.x,s.z,sz,i);if(g)s.e.g=g}}
}
function checkWorld(){                                                     // 自動チェック：重なり・場違いな配置を数えてconsoleに出す
  const L=placed.filter(e=>!e.res&&!e.deco),EPS=1e-6;let road=0,river=0,zone=0,pair=0,spill=0;
  L.forEach(e=>{
    if(e.hw?allPts.some(q=>Math.abs(q.x-e.x)<e.hw+e.gap+LAT.s/2-EPS&&Math.abs(q.z-e.z)<e.hd+e.gap+LAT.s/2-EPS):allPts.some(q=>Math.hypot(q.x-e.x,q.z-e.z)<e.r+e.gap-EPS))road++;
    if(e.zone!=='sea'&&riverDist(e.x,e.z)<e.r+RIVER.w/2+.8-EPS)river++;
    if(!zoneOk(e.x,e.z,e.r-EPS,e.zone))zone++;
    if(e.g){const b=new THREE.Box3().setFromObject(e.g),c=b.getCenter(new V3()),sz=b.getSize(new V3());   // 実物が、登録した半径からはみ出していないか
      if(e.hw?(Math.abs(c.x-e.x)+sz.x/2>e.hw+.8||Math.abs(c.z-e.z)+sz.z/2>e.hd+.8):Math.max(Math.abs(c.x-e.x)+sz.x/2,Math.abs(c.z-e.z)+sz.z/2)>e.r+.6)spill++}
  });
  for(let i=0;i<placed.length;i++)for(let j=i+1;j<placed.length;j++){const a=placed[i],b=placed[j];if(a.res&&b.res)continue;if(a.deco||b.deco)continue;if(a.hw&&b.hw){if(Math.abs(a.x-b.x)<a.hw+b.hw-EPS&&Math.abs(a.z-b.z)<a.hd+b.hd-EPS)pair++}else if(a.hw||b.hw){const R=a.hw?a:b,C=a.hw?b:a,cx=Math.max(Math.abs(C.x-R.x)-R.hw,0),cz=Math.max(Math.abs(C.z-R.z)-R.hd,0);if(Math.hypot(cx,cz)<C.r-EPS)pair++}else if(Math.hypot(a.x-b.x,a.z-b.z)<a.r+b.r-EPS)pair++}
  const cross=SQDATA.filter(q=>riverDist(POS[q.id].x,POS[q.id].z)<RIVER.w/2+.9&&!RIVER.bridge.includes(q.id)).length;
  let tiles=0;const ids=SQDATA.map(q=>q.id);                                  // マスどうしの重なり・海や施設の上のマス
  for(let i=0;i<ids.length;i++){const a=POS[ids[i]];
    if(!zoneOk(a.x,a.z,1.2,'land'))tiles++;
    if(placed.some(e=>e.res&&e.kind!=='gate'&&Math.hypot(e.x-a.x,e.z-a.z)<e.r+1))tiles++;
    for(let j=i+1;j<ids.length;j++){const b=POS[ids[j]];if(Math.hypot(a.x-b.x,a.z-b.z)<1.8)tiles++}}
  const res={objects:L.length,road,river,zone,pair,spill,cross,tiles,total:road+river+zone+pair+spill+cross+tiles};
  console.log(`[LIFE ROAD] 配置チェック：物体 ${L.length}個 ／ 道との重なり ${road} ／ 川との重なり ${river} ／ 海・砂浜など地形ちがい ${zone} ／ 物どうしの重なり ${pair} ／ 登録半径からのはみ出し ${spill} ／ 橋のない川越え ${cross} ／ マスの重なり・場違い ${tiles} → 合計 ${res.total}件`);
  return res;
}
function stripMesh(xs,zA,zB,y,material){                                   // x方向にのびる帯（海岸線にそった砂浜・波打ちぎわ）
  const pos=[],idx=[];xs.forEach((x,i)=>{pos.push(x,y,zA(x),x,y,zB(x));if(i<xs.length-1){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,material);m.userData.flat=1;worldG.add(m);return m;
}
function buildScenery(){
  SQDATA.forEach(s=>{const p=POS[s.id];chSquares[chapterOf(s.id)].push(p);allPts.push(p)});
  buildRiverPath();
  if(DM)reserveLots();
  // 置いてはいけない場所を先に予約（中央の施設・ゴールの門）
  reg('roulette',ROUL_POS.x,ROUL_POS.z,8.4,{res:true});reg('bank',BANK_POS.x,BANK_POS.z,6.6,{res:true});
  reg('police',POLICE_POS.x,POLICE_POS.z,5.9,{res:true});reg('jail',JAIL_POS.x,JAIL_POS.z,5.9,{res:true});
  reg('patrol',PATROL_HOME.x,PATROL_HOME.z,1.6,{res:true});reg('gate',POS[150].x,POS[150].z,5,{res:true});{const sp=startSpots();reg('gate',sp.gate.x,sp.gate.z,3.6,{res:true});reg('gate',sp.plaza.x,sp.plaza.z,5.6,{res:true})}
  reg('pond',RIVER.src.x,RIVER.src.z,5.4,{res:true});
  weddingSpots();                                                          // 結婚式場・役所の場所を先に確保（木や建物がよける）
  // 地面・海・川・橋は buildIsland() がつくる
  buildLotterySites();                                                     // 宝くじ売り場・抽選会場（マスのとなり）
  const R=(a,b)=>a+Math.random()*(b-a);
  if(DM)buildDesign();else buildAreas();                                   // エリアごとの街並み（areas.js）
  // 第6章 夕焼けの海辺：ヤシは陸のきわ、灯台は砂浜、ヨットは海
  {const sunM=mesh(new THREE.SphereGeometry(9,20,16),new THREE.MeshBasicMaterial({color:0xffc58a,fog:false}),-75,7,170,worldG);sunM.userData.sun=1;sunM.userData.noLift=1;
   
   for(let t=0,n=0;t<200&&n<1;t++){const x=R(-130,-40),z=(coastZ(x)+seaZ(x))/2;if(canPlace(x,z,2.2,{zone:'sand'})){reg('lighthouse',x,z,2.2,{zone:'sand'}).g=lighthouse(x,z);n++}}
   for(let t=0,n=0;t<300&&n<4;t++){const x=R(-140,140),z=seaZ(x)+R(8,34);if(canPlace(x,z,2.4,{zone:'sea'})){reg('boat',x,z,2.4,{zone:'sea'}).g=sailboat(x,z,Math.random()*3);n++}}
   const p=POS[150],h=HEAD[150],g=new THREE.Group();g.position.copy(p);g.userData.lifted=1;g.rotation.y=Math.atan2(-h.z,h.x);   // ゴールの門
   [-3.4,3.4].forEach(sd=>mesh(new THREE.CylinderGeometry(.5,.6,6,12),mat(0xfff2c0),0,3,sd,g));
   mesh(new THREE.BoxGeometry(1.2,.9,8.6),mat(0xf7c331),0,6.2,0,g);
   const bn=mesh(new THREE.PlaneGeometry(6,1.6),new THREE.MeshBasicMaterial({transparent:true,side:THREE.DoubleSide,map:canvasTex(256,64,(c,w,hh)=>{c.fillStyle='#ff6f9c';rr(c,0,0,w,hh,14);c.fill();c.fillStyle='#fff';c.font=`900 40px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText('G O A L',w/2,hh/2+2)})}),0,7.4,0,g);bn.rotation.y=Math.PI/2;bn.material.side=THREE.FrontSide;bn.position.x=.02;
   const bn2=mesh(bn.geometry,bn.material,-.02,7.4,0,g);bn2.rotation.y=-Math.PI/2;
   glbSwap(g,'goal_gate',{s:.85,ry:-Math.PI/2});                         // 裏から見ても文字が読める
   // ---- 天国ふう：雲の床・天使の輪・光のすじ・天使 ----
   const cl=new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x8a8a99}),puff=(x,y,z,r,par=g)=>{const m=mesh(G_('hvpuff',()=>new THREE.SphereGeometry(1,10,8)),cl,x,y,z,par);m.scale.set(r,r*.55,r);m.userData.flat=1;return m};
   for(let i=0;i<26;i++){const sd=i%2?1:-1,z=sd*(2.3+Math.random()*2.3),x=-3.6+Math.random()*7.2;if(Math.hypot(x,z)<4.9)puff(x,.2+Math.random()*.3,z,.7+Math.random()*.6)}
   [-3.4,3.4].forEach(sd=>{puff(0,6.9,sd,1.2);puff(.5,6.8,sd*1.2,.8)});
   const halo=mesh(new THREE.TorusGeometry(2.6,.16,8,36),mat(0xffe27a,140,{emissive:0xb38a00}),0,9.6,0,g);halo.rotation.x=Math.PI/2;
   [[0,0,2.6],[-.6,-2.2,1.5],[.6,2.2,1.5]].forEach(([x,z,r])=>{const b=mesh(new THREE.CylinderGeometry(r*.25,r,17,14,1,true),new THREE.MeshBasicMaterial({color:0xfff4b8,transparent:true,opacity:.13,depthWrite:false,side:THREE.DoubleSide}),x,8.5,z,g);b.userData.flat=1});
   [-1,1].forEach(sd=>{const a=makeDoll({color:0xffffff,gender:sd>0?'f':'m',hair:0xf0e0a0,pose:'up',scale:2});a.position.set(0,7.5,sd*3.4);a.rotation.y=sd>0?.4:-.4;
     [-1,1].forEach(w=>{const wg=mesh(new THREE.SphereGeometry(.12,8,6),mat(0xffffff,60),-.12,.3,w*.13,a);wg.scale.set(.35,1.3,.9);wg.rotation.x=w*-.5});
     const h=mesh(new THREE.TorusGeometry(.09,.015,6,16),mat(0xffe27a,140,{emissive:0xb38a00}),0,.7,0,a);h.rotation.x=Math.PI/2;g.add(a)});
   for(let n=138;n<=149;n++){const q=POS[n],hh=HEAD[n];if(!q||!hh)continue;const dens=n>=145?3:n>=141?2:1;                                  // ゴールに近づくほど、道の両わきの雲がふえる
     [-1,1].forEach(sd=>{for(let j=0;j<dens;j++){const f=(j-(dens-1)/2)*.75,x=q.x-hh.z*sd*1.8+hh.x*f,z=q.z+hh.x*sd*1.8+hh.z*f;puff(x,.12,z,.5+((n*7+j*3)%5)*.07+(n-138)*.02,worldG)}})}
   heavenMist=mesh(new THREE.CircleGeometry(60,48),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,fog:false,map:canvasTex(256,256,(c,w,h)=>{const gr=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.45,'rgba(255,255,255,.96)');gr.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gr;c.fillRect(0,0,w,h)})}),p.x,.012,p.z,worldG);
   heavenMist.rotation.x=-Math.PI/2;heavenMist.userData.flat=1;heavenMist.renderOrder=1;                                                        // 地面をおおう雲の海（ゴールのまわり一面が白くなる）
   worldG.add(g)}
  buildMansions();
  buildWeddingSites();
  buildProps();
  if(!DM)try{buildWaterDecor();buildFill();buildFoam();buildPier();buildStalls();buildBirds()}catch(e){console.error('decor',e)}
  {const sp=startSpots(),h=HEAD[1],g=new THREE.Group();g.position.set(sp.gate.x,designH(sp.gate.x,sp.gate.z)+START_PLAZA_H,sp.gate.z);g.userData.lifted=1;g.rotation.y=Math.atan2(-h.z,h.x);worldG.add(g);glbSwap(g,'start_gate',{s:.85,ry:-Math.PI/2});buildStartPlaza(sp)}   // スタートのゲートと、待機の広場（1マス目の手前）
  for(let i=0;i<14;i++){const a=i/14*6.283+Math.random()*.3,rr=170+Math.random()*130;cloud(Math.cos(a)*rr*1.3,36+Math.random()*18,Math.sin(a)*rr*.8-6,.9+Math.random()*1.2)}   // 雲は島のまわりだけ（コースやプレイ画面にかからない）
}

/* ---------- 街の小物：街灯・花壇・ベンチ・車・植え込みなど。建物や道のまわりに意味をもって置く ---------- */
function nearestTile(x,z){let b=null,m=1e9;for(const q of allPts){const d=(q.x-x)**2+(q.z-z)**2;if(d<m){m=d;b=q}}return b}
function faceTile(x,z){const q=nearestTile(x,z);return q?Math.atan2(q.x-x,q.z-z):0}
/* ---------- 中央：ルーレット塔 と 銀行 ---------- */
function buildCenter(){
  const g=new THREE.Group();g.position.copy(ROUL_POS);
  mesh(new THREE.CylinderGeometry(8.4,8.8,.3,48),mat(0xf2e8d0,40),0,.15,0,g);                 // 街のシンボル：アイボリーの二段の台座＋金のふち
  mesh(new THREE.CylinderGeometry(6.9,7.4,.7,40),mat(0xeadcb8,40),0,.65,0,g);
  mesh(new THREE.TorusGeometry(7.15,.17,8,48),mat(0xe9b94a,120,{emissive:0x5a4300}),0,1.0,0,g).rotation.x=Math.PI/2;
  mesh(new THREE.TorusGeometry(8.6,.14,8,48),mat(0xe9b94a,120,{emissive:0x5a4300}),0,.32,0,g).rotation.x=Math.PI/2;
  mesh(new THREE.CylinderGeometry(1.8,2.4,5,20),mat(0xf7efdc,60),0,3.5,0,g);
  [1.5,3.3,5.2].forEach(y=>mesh(new THREE.TorusGeometry(2.1-(y>4?.2:0),.14,8,24),mat(0xe9b94a,120,{emissive:0x5a4300}),0,y+.4,0,g).rotation.x=Math.PI/2);
  roulDisc=new THREE.Group();roulDisc.position.y=6.1;g.add(roulDisc);
  roulCloud=new THREE.Group();roulCloud.position.y=5.35;roulCloud.visible=false;g.add(roulCloud);        // 天界のルーレット：盤の下を雲の海でおおう（下の世界は見えない）
  {const fl=mesh(new THREE.CircleGeometry(160,40),new THREE.MeshBasicMaterial({color:0xffffff,fog:false}),0,0,0,roulCloud);fl.rotation.x=-Math.PI/2;fl.userData.flat=1;
   const cl=new THREE.MeshLambertMaterial({color:0xffffff,emissive:0xb0b0bc});
   for(let i=0;i<22;i++){const a=i/22*6.283,r=5.6+(i%3)*1.5,m=mesh(new THREE.SphereGeometry(1,10,8),cl,Math.cos(a)*r,.1,Math.sin(a)*r,roulCloud);m.scale.set(1.5+(i%2)*.5,.55,1.4+(i%3)*.3);m.userData.flat=1}}
  for(let i=0;i<10;i++){                                     // レインボーの10分割
    const th=i*Math.PI/5;
    mesh(new THREE.CylinderGeometry(4.4,4.4,.6,10,1,false,th,Math.PI/5),mat(RAINBOW[i],110),0,0,0,roulDisc);
    const c=th+Math.PI/10,sp=new THREE.Sprite(new THREE.SpriteMaterial({map:canvasTex(64,64,(ctx,w,h)=>{ctx.font=`900 48px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=9;ctx.strokeStyle='rgba(40,20,70,.85)';ctx.fillStyle='#fff';ctx.strokeText(i+1,32,34);ctx.fillText(i+1,32,34)}),transparent:true,depthTest:false}));
    sp.position.set(Math.sin(c)*3.1,.8,Math.cos(c)*3.1);sp.scale.set(1.5,1.5,1);sp.renderOrder=5;roulDisc.add(sp);
    // 区切り線（白）
    const ln=mesh(new THREE.BoxGeometry(4.4,.04,.07),mat(0xffffff,100),Math.sin(th)*2.2,.32,Math.cos(th)*2.2,roulDisc);ln.rotation.y=th-Math.PI/2;
  }
  mesh(new THREE.TorusGeometry(4.45,.2,8,40),mat(0xffffff,120),0,.3,0,roulDisc).rotation.x=Math.PI/2;
  mesh(new THREE.CylinderGeometry(.7,.7,.9,14),mat(0xffffff,120),0,.5,0,roulDisc);
  // 白いピン（針）：盤の外側から中心に向けて、止まった目を指す
  const ptr=mesh(new THREE.ConeGeometry(.6,1.7,18),mat(0xffffff,140,{emissive:0x444444}),0,6.85,5.15,g);ptr.rotation.x=-Math.PI/2;
  mesh(new THREE.SphereGeometry(.5,14,10),mat(0xffffff,140,{emissive:0x333333}),0,6.85,5.95,g);
  const pin=mesh(new THREE.BoxGeometry(.18,.05,2.4),mat(0xffffff,100,{emissive:0x555555}),0,6.52,3.3,g);pin.userData.pin=1;   // 針の先の目印ライン
  worldG.add(g);
  // 銀行
  const b=new THREE.Group();b.position.copy(BANK_POS);b.rotation.y=Math.PI/2;
  mesh(new THREE.BoxGeometry(9,.4,7),mat(0xe0e0e0),0,.2,0,b);
  mesh(new THREE.BoxGeometry(8,4.6,5.6),mat(0xffffff,70),0,2.7,-.2,b);
  for(let i=0;i<6;i++)mesh(new THREE.CylinderGeometry(.35,.35,4.6,12),mat(0xf6f6f6,100),-3.5+i*1.4,2.7,2.9,b);
  mesh(new THREE.BoxGeometry(9,.4,.9),mat(0xf6f6f6),0,5.2,2.9,b);
  const roof=mesh(new THREE.CylinderGeometry(4.6,4.6,9.4,3),mat(0xe8554d,70),0,6.1,-.2,b);roof.scale.set(.42,1,1);roof.rotation.set(0,0,Math.PI/2);
  bankDoor=mesh(new THREE.BoxGeometry(1.8,3,.2),mat(0x5a3a2a),0,1.9,2.55,b);
  bankCoin=mesh(new THREE.CylinderGeometry(1,1,.25,24),mat(0xffd23f,120),0,8.2,-.2,b);bankCoin.rotation.x=Math.PI/2;
  const bankSign=mesh(new THREE.PlaneGeometry(6,1.1),new THREE.MeshBasicMaterial({transparent:true,map:canvasTex(256,48,(c,w,h)=>{c.fillStyle='#2a63c8';rr(c,0,0,w,h,10);c.fill();c.fillStyle='#fff';c.font=`900 28px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText('LIFE ROAD BANK',w/2,h/2+1)})}),0,5.2,3.4,b);
  worldG.add(b);
  glbSwap(b,'bank',{s:1,keep:[bankCoin],done:()=>{bankDoor.visible=false}});
  buildPolice();
}

/* ---------- 警察署・留置所の檻・パトカー ---------- */
function buildPolice(){
  const g=new THREE.Group();g.position.copy(POLICE_POS);g.rotation.y=-Math.PI/2;       // 入口は中央（ルーレット）側
  mesh(new THREE.BoxGeometry(9,.4,6.4),mat(0xdfe3ea),0,.2,0,g);
  mesh(new THREE.BoxGeometry(8,4.4,5.4),mat(0xe8eefc,70),0,2.6,-.2,g);
  mesh(new THREE.BoxGeometry(8.6,.5,6),mat(0x2a4a9a,70),0,5,-.2,g);
  [-2.6,0,2.6].forEach(x=>mesh(new THREE.BoxGeometry(1.2,1.2,.1),mat(0xbfe6ff,120),x,3.2,2.52,g));
  mesh(new THREE.BoxGeometry(1.6,2.4,.12),mat(0x2a4a9a,60),0,1.6,2.52,g);                  // ドア
  mesh(new THREE.PlaneGeometry(5.2,1.1),new THREE.MeshBasicMaterial({transparent:true,map:canvasTex(256,56,(c,w,h)=>{c.fillStyle='#2a4a9a';rr(c,0,0,w,h,10);c.fill();c.fillStyle='#fff';c.font=`900 30px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText('🚓 警察署 POLICE',w/2,h/2+2)})}),0,4.15,2.6,g);
  // 屋根のサイレン灯
  const l1=mesh(new THREE.CylinderGeometry(.35,.35,.5,12),new THREE.MeshBasicMaterial({color:0xff2b2b}),-.5,5.5,-.2,g);
  const l2=mesh(new THREE.CylinderGeometry(.35,.35,.5,12),new THREE.MeshBasicMaterial({color:0x2b6bff}),.5,5.5,-.2,g);
  worldG.add(g);
  glbSwap(g,'police_station',{s:.85,keep:[l1,l2],done:()=>{l1.position.y=l2.position.y=6.5}});
  // 留置所の檻
  const j=new THREE.Group();j.position.copy(JAIL_POS);
  mesh(new THREE.BoxGeometry(8.4,.3,6.4),mat(0x9a9aa8,40),0,.15,0,j);
  const bar=(x,z)=>mesh(new THREE.CylinderGeometry(.09,.09,3.6,8),mat(0x45455a,80),x,2.1,z,j);
  for(let x=-4;x<=4.01;x+=.8){bar(x,-3);bar(x,3)}
  for(let z=-3;z<=3.01;z+=.8){bar(-4.1,z);bar(4.1,z)}
  [[0,3.9,-3],[0,3.9,3]].forEach(a=>mesh(new THREE.BoxGeometry(8.4,.14,.14),mat(0x45455a,80),a[0],a[1],a[2],j));
  [[-4.1,3.9,0],[4.1,3.9,0]].forEach(a=>mesh(new THREE.BoxGeometry(.14,.14,6.4),mat(0x45455a,80),a[0],a[1],a[2],j));
  for(let x=-3.2;x<=3.3;x+=1.6)mesh(new THREE.BoxGeometry(.1,.1,6.4),mat(0x45455a,80),x,3.9,0,j);
  mesh(new THREE.PlaneGeometry(3.4,.9),new THREE.MeshBasicMaterial({transparent:true,map:canvasTex(200,52,(c,w,h)=>{c.fillStyle='#3a3a4a';rr(c,0,0,w,h,8);c.fill();c.fillStyle='#ffe27a';c.font=`900 26px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText('留置所',w/2,h/2+2)}),side:THREE.DoubleSide}),0,4.5,-3.1,j);
  worldG.add(j);
  // パトカー（警官つき）
  const pg=new THREE.Group();pg.position.copy(PATROL_HOME);pg.wheels=[];
  mesh(new THREE.BoxGeometry(1.5,.3,.8),mat(0xffffff,100),0,.32,0,pg);
  mesh(new THREE.BoxGeometry(1.52,.12,.82),mat(0x1a1a22,100),0,.26,0,pg);
  mesh(new THREE.BoxGeometry(.7,.26,.74),mat(0xffffff,100),-.1,.58,0,pg);
  mesh(new THREE.BoxGeometry(.1,.18,.7),mat(0xffffff,100),.78,.28,0,pg);
  const pl1=mesh(new THREE.BoxGeometry(.2,.1,.3),new THREE.MeshBasicMaterial({color:0xff2b2b}),-.1,.78,-.16,pg);
  const pl2=mesh(new THREE.BoxGeometry(.2,.1,.3),new THREE.MeshBasicMaterial({color:0x2b6bff}),-.1,.78,.16,pg);
  [[.5,.45],[.5,-.45],[-.5,.45],[-.5,-.45]].forEach(a=>addWheel(pg,a[0],.17,a[1],.17,.14));
  const off=makeDoll({color:0x2a4a9a,job:'警察官',gender:'m',scale:.9});off.position.set(.1,.46,-.14);pg.add(off);
  patrol={g:pg,l1:pl1,l2:pl2,sl1:l1,sl2:l2,off,siren:false,t:0};
  worldG.add(pg);
}
const JAIL_OFF=[[-1.6,-1.1],[0,-1.1],[1.6,-1.1],[-1.6,1.1],[0,1.1],[1.6,1.1]];
/* ---------- 障害物をよけて進む：台帳 placed の物・海・川（橋以外）を通らない道すじを探す ---------- */
const NAV={S:2,x0:-156,z0:-96,nx:157,nz:84};
function navBlocked(){
  const {S,x0,z0,nx,nz}=NAV,g=new Uint8Array(nx*nz),p95=POS[BRIDGE_N];
  const obs=placed.filter(e=>e.kind!=='patrol'&&e.kind!=='gate'&&e.zone!=='sea');
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const x=x0+i*S,z=z0+j*S;let b=z>seaZ(x)-1||islM(x,z)<1;
    if(!b&&riverDist(x,z)<RIVER.w/2+1&&Math.hypot(x-p95.x,z-p95.z)>RIVER.half)b=true;       // 川は橋の上だけ渡れる
    if(!b)for(const e of obs){if((e.x-x)**2+(e.z-z)**2<(e.r+.9)**2){b=true;break}}
    g[j*nx+i]=b?1:0;
  }
  return g;
}
function findPath(a,b){
  const {S,x0,z0,nx,nz}=NAV,g=navBlocked(),cell=p=>[clamp(Math.round((p.x-x0)/S),0,nx-1),clamp(Math.round((p.z-z0)/S),0,nz-1)];
  const free=c=>{if(!g[c[1]*nx+c[0]])return c;for(let r=1;r<16;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){const i=c[0]+di,j=c[1]+dj;if(i>=0&&j>=0&&i<nx&&j<nz&&!g[j*nx+i])return[i,j]}return c};
  const sc=free(cell(a)),ec=free(cell(b)),N=nx*nz,gs=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),open=[sc[1]*nx+sc[0]],closed=new Uint8Array(N);
  gs[open[0]]=0;const hh=k=>Math.hypot(k%nx-ec[0],Math.floor(k/nx)-ec[1]),goal=ec[1]*nx+ec[0];let found=false;
  while(open.length){let bi=0;for(let q=1;q<open.length;q++)if(gs[open[q]]+hh(open[q])<gs[open[bi]]+hh(open[bi]))bi=q;
    const k=open.splice(bi,1)[0];if(k===goal){found=true;break}if(closed[k])continue;closed[k]=1;const ci=k%nx,cj=Math.floor(k/nx);
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const i=ci+di,j=cj+dj;if(i<0||j<0||i>=nx||j>=nz)continue;const n=j*nx+i;if(g[n]||closed[n])continue;
      if(di&&dj&&(g[cj*nx+i]||g[j*nx+ci]))continue;const c=gs[k]+(di&&dj?1.414:1);if(c<gs[n]){gs[n]=c;from[n]=k;open.push(n)}}}
  if(!found)return[a.clone(),b.clone()];
  let pts=[];for(let k=goal;k!==-1;k=from[k])pts.push(new V3(x0+(k%nx)*S,a.y,z0+Math.floor(k/nx)*S));pts.reverse();
  pts[0]=a.clone();pts[pts.length-1]=b.clone();
  const obs=placed.filter(e=>e.kind!=='patrol'&&e.kind!=='gate'&&e.zone!=='sea'),dx0=0;
  const segHit=(p,q)=>{const vx=q.x-p.x,vz=q.z-p.z,l2=vx*vx+vz*vz||1;for(const e of obs){let t=((e.x-p.x)*vx+(e.z-p.z)*vz)/l2;t=t<0?0:t>1?1:t;if((p.x+vx*t-e.x)**2+(p.z+vz*t-e.z)**2<(e.r+.6)**2)return true}return false};   // 実際の物の大きさで判定
  const clear=(p,q)=>{if(segHit(p,q))return false;const n=Math.ceil(p.distanceTo(q)/1.5);for(let t=1;t<n;t++){const x=p.x+(q.x-p.x)*t/n,z=p.z+(q.z-p.z)*t/n,i=Math.round((x-x0)/S),j=Math.round((z-z0)/S);if(i<0||j<0||i>=nx||j>=nz||g[j*nx+i])return false}return true};
  const out=[pts[0]];let i=0;while(i<pts.length-1){let j=pts.length-1;while(j>i+1&&!clear(pts[i],pts[j]))j--;out.push(pts[j]);i=j}   // まっすぐ行ける所はまとめる
  return out;
}
// 地面の高さ：マスの上ならマスの高さ、それ以外は地面（キャラが浮かないように）
async function driveTo(obj,to,speed,o={}){                // 道すじにそって進む（車は走る／人は走ってはずむ）。follow：うしろに連れていく物
  const tok=obj.userData.dtok=(obj.userData.dtok||0)+1;                  // 新しい移動が始まったら、前の移動は打ち切る
  const pts=findPath(obj.position.clone(),to.clone());let trail=o.follow?o.follow.position.clone():null;
  let total=0;for(let n=1;n<pts.length;n++)total+=pts[n-1].distanceTo(pts[n]);speed=Math.max(speed,total/6);      // 遠回りでも6秒以内に着く速さ
  for(let n=1;n<pts.length;n++){
    const a=pts[n-1],b=pts[n],len=a.distanceTo(b);if(len<.05)continue;
    const want=Math.atan2(-(b.z-a.z),b.x-a.x),ms=len/speed*1000,dir=b.clone().sub(a).normalize();
    await anim(ms,k=>{
      if(obj.userData.dtok!==tok)return;
      obj.position.lerpVectors(a,b,k);obj.position.y=groundY(obj.position.x,obj.position.z);obj.rotation.y+=angDiff(obj.rotation.y,want)*.25;
      if(o.run){obj.position.y+=Math.abs(Math.sin(k*Math.PI*ms/110))*.18;obj.rotation.z=-.22;const st=Math.floor(k*ms/220);if(st!==obj.userData.stp){obj.userData.stp=st;Sound.step()}}
      else if(obj.wheels)obj.wheels.forEach(w=>w.rotation.z-=.4);
      if(o.follow){trail.lerp(obj.position.clone().addScaledVector(dir,-1.8),.2);o.follow.position.set(trail.x,groundY(trail.x,trail.z),trail.z);o.follow.rotation.y=obj.rotation.y}
    });
    if(obj.userData.dtok!==tok)return;
  }
  if(obj.userData.dtok!==tok)return;
  obj.position.copy(to);obj.position.y=groundY(to.x,to.z);if(o.run)obj.rotation.z=0;
}
function freeNear(center,dist){                           // その地点から dist ほど離れた、通れる陸の場所（登場・退場の位置）
  const g=navBlocked(),{S,x0,z0,nx,nz}=NAV;
  for(let t=0;t<48;t++){const a=t*2.4,d=dist*(1-Math.floor(t/12)*.15),x=center.x+Math.cos(a)*d,z=center.z+Math.sin(a)*d,i=Math.round((x-x0)/S),j=Math.round((z-z0)/S);
    if(i>=0&&j>=0&&i<nx&&j<nz&&!g[j*nx+i]&&!allPts.some(q=>(q.x-x)**2+(q.z-z)**2<9))return new V3(x,worldY(x,z),z)}
  {const v=center.clone().add(new V3(dist*.5,0,-dist*.5));v.y=worldY(v.x,v.z);return v}
}
async function moveObj(g,a,b,ms){                        // 距離に応じた速さで走らせる（カメラが追いつく速さ）
  ms=Math.max(ms,a.distanceTo(b)/14*1000);
  const d=b.clone().sub(a);if(d.lengthSq()>.0001)g.rotation.y=Math.atan2(-d.z,d.x);
  await anim(ms,k=>{g.position.lerpVectors(a,b,ease(k));if(g.wheels)g.wheels.forEach(w=>w.rotation.z-=.4)});
}
function ensureRunner(){                                  // モッズコートの警察官（ダッシュ用・ふだんは非表示）
  if(patrol.runner)return patrol.runner;
  const r=makeDoll({color:0x5f6b3f,job:'モッズ警察官',gender:'m',scale:1.25});r.visible=false;worldG.add(r);patrol.runner=r;return r;
}
async function runObj(o,a,b,ms){                          // ダッシュ：体を前に傾けて、はずみながら走る
  ms=Math.max(ms,a.distanceTo(b)/17*1000);
  const d=b.clone().sub(a);if(d.lengthSq()>.0001)o.rotation.y=Math.atan2(-d.z,d.x);
  await anim(ms,k=>{o.position.lerpVectors(a,b,k);o.position.y=a.y+Math.abs(Math.sin(k*Math.PI*ms/110))*.18;o.rotation.z=-.22;if(Math.floor(k*ms/220)!==o.userData.stp){o.userData.stp=Math.floor(k*ms/220);Sound.step()}});
  o.rotation.z=0;
}
async function announceGo(obj,dir,runner){                // 動き出す前に：その人物にズームして「今から行くぞ」の動き
  Cam.followObj=obj;Cam.followDist=7.5;
  if(runner){                                              // ダッシュ警官：しゃがんで構える → 一気に飛び出す
    obj.rotation.y=Math.atan2(-dir.z,dir.x);
    await anim(1500,k=>{const s=k<.65?1-.2*(k/.65):.8+.35*Math.sin((k-.65)/.35*Math.PI*.5);obj.scale.set(1.25,1.25*s,1.25);obj.rotation.z=-.1*k});
    obj.scale.setScalar(1.25);
  }else{                                                   // パトカー：サイレン点灯・エンジンをふかす
    obj.rotation.y=Math.atan2(-dir.z,dir.x);patrol.siren=true;Sound.siren();
    const bx=obj.position.clone();
    await anim(1700,k=>{obj.position.set(bx.x+Math.sin(k*70)*.05,bx.y,bx.z+Math.cos(k*61)*.05);if(obj.wheels)obj.wheels.forEach(w=>w.rotation.z-=.8);if(patrol.off)patrol.off.position.y=.46+Math.abs(Math.sin(k*Math.PI*3))*.12});
    obj.position.copy(bx);
  }
  Cam.followDist=null;
}
V.policeDispatch=async(p,dash)=>{                         // 警察署 → 逮捕されるプレイヤーのマスまで
  const c=cars[p.id];if(!c||!patrol)return;
  if(dash){                                                // ごくまれに：モッズコートの警察官がダッシュで来る
    const r=ensureRunner();r.visible=true;r.position.copy(PATROL_HOME);
    const target=c.g.position.clone().add(new V3(1.6,0,1.1));target.y=worldY(target.x,target.z);
    await announceGo(r,target.clone().sub(r.position),true);
    Cam.followObj=r;await driveTo(r,target,17,{run:true});
    await anim(500,k=>{r.position.y=groundY(r.position.x,r.position.z)+Math.abs(Math.sin(k*Math.PI*2))*.3});Cam.followObj=null;return;
  }
  const target=c.g.position.clone().add(new V3(2.1,0,1.4)).setY(0);
  await announceGo(patrol.g,target.clone().sub(patrol.g.position),false);
  Cam.followObj=patrol.g;
  await driveTo(patrol.g,target,14);
  await anim(600,k=>{patrol.off.position.y=.46+Math.abs(Math.sin(k*Math.PI*2))*.25});          // 警官：逮捕だ！
  Cam.followObj=null;
};
function policeGoHome(dash){                              // 警察は、勝手に署へ帰る。待たない：帰りはじめたら、プレイはすぐ続けられる
  if(!patrol)return;
  if(dash){const r=ensureRunner(),p0=driveTo(r,PATROL_HOME.clone(),17,{run:true}),my=r.userData.dtok;p0.then(()=>{if(r.userData.dtok===my)r.visible=false});return}
  const p0=driveTo(patrol.g,PATROL_HOME.clone(),14),my=patrol.g.userData.dtok;
  p0.then(()=>{if(patrol.g.userData.dtok===my)patrol.siren=false});
}
V.policeLeave=async(p,dash)=>{                            // 保釈金：そのまま払って終わり。警察は署へ戻る（待たずに）
  policeGoHome(dash);
};
V.policeTake=async(p,dash)=>{                             // 連行：署の隣の檻へ
  const c=cars[p.id];if(!c||!patrol)return;
  p.inJail=true;c.anim=true;
  if(dash){                                                // ダッシュ警官が、そのまま車を連れて走って署へ
    const r=ensureRunner();Cam.followObj=r;
    await driveTo(r,JAIL_GATE.clone(),15,{run:true,follow:c.g});                 // 車を連れて、障害物をよけながら署へ
    r.rotation.z=0;layoutAll();const to=c.target.clone();
    await anim(800,k=>c.g.position.lerpVectors(c.g.position.clone(),to,.25+k*.75));c.g.position.copy(to);
    c.anim=false;Cam.followObj=null;policeGoHome(true);return;
  }
  Cam.followObj=patrol.g;
  const a=c.g.position.clone(),pp=patrol.g.position.clone();
  await anim(500,k=>c.g.position.lerpVectors(a,pp,ease(k)));
  c.g.visible=false;                                      // パトカーの中
  await driveTo(patrol.g,JAIL_GATE.clone(),14);
  layoutAll();c.g.position.copy(JAIL_GATE);c.g.visible=true;c.g.rotation.y=0;
  const to=c.target.clone();
  await anim(900,k=>c.g.position.lerpVectors(JAIL_GATE,to,ease(k)));                         // 檻の中へ
  c.anim=false;Cam.followObj=null;
  policeGoHome(false);                                                                          // 警察は勝手に帰る（待たない）
};
V.release=async p=>{                                      // 釈放：警察がパトカーで、元いたマスまで送ってくれる
  const c=cars[p.id];if(!c||!patrol)return;
  p.inJail=false;c.anim=true;Cam.followObj=patrol.g;
  await driveTo(patrol.g,JAIL_GATE.clone(),14);                   // 檻まで迎えに来る
  const a=c.g.position.clone();
  await anim(600,k=>c.g.position.lerpVectors(a,JAIL_GATE,ease(k)));c.g.visible=false;       // パトカーに乗る
  layoutAll();const to=c.target.clone(),drop=to.clone().add(new V3(2.1,0,1.4));drop.y=worldY(drop.x,drop.z);
  await driveTo(patrol.g,drop,14);                                        // 元のマスへ送り届ける
  c.g.position.copy(to);c.g.visible=true;
  await anim(500,k=>{c.g.position.y=to.y+Math.abs(Math.sin(k*Math.PI*2))*.25});
  Cam.followObj=null;c.anim=false;
  policeGoHome(false);
};
/* ---------- 取り立て屋：黒い車にサングラスの男たち。手形が溜まると、真後ろに張り付いてついてくる ---------- */
function buildThugCar(){
  const v=new THREE.Group();v.wheels=[];
  mesh(new THREE.BoxGeometry(1.7,.3,.84),mat(0x0b0b10,140),0,.32,0,v);
  mesh(new THREE.BoxGeometry(.9,.26,.8),mat(0x0b0b10,140),-.05,.58,0,v);
  mesh(new THREE.BoxGeometry(.5,.18,.78),mat(0x0b0b10,140),.65,.5,0,v);
  mesh(new THREE.BoxGeometry(.92,.1,.7),mat(0x24303a,160),-.05,.64,0,v);                    // スモークの窓
  [-.3,.3].forEach(z=>mesh(new THREE.SphereGeometry(.07,8,6),mat(0xfff3a0,100,{emissive:0x886600}),.86,.38,z,v));
  [[.55,.45],[.55,-.45],[-.55,.45],[-.55,-.45]].forEach(a=>addWheel(v,a[0],.17,a[1],.17,.14));
  [[.28,-.17],[.28,.17],[-.3,0]].forEach((s2,i)=>{const d=makeDoll({color:0x15151a,job:'取り立て屋',gender:'m',scale:.92});d.position.set(s2[0],.49,s2[1]);v.add(d)});
  v.visible=false;worldG.add(v);return v;
}
const thugOf=c=>c.thugs||(c.thugs={g:buildThugCar(),following:false});
const fwdOf=c=>new V3(Math.cos(c.g.rotation.y),0,-Math.sin(c.g.rotation.y));        // 車の進行方向
V.thugsArrive=async p=>{                                  // 遠くから現れる：ズーム → エンジンをふかす → 真後ろへ
  const c=cars[p.id];if(!c)return;
  const t=thugOf(c),out=c.g.position.clone().setY(0).normalize();
  const spawn=freeNear(c.g.position,34);
  t.following=false;t.g.visible=true;t.g.position.copy(spawn);
  const d0=c.g.position.clone().sub(spawn);t.g.rotation.y=Math.atan2(-d0.z,d0.x);
  Cam.followObj=t.g;Cam.followDist=7.5;Sound.rumble();
  const bx=spawn.clone();
  await anim(1800,k=>{t.g.position.set(bx.x+Math.sin(k*60)*.04,bx.y,bx.z+Math.cos(k*53)*.04);t.g.wheels.forEach(w=>w.rotation.z-=.7)});   // 「今から行くぞ」
  Cam.followDist=null;
  const behind=c.g.position.clone().addScaledVector(fwdOf(c),-2.4).setY(0);
  await driveTo(t.g,behind,15);
  t.following=true;Cam.followObj=null;
};
V.thugsLeave=async p=>{                                   // 引き上げる
  const c=cars[p.id];if(!c||!c.thugs)return;
  const t=c.thugs;t.following=false;
  const out=t.g.position.clone().setY(0).normalize(),away=t.g.position.clone().addScaledVector(out.lengthSq()?out:new V3(1,0,0),36).setY(0);
  await driveTo(t.g,freeNear(t.g.position,34),15);
  t.g.visible=false;
};
function updateThugs(dt){                                 // ついてくる：自分の車の真後ろにべったり
  for(const id in cars){
    const c=cars[id],t=c.thugs;if(!t||!t.following||t.busy)continue;
    const jailed=c.p.inJail||!c.g.visible;                 // 留置中・連行中は、留置所の前で待つ
    const want=jailed?JAIL_GATE.clone().add(new V3(-2.5,0,3)):c.g.position.clone().addScaledVector(fwdOf(c),-2.4);want.y=groundY(want.x,want.z);
    if(t.g.position.distanceTo(want)>5){                   // 離れたら、障害物をよける道すじで追いかける
      t.busy=true;driveTo(t.g,want,15).then(()=>{t.busy=false},()=>{t.busy=false});continue;
    }
    const before=t.g.position.clone();
    t.g.position.lerp(want,1-Math.exp(-dt*5));
    const d=t.g.position.clone().sub(before);if(d.lengthSq()>1e-6)t.g.wheels.forEach(w=>w.rotation.z-=Math.sqrt(d.lengthSq())*2.4);
    if(!jailed)t.g.rotation.y+=angDiff(t.g.rotation.y,c.g.rotation.y)*(1-Math.exp(-dt*6));
  }
}
function updateLottery(dt){lotteryDrums.forEach(d=>d.rotation.x+=dt*(d.userData.fast||1.6))}
V.garagara=async(p,sqId,r,hit,grade)=>{                   // ガラガラを回す → 玉が出る。ほしい玉のときは確定演出
  const site=lotterySites.find(q=>q.k==='draw'&&q.ok&&q.id===String(sqId))||lotterySites.find(q=>q.k==='draw'&&q.ok);
  if(!site||!site.g){V.bigNum(r);await sleep(900);return}
  const az0=Cam.userAz,drum=site.drum,W=(x,y,z)=>site.g.localToWorld(new V3(x,y,z));
  Cam.followObj={position:W(0,2.2,.6)};Cam.followDist=11*(aspect()<1?1.25:1);Cam.followEl=.3;Cam.userAz=site.g.rotation.y;
  V.roulLabel(grade?'宝くじ：等級の抽選（金の玉なら1等！）':'宝くじ抽選会：当せん番号',p.id);
  drum.userData.fast=13;await sleep(700);
  let tick=0;await anim(hit?2600:1500,k=>{const t=Math.floor(k*(hit?26:15));if(t!==tick){tick=t;Sound.tick()}});
  if(hit){                                                 // 確定演出：虹色の光・ガラガラが金色に・ファンファーレ
    V.garaFx(true);V.banner('✨ 確定！！ ✨');Sound.fanfare();Cam.shake=.5;
    const glow=mesh(new THREE.SphereGeometry(1.5,16,12),new THREE.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.5}),0,0,0,drum);
    drum.userData.fast=24;await anim(1500,k=>{glow.scale.setScalar(1+Math.sin(k*20)*.15);glow.material.opacity=.3+.3*Math.sin(k*30)});drum.remove(glow);
  }
  drum.userData.fast=3;
  const col=grade?(r>=9?0xffd23f:r>=6?0xdfe6ee:0xff5a5f):RAINBOW[r-1],txt=grade?(r>=9?'1等':r>=6?'2等':'3等'):String(r);
  const ball=mesh(new THREE.SphereGeometry(.42,18,14),mat(col,140,grade&&r>=9?{emissive:0x886600}:undefined),0,0,0,worldG),a=W(.6,1.6,.3),b=W(0,.85,2.4);
  const tag=new THREE.Sprite(new THREE.SpriteMaterial({map:canvasTex(128,128,(c)=>{c.font=`900 ${grade?64:96}px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.lineWidth=14;c.strokeStyle='#3b2f4a';c.fillStyle='#fff';c.strokeText(txt,64,68);c.fillText(txt,64,68)}),transparent:true,depthTest:false}));
  tag.scale.set(1.6,1.6,1);tag.renderOrder=9;worldG.add(tag);
  Sound.pop();
  await anim(900,k=>{ball.position.lerpVectors(a,b,easeOut(k));ball.position.y+=Math.sin(k*Math.PI)*1.4+(k>.7?Math.abs(Math.sin((k-.7)*20))*.2:0);ball.rotation.x+=.3;tag.position.copy(ball.position).setY(ball.position.y+.95)});
  if(hit){V.confetti(b.clone().setY(1.5));Sound.good()}else Sound.spinStop();
  if(!grade)V.bigNum(r);
  await sleep(hit?1900:1300);
  worldG.remove(ball);worldG.remove(tag);drum.userData.fast=0;V.garaFx(false);V.roulLabel('');
  Cam.followObj=null;Cam.followDist=null;Cam.followEl=null;Cam.userAz=az0;
};
function updatePolice(dt){
  if(!patrol)return;
  patrol.t+=dt;const on=Math.floor(patrol.t*4)%2===0;
  if(patrol.siren){patrol.l1.visible=on;patrol.l2.visible=!on;patrol.sl1.visible=on;patrol.sl2.visible=!on}
  else{patrol.l1.visible=patrol.l2.visible=false;patrol.sl1.visible=patrol.sl2.visible=true}
}

/* ---------- 人形（ピン） ---------- */
const lookOf=c=>c?{color:c.cloth,gender:c.gender,skin:c.skin,hair:c.hair,style:c.style,av3:c.av3}:{};
const LOOK={
 '会社員':{body:0x2a3b6e,acc:['tie','bag']},'販売員':{body:0xffffff,acc:['apron:0xff9a3d']},'コック':{body:0xffffff,hat:'toque'},
 '美容師':{body:0x222222,acc:['pouch']},'大工':{body:0xd98c2b,hat:'helmet:0xffd23f',acc:['belt']},'バス運転手':{body:0x2e5aa8,hat:'peaked:0x1d2f58',acc:['glove']},
 '農家':{body:0x3d6fb5,hat:'straw'},'警察官':{body:0x2a4a9a,hat:'peaked:0x16286a',acc:['badge']},'モッズ警察官':{body:0x5f6b3f,acc:['mod','badge']},'取り立て屋':{body:0x15151a,acc:['shades','tie']},'消防士':{body:0xd6402b,hat:'helmet:0xe8302b'},
 '保育士':{body:0xffffff,acc:['apron:0xff9ec4']},'動画配信者':{body:0x7a5cff,acc:['phones']},'医者':{body:0xffffff,acc:['stetho']},
 '弁護士':{body:0x333344,acc:['badge','bag']},'パイロット':{body:0x1d2f58,hat:'peaked:0x1d2f58',acc:['epaulet']},'エンジニア':{body:0x4a8f5a,acc:['laptop']},
 '教師':{body:0xb9926b,acc:['pointer']},'研究者':{body:0xffffff,acc:['glasses']},'建築家':{body:0x222222,acc:['roll']},'獣医':{body:0x5cb85c,acc:['badge']},
 'デザイナー':{body:0x2b2b3a,hat:'beret:0x4a6fd0',acc:['glasses','roll']},'花屋':{body:0xffffff,acc:['apron:0x4cd68a','flower']},'パティシエ':{body:0xffffff,hat:'toque',acc:['apron:0xff9ec4']},
 'カメラマン':{body:0x4a5a3a,acc:['camera']},'介護士':{body:0x8fd1d9,acc:['apron:0xffffff']},'郵便配達員':{body:0xe8302b,hat:'peaked:0xd6402b',acc:['bag']},'飼育員':{body:0x6a8f3a,hat:'peaked:0x4a6a2a',acc:['apron:0x8b5a2b']},
 '電気工事士':{body:0x2e4a8a,hat:'helmet:0xffd23f',acc:['belt']},'ミュージシャン':{body:0x1b1b22,acc:['guitar']},'作家':{body:0x6b4a2a,hat:'beret:0x2a6a4a',acc:['pen','glasses']},'税理士':{body:0x333344,acc:['tie','glasses','calc']},
 '映画監督':{body:0x111116,hat:'beret:0x111116',acc:['megaphone']},'通訳':{body:0xf4f4f4,acc:['phones','badge']},
 '看護師':{body:0xffd6e4,hat:'nursecap',acc:['stetho']},'漁師':{body:0x2f6fa8,hat:'band',acc:['fish']},'配達ドライバー':{body:0x3a8f5a,hat:'peaked:0x2a6a40',acc:['box']},
 'バリスタ':{body:0xffffff,acc:['apron:0x5a3a22','cup']},'薬剤師':{body:0xffffff,acc:['glasses','pill']},'声優':{body:0xff7ab0,acc:['phones','mic']},
 '公認会計士':{body:0x3a3a4a,acc:['tie','glasses','calc']},'漫画家':{body:0xf2c94c,hat:'beret:0x8a2a2a',acc:['pen']},
 'ゲームクリエイター':{body:0x3fb5d9,acc:['pad']},'プロスポーツ選手':{body:0xff6a2b,acc:['ball']},'宇宙飛行士':{body:0xf4f4f4,hat:'visor'}
};
function makeDollOld(o){
  const g=new THREE.Group(),look=o.job?LOOK[o.job]||{}:{};
  const body=look.body??o.color;
  const male=o.gender==='m',skin=o.skin||0xffd9b3;
  if(male){mesh(G_('dbodyM',()=>new THREE.CylinderGeometry(.15,.125,.34,18)),mat(body,90),0,.17,0,g);                     // 男性：肩幅が広く、まっすぐな体つき
    mesh(G_('dshould',()=>new THREE.SphereGeometry(.15,14,8,0,Math.PI*2,0,Math.PI*.5)),mat(body,90),0,.33,0,g).scale.set(1,.28,1.12)}
  else mesh(G_('dbody',()=>new THREE.CylinderGeometry(.1,.15,.34,18)),mat(body,90),0,.17,0,g);
  mesh(G_('dhead',()=>new THREE.SphereGeometry(.13,20,16)),mat(skin,60),0,.47,0,g);
  [-.05,.05].forEach(z=>{                                         // 顔：つやのある目・ほっぺ・にっこり口
    if(o.joy){const j=mesh(G_('djoy',()=>new THREE.TorusGeometry(.024,.0065,4,9,Math.PI)),mat(0x2a2233,40),.125,.5,z,g);j.rotation.y=Math.PI/2}     // 喜び：目をとじた「^ ^」
    else{mesh(G_('deye',()=>new THREE.SphereGeometry(.021,8,8)),mat(0x2a2233,140),.118,.495,z,g);
    mesh(G_('dglint',()=>new THREE.SphereGeometry(.007,5,5)),mat(0xffffff,140,{emissive:0xffffff}),.137,.502,z+.006,g)}
    if(!male)mesh(G_('dcheek',()=>new THREE.SphereGeometry(.022,6,6)),mat(0xff9aa8,30),.108,.455,z*1.7,g).scale.set(.5,.7,1);
    if(male){const b=mesh(G_('dbrow',()=>new THREE.BoxGeometry(.012,.014,.05)),mat(o.old?0xdddde2:0x2a2018,30),.122,.535,z*1.05,g);b.rotation.x=z>0?.25:-.25}   // 男性：きりっとした眉
    else if(o.gender==='f')mesh(G_('dlash',()=>new THREE.BoxGeometry(.008,.008,.03)),mat(0x2a2233,30),.128,.52,z*1.35,g);                                    // 女性：まつげ
  });
  {const sm=mesh(G_('dsmile',()=>new THREE.TorusGeometry(.03,.007,5,10,Math.PI)),mat(0x8a3a3a,40),.124,.452,0,g);sm.rotation.set(o.sad?0:Math.PI,Math.PI/2,0);if(o.sad)sm.position.y=.428;if(o.joy)sm.scale.set(1.35,1.35,1)}
  [-1,1].forEach(sd=>{                                            // うで（服の色）と手
    const up=o.pose==='up'||(o.pose==='wave'&&sd>0),w=male?.03:0;
    if(up){const pv=new THREE.Group();pv.position.set(.01,.36,sd*(.17+w));g.add(pv);              // 肩を軸に、手をふれるようにまとめておく
      const a=mesh(G_('darm',()=>new THREE.CylinderGeometry(.028,.032,.17,8)),mat(body,90),0,.03,0,pv);a.rotation.x=sd*.55;
      mesh(G_('dhand',()=>new THREE.SphereGeometry(.033,8,6)),mat(skin,60),0,.115,sd*.05,pv);
      if(o.pose==='wave'&&sd>0)g.userData.wave=pv;return}
    const a=mesh(G_('darm',()=>new THREE.CylinderGeometry(.028,.032,.17,8)),mat(body,90),.01,.2,sd*(.135+w),g);a.rotation.x=sd*-.28;
    mesh(G_('dhand',()=>new THREE.SphereGeometry(.033,8,6)),mat(skin,60),.01,.115,sd*(.16+w),g);
  });
  if(o.prison){for(let k=0;k<4;k++){const y=.06+k*.082,r=.15-.05*(y/.34)+.006,t=mesh(new THREE.TorusGeometry(r,.012,5,20),mat(0x1b1b22,20),0,y,0,g);t.rotation.x=Math.PI/2}}      // 囚人服：黒い横しま
  if(look.body!==undefined&&o.color!==undefined)mesh(G_('dscarf',()=>new THREE.TorusGeometry(.105,.03,6,14)),mat(o.color,90),0,.335,0,g).rotation.x=Math.PI/2;   // 制服でも選んだ服の色がマフラーで見える
  if(o.gender){                                                   // 髪型（えらべる）・髪の色・スカート。75歳からは白髪
    const hc=o.old?0xe9e9ee:(o.hair??0x4a3426),hm=mat(hc,40),st=o.style||(o.gender==='m'?'short':o.gender==='f'?'long':'tuft');
    if(st==='buzz')mesh(G_('hbuzz',()=>new THREE.SphereGeometry(.135,14,8,0,Math.PI*2,0,Math.PI*.36)),hm,-.008,.475,0,g);
    else{
      mesh(G_('hcap',()=>new THREE.SphereGeometry(.142,14,8,0,Math.PI*2,0,Math.PI*.4)),hm,-.005,.48,0,g);
      mesh(G_('hback',()=>new THREE.SphereGeometry(.142,14,8,Math.PI+.95,Math.PI*2-1.9,Math.PI*.38,Math.PI*.36)),hm,-.005,.48,0,g);
    }
    if(st==='short')mesh(G_('hfront',()=>new THREE.BoxGeometry(.05,.04,.16)),hm,.1,.6,0,g);
    if(st==='spiky')[[.07,0],[0,.07],[0,-.07],[-.07,0],[0,0],[.04,.05],[.04,-.05]].forEach(([x,z],i)=>{const c=mesh(G_('hspike',()=>new THREE.ConeGeometry(.035,.11,5)),hm,x,.63-Math.abs(x)*.3-Math.abs(z)*.3,z,g);c.rotation.set(z*5,0,-x*5)});
    if(st==='bob'){mesh(G_('hbob',()=>new THREE.BoxGeometry(.08,.15,.27)),hm,-.105,.43,0,g);[-.128,.128].forEach(z=>mesh(G_('hside',()=>new THREE.SphereGeometry(.05,8,6)),hm,-.01,.41,z,g).scale.set(1,1.5,.8));mesh(G_('hfront',()=>new THREE.BoxGeometry(.05,.04,.16)),hm,.1,.585,0,g).scale.set(1,1,1.3)}
    if(st==='long'){mesh(G_('hlong',()=>new THREE.BoxGeometry(.07,.24,.25)),hm,-.115,.38,0,g);[-.125,.125].forEach(z=>mesh(G_('hside',()=>new THREE.SphereGeometry(.05,8,6)),hm,-.02,.4,z,g))}
    if(st==='pony'){mesh(G_('hpony',()=>new THREE.SphereGeometry(.06,8,6)),hm,-.16,.55,0,g);const t=mesh(G_('hponyT',()=>new THREE.ConeGeometry(.05,.24,7)),hm,-.2,.41,0,g);t.rotation.z=Math.PI-.25}
    if(st==='bun')mesh(G_('hbun',()=>new THREE.SphereGeometry(.065,10,8)),hm,-.03,.645,0,g);
    if(st==='twin')[-1,1].forEach(sd=>{mesh(G_('htwin',()=>new THREE.SphereGeometry(.055,8,6)),hm,-.04,.45,sd*.17,g).scale.set(.9,1.9,.9);mesh(G_('htwinB',()=>new THREE.SphereGeometry(.028,6,6)),mat(0xff6fa5,80),-.03,.55,sd*.15,g)});
    if(st==='tuft'){mesh(G_('htuft',()=>new THREE.ConeGeometry(.04,.1,6)),hm,0,.64,0,g);mesh(G_('hside2',()=>new THREE.SphereGeometry(.05,8,6)),hm,-.08,.42,.1,g)}
    if(o.gender==='f'){
      mesh(G_('dskirt',()=>new THREE.CylinderGeometry(.1,.21,.13,14)),mat(body,90),0,.08,0,g);
      if(st==='long'||st==='bob')mesh(G_('hribbon',()=>new THREE.SphereGeometry(.035,6,6)),mat(0xff6fa5,80),-.02,.62,.1,g);
    }
  }
  const part=(s)=>{const a=s.split(':');return[a[0],a[1]?parseInt(a[1]):null]};
  if(look.hat){
    const[h,c]=part(look.hat);
    if(h==='toque'){mesh(new THREE.CylinderGeometry(.12,.1,.18,10),mat(0xffffff),0,.66,0,g);mesh(new THREE.SphereGeometry(.15,10,8),mat(0xffffff),0,.78,0,g)}
    if(h==='helmet'){const m=mesh(new THREE.SphereGeometry(.15,12,8,0,Math.PI*2,0,Math.PI/2),mat(c,100),0,.52,0,g);mesh(new THREE.CylinderGeometry(.17,.17,.02,12),mat(c,100),0,.52,0,g)}
    if(h==='peaked'){mesh(new THREE.CylinderGeometry(.15,.15,.1,12),mat(c,70),0,.6,0,g);mesh(new THREE.BoxGeometry(.14,.02,.2),mat(0x111111),.1,.56,0,g)}
    if(h==='straw'){mesh(new THREE.CylinderGeometry(.28,.28,.02,16),mat(0xf0d48a,20),0,.57,0,g);mesh(new THREE.CylinderGeometry(.12,.13,.1,12),mat(0xf0d48a,20),0,.63,0,g)}
    if(h==='nursecap'){mesh(new THREE.BoxGeometry(.1,.07,.2),mat(0xffffff,60),.03,.62,0,g);mesh(new THREE.BoxGeometry(.012,.04,.04),mat(0xe8454c),.085,.625,0,g);mesh(new THREE.BoxGeometry(.012,.014,.09),mat(0xe8454c),.085,.625,0,g)}
    if(h==='band'){const t=mesh(new THREE.TorusGeometry(.135,.02,6,16),mat(0xffffff,40),0,.55,0,g);t.rotation.x=Math.PI/2;mesh(new THREE.SphereGeometry(.03,6,6),mat(0xffffff,40),-.14,.55,.03,g)}
    if(h==='beret'){const m=mesh(new THREE.SphereGeometry(.16,12,8),mat(c,40),-.02,.61,.02,g);m.scale.set(1,.38,1);mesh(new THREE.CylinderGeometry(.012,.012,.05,5),mat(c,40),-.02,.68,.02,g)}
    if(h==='visor'){mesh(new THREE.SphereGeometry(.19,12,10),new THREE.MeshPhongMaterial({color:0xcfe9ff,transparent:true,opacity:.45,shininess:120}),0,.47,0,g)}
  }
  (look.acc||[]).forEach(s=>{
    const[a,c]=part(s);
    if(a==='tie')mesh(new THREE.BoxGeometry(.03,.2,.04),mat(0xe8454c),.13,.22,0,g);
    if(a==='bag')mesh(new THREE.BoxGeometry(.1,.1,.08),mat(0x553322),.0,.1,.17,g);
    if(a==='apron')mesh(new THREE.BoxGeometry(.04,.22,.2),mat(c,60),.13,.14,0,g);
    if(a==='pouch')mesh(new THREE.BoxGeometry(.08,.08,.08),mat(0xc9a36a),.0,.08,-.16,g);
    if(a==='belt')mesh(new THREE.CylinderGeometry(.14,.14,.04,12),mat(0x7a4a2a),0,.1,0,g);
    if(a==='glove'){mesh(new THREE.SphereGeometry(.045,6,6),mat(0xffffff),.02,.14,.17,g);mesh(new THREE.SphereGeometry(.045,6,6),mat(0xffffff),.02,.14,-.17,g)}
    if(a==='badge')mesh(new THREE.CylinderGeometry(.035,.035,.02,10),mat(0xffd23f,120),.13,.26,.05,g).rotation.z=Math.PI/2;
    if(a==='phones'){const t=mesh(new THREE.TorusGeometry(.14,.025,6,14,Math.PI),mat(0x222222),0,.52,0,g);t.rotation.y=Math.PI/2}
    if(a==='mod'){                                                  // モッズコート：オリーブ色の長いコート＋ファーつきフード
      mesh(new THREE.CylinderGeometry(.12,.23,.34,14),mat(0x5f6b3f,50),0,.1,0,g);
      const hd=mesh(new THREE.SphereGeometry(.17,12,8,Math.PI*.55,Math.PI*.9,0,Math.PI*.8),mat(0x5f6b3f,50),-.07,.52,0,g);hd.rotation.y=Math.PI;
      const fur=mesh(new THREE.TorusGeometry(.125,.035,6,16),mat(0xd9c7a0,20),.045,.49,0,g);fur.rotation.y=Math.PI/2;
      [-.13,.13].forEach(z=>mesh(new THREE.BoxGeometry(.05,.06,.07),mat(0x4e5a32,50),.16,.1,z*.85,g));
    }
    if(a==='shades'){mesh(new THREE.BoxGeometry(.03,.05,.17),mat(0x050508,140),.13,.5,0,g);mesh(new THREE.BoxGeometry(.012,.012,.2),mat(0x050508,60),.12,.52,0,g)}   // サングラス
    if(a==='stetho'){const t=mesh(new THREE.TorusGeometry(.09,.015,6,12),mat(0x222222),.1,.3,0,g);t.rotation.y=Math.PI/2}
    if(a==='epaulet'){[-.1,.1].forEach(z=>mesh(new THREE.BoxGeometry(.05,.02,.06),mat(0xffd23f,120),0,.33,z,g))}
    if(a==='laptop')mesh(new THREE.BoxGeometry(.12,.02,.16),mat(0x888899),.1,.12,.15,g);
    if(a==='pointer')mesh(new THREE.CylinderGeometry(.008,.008,.35,5),mat(0xdddddd),.1,.25,.16,g).rotation.z=.8;
    if(a==='glasses')[-.05,.05].forEach(z=>mesh(new THREE.TorusGeometry(.03,.007,5,10),mat(0x111111),.13,.5,z,g).rotation.y=Math.PI/2);
    if(a==='roll')mesh(new THREE.CylinderGeometry(.03,.03,.2,8),mat(0xf3f0e0),.1,.18,-.15,g).rotation.x=Math.PI/2;
    if(a==='pad')mesh(new THREE.BoxGeometry(.08,.03,.14),mat(0x222222),.12,.14,.15,g);
    if(a==='flower'){[[.1,.15,.16],[.12,.2,.19],[.09,.2,.13]].forEach(([x,y,z],i)=>mesh(new THREE.SphereGeometry(.035,6,6),mat([0xff6fa5,0xffd23f,0xff9a3d][i],60),x,y,z,g));mesh(new THREE.CylinderGeometry(.008,.008,.12,5),mat(0x3a8f3a),.1,.1,.16,g)}
    if(a==='camera'){mesh(new THREE.BoxGeometry(.08,.06,.1),mat(0x222222,60),.13,.2,.1,g);mesh(new THREE.CylinderGeometry(.025,.025,.05,8),mat(0x8888a0,120),.18,.2,.1,g).rotation.z=Math.PI/2}
    if(a==='guitar'){mesh(new THREE.SphereGeometry(.07,8,6),mat(0xb5763a,60),.1,.1,.12,g).scale.set(1,1.2,.5);const n=mesh(new THREE.CylinderGeometry(.01,.01,.2,5),mat(0x5a3a22),.1,.24,.12,g);n.rotation.z=.2}
    if(a==='megaphone'){const m=mesh(new THREE.ConeGeometry(.06,.14,10),mat(0xffd23f,80),.17,.22,.12,g);m.rotation.z=-Math.PI/2}
    if(a==='fish'){const f=mesh(new THREE.SphereGeometry(.06,8,6),mat(0x7fb8e0,120),.1,.12,.17,g);f.scale.set(1.9,.8,.5);mesh(new THREE.ConeGeometry(.045,.07,4),mat(0x7fb8e0,120),-.02,.12,.17,g).rotation.z=-Math.PI/2}
    if(a==='box')mesh(new THREE.BoxGeometry(.14,.12,.14),mat(0xc9a36a,30),.13,.14,.0,g);
    if(a==='cup'){mesh(new THREE.CylinderGeometry(.035,.028,.08,10),mat(0xffffff,80),.1,.15,.17,g);mesh(new THREE.CylinderGeometry(.03,.03,.01,10),mat(0x5a3a22,40),.1,.19,.17,g)}
    if(a==='pill'){const c1=mesh(new THREE.SphereGeometry(.03,8,6),mat(0xe8454c,100),.135,.25,.04,g);c1.scale.set(.6,1,1.6);mesh(new THREE.SphereGeometry(.03,8,6),mat(0xffffff,100),.135,.25,.075,g).scale.set(.6,1,1.2)}
    if(a==='mic'){mesh(new THREE.CylinderGeometry(.012,.012,.14,6),mat(0x333344),.1,.2,.17,g);mesh(new THREE.SphereGeometry(.035,8,6),mat(0x888899,120),.1,.29,.17,g)}
    if(a==='calc')mesh(new THREE.BoxGeometry(.03,.12,.09),mat(0x222233,60),.11,.14,-.17,g);
    if(a==='pen'){const q=mesh(new THREE.CylinderGeometry(.008,.008,.22,5),mat(0x222222),.1,.22,.17,g);q.rotation.z=-.5;mesh(new THREE.ConeGeometry(.012,.04,5),mat(0xdddddd,140),.155,.12,.17,g).rotation.z=Math.PI-.5}
    if(a==='ball')mesh(new THREE.SphereGeometry(.06,8,8),mat(0xffffff),.12,.1,.15,g);
  });
  if(o.rank){                                                   // ランクアップ後：金の肩章と金バッジ
    [-.1,.1].forEach(z=>mesh(new THREE.BoxGeometry(.06,.025,.08),mat(0xffd23f,140,{emissive:0x664400}),0,.34,z,g));
    mesh(new THREE.CylinderGeometry(.04,.04,.02,10),mat(0xffd23f,140,{emissive:0x664400}),.145,.24,-.06,g).rotation.z=Math.PI/2;
    mesh(new THREE.SphereGeometry(.03,8,6),mat(0xffd23f,140,{emissive:0x664400}),0,.75,0,g);
  }
  g.scale.setScalar(o.scale||1);return g;
}
const petMats={};
const petMat=c=>petMats[c]||(petMats[c]=new THREE.MeshStandardMaterial({color:c,roughness:.82,metalness:0}));   // アバターと同じ、つやを抑えたやわらかい質感
function petBreed(species,col){const d=PET_DEF[species]||PET_DEF.dog,b=d.breeds.find(b=>b[1]===col);return b?b[0]:''}   // 色から犬種・猫種を引く（色は種類ごとにちがう）
function makePet(scale=1,col=0xb5763a,species='dog',sit=false){   // ペット：アバターと同じ、角の丸い箱で作る（四角い目・ほっぺ）。大きな頭・短い足のちびキャラ。前が +x。犬種・猫種で耳・しっぽ・もようが変わる
  const g=new THREE.Group(),f=new THREE.Group();f.rotation.y=Math.PI/2;g.add(f);   // 下では前を +z として組む
  const br=petBreed(species,col),cat=species==='cat';
  if(br==='三毛猫')col=0xfbf6ec;if(br==='ハスキー')col=0x8f9cad;   // ハスキーは白いマスクが見えるよう、少しこいグレーに                              // 三毛は白地に、茶と黒のぶち
  const L=(new THREE.Color(av3Hex(col))).getHSL({}).l,c=L>.93?av3Sh(av3Hex(col),-.07):av3Hex(col),lt=av3Sh(c,.55),dk=av3Sh(c,L<.25?.18:-.22),light=L>.8;
  const WH=0xfaf4ea,blue=0x3f86d0;
  const eye=br==='白猫'||br==='ハスキー'?blue:L<.25?0xf0c64e:0x242a45;   // 黒い子は金色、白猫とハスキーは青い目
  // k = 角の丸み（いちばん短い辺の半分に対する割合）。大きいほど、つるんと丸い
  const B=(par,w,h,d,col,x,y,z,o={})=>{
    const r=o.r??Math.min(w,h,d)/2*(o.k??.8),key='pet'+[w,h,d,r].map(v=>v.toFixed(3)).join();
    const m=mesh(G_(key,()=>av3RBox(w,h,d,r)),petMat(col),x,y,z,par);
    if(o.rx)m.rotation.x=o.rx;if(o.rz)m.rotation.z=o.rz;m.castShadow=true;m.receiveShadow=true;return m;
  };
  const soft=light?av3Sh(c,-.05):lt;
  const long=br==='ダックス',poo=br==='トイプードル',mask=br==='柴犬'||br==='ハスキー';
  const tabby=br==='トラ猫'||br==='茶トラ'||br==='アメショ',st=br==='アメショ'?0x55555f:av3Sh(c,-.32);
  const mike=br==='三毛猫',OR=0xe5913f,BK=0x3a3332;
  // からだ：まるい胴に、首のつなぎ・短い足を少しずつ重ねて、つなぎ目を見せない
  const pw=mask||mike?WH:soft;                               // 足先の色
  let by,zb,hy,hz;
  if(sit){                                                   // 乗りもの：お座りして、前足を前の縁にかける（下のほうは座席・かごにしずむ）
    by=.13;zb=-.095;hy=.315;hz=.055;
    B(f,.165,.175,.15,c,0,by,-.02,{k:poo?.95:.8});
    for(const sd of[-1,1])B(f,.075,.08,.14,c,sd*.055,.045,-.01,{k:.95});   // 曲げた うしろ足
    B(f,.13,.1,.11,c,0,.21,.02);                             // 首
    if(L>=.25)B(f,.1,.1,.03,mask?WH:soft,0,.14,.05);         // おなか
    for(const sd of[-1,1]){                                  // 前足：胸から前へのばして、縁にのせる
      const arm=B(f,.054,.054,.11,c,sd*.046,.14,.085,{k:.95});arm.rotation.x=.9;
      B(f,poo?.078:.062,poo?.05:.04,poo?.08:.068,L>=.25?pw:c,sd*.046,.1,.13,{k:.95});
    }
    if(tabby)for(const dy of[.09,.14,.19])B(f,.13,.026,.022,st,0,dy,-.092,{k:.9});   // 背中のしま
    if(mike){B(f,.11,.08,.03,OR,-.02,.16,-.088,{k:.9});B(f,.08,.06,.03,BK,.03,.09,-.088,{k:.9})}
  }else{
    const bd=long?.3:.21,bz=long?-.06:-.03,legH=long?.065:.085,legY=legH/2;
    by=long?.1:.115;zb=bz-bd/2;hy=by+.175;hz=.07;
    B(f,.17,.135,bd,c,0,by,bz,{k:poo?.95:.8});
    B(f,.13,.1,.11,c,0,by+.075,.03);                         // 首（頭と胴をつなぐ）
    if(L>=.25)B(f,.1,.08,.03,mask?WH:soft,0,by,bz+bd/2-.009);   // おなか（黒い子はなし。柴とハスキーは白）
    for(const[x,z]of[[-.048,.035],[.048,.035],[-.048,zb+.035],[.048,zb+.035]])B(f,.062,legH,.066,c,x,legY,z,{k:.95});
    if(L>=.25)for(const x of[-.048,.048])B(f,.06,.03,.04,pw,x,.016,.058,{k:.95});   // 前足の先は明るい色
    if(poo)for(const[x,z]of[[-.048,.035],[.048,.035],[-.048,zb+.035],[.048,zb+.035]])B(f,.078,.05,.08,c,x,.03,z,{k:.95});   // プードルは足先がもこもこ
    if(tabby)for(const dz of[.05,0,-.05])B(f,.13,.022,.026,st,0,by+.0675-.004,bz+dz,{k:.9});   // 背中のしま
    if(mike){B(f,.12,.04,.1,OR,-.02,by+.06,bz+.03,{k:.9});B(f,.1,.035,.07,BK,.025,by+.062,bz-.055,{k:.9})}   // 背中のぶち
  }
  // あたま：大きめで、少しかしげる
  const hw=.27,hh=.22,hd=.21,h=new THREE.Group();h.position.set(0,hy,hz);h.rotation.z=.1;f.add(h);
  const fz=hd/2;
  B(h,hw,hh,hd,c,0,0,0,{k:.85});
  const ckz=mask?fz+.008:fz-.012;
  for(const sd of[-1,1]){                                    // 目（たて長の四角・少し下に、はなして）・ほっぺ（丸い頭にそうよう少し内向き）
    const e=B(h,.027,.04,.014,eye,sd*.062,-.014,fz-.004,{r:.007});e.rotation.y=sd*.18;
    const ck=B(h,.044,.022,.012,0xf18c92,sd*.098,-.058,ckz,{k:.9});ck.rotation.y=sd*.4;
  }
  if(mask){                                                  // 柴・ハスキー：口のまわりが白く、目の上に白いまゆ
    B(h,.2,.062,.05,WH,0,-.068,fz-.02,{k:.9});
    for(const sd of[-1,1])B(h,.03,.018,.014,WH,sd*.058,.038,fz-.003,{k:.9});
    if(br==='ハスキー')B(h,.036,.09,.02,WH,0,.02,fz-.006,{k:.9});   // おでこの白いすじ
  }
  if(cat){
    for(const sd of[-1,1]){                                  // 三角の耳（丸みのある、ひし形を半分うめる）
      const ec=mike?(sd<0?OR:BK):c;
      B(h,.085,.085,.055,ec,sd*.072,hh/2-.022,-.01,{rz:Math.PI/4,k:.55});
      B(h,.044,.044,.02,0xf4a6b4,sd*.072,hh/2-.015,.016,{rz:Math.PI/4,k:.6});
    }
    if(mike){B(h,.13,.05,.15,OR,-.06,hh/2-.02,-.02,{k:.95});B(h,.1,.075,.03,OR,-.075,.055,fz-.012,{k:.9})}   // 頭のぶち
    if(tabby){
      for(const x of[-.03,0,.03])B(h,.016,.04,.016,st,x,.052,fz-.008,{k:.9});   // おでこのしま
      for(const x of[-.075,.075])B(h,.016,.016,.11,st,x,hh/2-.006,-.02,{k:.9});
    }
    B(h,.026,.018,.014,0xf08aa0,0,-.04,fz-.002,{k:.9});        // ピンクの鼻
    const tc=tabby?[c,st,c]:mike?[c,OR,BK]:[c,c,dk];          // しっぽ：ひとつながりに、上へ（しまの子は輪もよう）
    const t1=B(f,.045,.045,.12,tc[0],0,by+.035,zb-.03,{k:.95});t1.rotation.x=.75;
    B(f,.045,.09,.045,tc[1],0,by+.12,zb-.06,{k:.95});
    B(f,.047,.05,.047,tc[2],0,by+.17,zb-.06,{k:.95});
  }else{
    B(h,.11,.065,.05,mask?WH:soft,0,-.058,fz-.002,{k:.9});     // 小さな口もと
    B(h,.042,.028,.02,0x2a2a2a,0,-.04,fz+.024,{k:.9});        // 鼻
    if(mask)for(const sd of[-1,1]){                          // 立った三角の耳
      B(h,.095,.095,.06,c,sd*.078,hh/2-.02,-.02,{rz:Math.PI/4,k:.55});
      B(h,.05,.05,.02,WH,sd*.078,hh/2-.013,.01,{rz:Math.PI/4,k:.6});
    }else if(poo){                                           // プードル：もこもこの耳と、頭の上のぽんぽん
      for(const sd of[-1,1])B(h,.085,.12,.095,c,sd*(hw/2+.005),-.025,-.01,{k:.95});
      B(h,.15,.09,.14,c,0,hh/2-.005,-.015,{k:.95});
    }else if(long||br==='ゴールデン'){                        // 長いたれ耳
      for(const sd of[-1,1]){const e=B(h,.065,.15,.085,dk,sd*(hw/2-.002),-.02,-.01,{k:.9});e.rotation.z=sd*.15}
    }else for(const sd of[-1,1]){const e=B(h,.06,.115,.08,dk,sd*(hw/2-.002),0,-.01,{k:.9});e.rotation.z=sd*.3}   // ふわっとした たれ耳
    // しっぽ
    if(br==='柴犬'){                                          // くるんと巻いた しっぽ
      B(f,.06,.06,.06,c,0,by+.075,zb-.005,{k:.95});B(f,.058,.055,.058,c,0,by+.12,zb+.005,{k:.95});B(f,.052,.05,.052,WH,0,by+.125,zb+.045,{k:.95});
    }else if(br==='ハスキー'){                                 // ふさふさで上へ、先が白い
      const t=B(f,.06,.06,.11,c,0,by+.04,zb-.03,{k:.95});t.rotation.x=.7;
      B(f,.062,.085,.062,c,0,by+.12,zb-.06,{k:.95});B(f,.058,.05,.058,WH,0,by+.17,zb-.055,{k:.95});
    }else if(br==='ゴールデン'){                               // ふさふさで後ろに下がる
      const t=B(f,.055,.055,.1,c,0,by+.03,zb-.03,{k:.95});t.rotation.x=-.45;
      const t2=B(f,.065,.065,.09,soft,0,by-.02,zb-.09,{k:.95});t2.rotation.x=-.9;
    }else if(poo){                                           // 短いしっぽに、ぽんぽん
      const t=B(f,.032,.032,.07,c,0,by+.045,zb-.015,{k:.95});t.rotation.x=.9;
      B(f,.08,.08,.08,c,0,by+.09,zb-.04,{k:.95});
    }else{                                                   // まっすぐな しっぽ（ダックスは細め）
      const w=long?.035:.045,t=B(f,w,w,.13,c,0,by+.04,zb-.045,{k:.95});t.rotation.x=-.55;
    }
  }
  g.scale.setScalar(scale);return g;
}
const PIECE_K=1.45;                                          // 島のコマ（乗りもの＋アバター）の大きさ。島を歩く人と見た目をそろえる
const SEATS=[[.25,-.17],[.25,.17],[-.1,-.17],[-.1,.17],[-.45,-.17],[-.45,.17]];
const KID_COL=[0x7fd1ff,0xffd166,0xb4f06c,0xffa6d1,0xc9b4ff];

/* ---------- 車 ---------- */
/* ---------- 乗り物：ベビーカー / 自転車 / 車 / 車椅子 ---------- */
function addWheel(v,x,y,z,r,w=.08,col=0x222222){
  const g=new THREE.Group();g.position.set(x,y,z);
  const t=mesh(new THREE.CylinderGeometry(r,r,w,8),mat(col,30),0,0,0,g);t.rotation.x=Math.PI/2;
  const h=mesh(new THREE.CylinderGeometry(r*.5,r*.5,w+.02,4),mat(0xdddddd,120),0,0,0,g);h.rotation.x=Math.PI/2;
  v.add(g);v.wheels.push(g);return g;
}
function buildCarModel(color){
  const v=new THREE.Group();v.wheels=[];
  mesh(new THREE.BoxGeometry(1.5,.3,.8),mat(color,100),0,.32,0,v);
  mesh(new THREE.BoxGeometry(.5,.16,.76),mat(color,100),.6,.5,0,v);
  mesh(new THREE.BoxGeometry(.1,.18,.7),mat(0xffffff,100),.78,.28,0,v);
  mesh(new THREE.BoxGeometry(.1,.18,.7),mat(0x666666,100),-.78,.28,0,v);
  [-.3,.3].forEach(z=>mesh(new THREE.SphereGeometry(.07,8,6),mat(0xfff3a0,100,{emissive:0x886600}),.78,.38,z,v));
  [[.5,.45],[.5,-.45],[-.5,.45],[-.5,-.45]].forEach(a=>addWheel(v,a[0],.17,a[1],.17,.14));
  SEATS.forEach(s=>mesh(new THREE.BoxGeometry(.26,.02,.26),mat(0x2a2236,20),s[0],.485,s[1],v));   // 座席の穴6つ
  // ディテール：フロントガラス・バンパー・グリル・テールランプ・ミラー・ドアの線
  const ws=mesh(new THREE.BoxGeometry(.04,.26,.7),new THREE.MeshPhongMaterial({color:0xbfe6ff,transparent:true,opacity:.55,shininess:160,specular:0xffffff}),.42,.62,0,v);ws.rotation.z=-.35;
  [-.36,.36].forEach(z=>{const p=mesh(new THREE.BoxGeometry(.03,.28,.03),mat(0xdddddd,140),.42,.62,z,v);p.rotation.z=-.35});
  mesh(new THREE.BoxGeometry(.08,.09,.86),mat(0xe8e8ee,160),.83,.2,0,v);mesh(new THREE.BoxGeometry(.08,.09,.86),mat(0xe8e8ee,160),-.83,.2,0,v);   // バンパー
  mesh(new THREE.BoxGeometry(.03,.09,.34),mat(0x333344,60),.845,.33,0,v);                                                                          // グリル
  [-.3,.3].forEach(z=>mesh(new THREE.BoxGeometry(.03,.08,.14),mat(0xff3b3b,120,{emissive:0x661010}),-.845,.36,z,v));                               // テールランプ
  [-.44,.44].forEach(z=>mesh(new THREE.BoxGeometry(.07,.06,.05),mat(color,100),.36,.52,z,v));                                                       // ミラー
  [-.405,.405].forEach(z=>{mesh(new THREE.BoxGeometry(.012,.22,.01),mat(0x000000,10,{transparent:true,opacity:.25}),.08,.33,z,v);mesh(new THREE.BoxGeometry(.07,.02,.012),mat(0xe8e8ee,160),-.05,.39,z,v)});
  mesh(new THREE.BoxGeometry(1.52,.035,.82),mat(0xffffff,160,{transparent:true,opacity:.35}),0,.455,0,v).userData.flat=1;                           // 車体のつや
  return v;
}
function buildWeddingCar(){                    // ウェディングカー：白い車に、赤いリボンとハート、うしろに空き缶
  const v=buildCarModel(0xffffff),rb=mat(0xff3b5c,80);
  mesh(new THREE.BoxGeometry(.16,.04,.82),rb,.62,.585,0,v);mesh(new THREE.BoxGeometry(.5,.04,.14),rb,.62,.585,0,v);
  [-1,1].forEach(sd=>{const lp=mesh(new THREE.SphereGeometry(.09,8,6),rb,.62,.64,sd*.09,v);lp.scale.set(1.3,.8,1)});
  [[-.92,.16,.1],[-1.02,.12,-.12],[-.98,.1,.25]].forEach(([x,y,z],i)=>{mesh(new THREE.CylinderGeometry(.045,.045,.09,8),mat(0xc8c8d0,120),x,y,z,v).rotation.z=Math.PI/2;mesh(new THREE.CylinderGeometry(.006,.006,.2,4),mat(0xdddddd),x+.07,y+.08,z,v).rotation.z=.9});
  [-.3,.3].forEach(z=>mesh(new THREE.SphereGeometry(.06,6,6),mat(0xffd9e8,60),-.78,.44,z,v));
  return v;
}
const buildOldVeh=(t,color)=>av3Veh(t,color);   // ベビーカー・自転車・車椅子・電動車椅子・シニアカーは、アバター工房と同じ形（avatar3d.js）
const CAR_Y=.015;                                             // 乗りものの高さ：マスの表面（POS より 0.012 上）にぴったりのせる
function makeCar(p){
  const g=new THREE.Group(),car={g,p,wheels:[],styleSig:'',target:new V3(),anim:false,heading:0,vehicles:{}};
  car.vehicles.car=buildCarModel(p.color);car.vehicles.wcar=buildWeddingCar();['stroller','bike','chair','echair','scooter'].forEach(t=>car.vehicles[t]=av3Veh(t,p.color));
  car.mateG=new THREE.Group();car.mateG.position.z=1.05;g.add(car.mateG);      // 老後：配偶者が乗る、となりの乗り物
  Object.values(car.vehicles).forEach(v=>{v.visible=false;g.add(v)});
  car.seatG=new THREE.Group();car.seatG.position.y=.49;g.add(car.seatG);
  car.styleG=new THREE.Group();g.add(car.styleG);
  car.stackG=new THREE.Group();car.stackG.position.set(-.1,.02,.95);g.add(car.stackG);
  car.stacks=[0xffffff,0xc8e86a,0xffa23d,0x8c7bff,0xffd23f].map((c,i)=>{
    const m=mesh(new THREE.BoxGeometry(.22,1,.11),mat(c,40),-.5+i*.26,0,0,car.stackG);m.scale.y=.001;return m;
  });
  car.ring=mesh(new THREE.TorusGeometry(1.1,.08,8,28),mat(0xffe27a,120,{emissive:0x886600}),0,.1,0,g);car.ring.rotation.x=Math.PI/2;car.ring.visible=false;
  const sh=car.blob=mesh(new THREE.CircleGeometry(.95,18),new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.22}),0,.02,0,g);sh.rotation.x=-Math.PI/2;sh.userData.blob=1;sh.visible=!Shadow.on;      // 影がオンなら丸い影は隠す
  g.position.copy(POS[p.pos]).setY(POS[p.pos].y+CAR_Y);car.target.copy(g.position);
  cars[p.id]=car;worldG.add(g);refreshCar(p);return car;
}
// 乗り物ごとの席（[x,z,y補正]）と座面の高さ
// 乗り物ごとの席（[x,z,y補正]）と座面の高さ。運転する人の席は、アバター工房の乗り方（avatar3d.js の AV3_RIDE）に合わせる
const SEAT_SETS=(()=>{
  const st=t=>av3Seat(t),old=t=>{const q=st(t),fy=AV3_PLAT-q.y;                       // 老後：本人は乗りもの、家族はうしろの台に立つ
    return{y:q.y,slots:[[q.x,0,0],[-.5,-.18,fy],[-.5,.18,fy],[.4,-.28,fy],[.4,.28,fy],[.1,-.34,fy]]}};
  const bk=st('bike'),bs=av3RideScale('bike');
  return{
    car:{y:.49,slots:SEATS.map(s=>[s[0],s[1],0])},
    stroller:{y:st('stroller').y,slots:[[st('stroller').x,0,0]]},
    bike:{y:bk.y,slots:[[bk.x,0,0],[.9*bs,0,1.14*bs-bk.y]]},                         // 2人目の席は前かご（ペット）
    chair:old('chair'),echair:old('echair'),scooter:old('scooter')};
})();
const isOldStage=st=>st==='chair'||st==='echair'||st==='scooter';
const HEAVEN_Y=62;                                            // 天界の高さ（下の世界は霧で見えない）
const inHeaven=p=>{const c=cars[p.id];return !!(p.finished||(c&&c.heaven))};
const HEAVEN_SLOT=[0,5,2,7,3,9,1,6,4,8];                       // ばらばらの並び（どの画面でも同じになるよう、決め打ち）
function heavenSpot(p){                                       // 天界での居場所：ゴール手前の道の真上あたりに、ふぞろいに浮かぶ
  const j=HEAVEN_SLOT[p.id%10],q=POS[150-j]||POS[150],h=HEAD[150-j]||HEAD[150],r=mulberry32(p.id*977+13),lat=(r()-.5)*3.4,fw=(r()-.5)*1.6;
  return new V3(q.x-h.z*lat+h.x*fw,HEAVEN_Y+(r()-.5)*3.2,q.z+h.x*lat+h.z*fw);
}
function exprOf(p){                                          // いまの気持ち：留置所・借金・どん底ならしょんぼり、すごく幸せならにっこり
  if(p.inJail||p.notes>=3||p.chased||happinessOf(p)<35)return 'sad';
  return happinessOf(p)>=88?'joy':'';
}
function refreshCar(p){
  const car=cars[p.id];if(!car)return;
  if(inHeaven(p)){                                            // 天界：家族もペットも乗り物もなし。雲の上にひとり
    if(car.styleSig==='heaven')return;car.styleSig='heaven';
    Object.values(car.vehicles).forEach(v=>v.visible=false);car.wheels=[];car.stackG.visible=false;car.blob.visible=false;
    [car.mateG,car.seatG,car.styleG].forEach(g=>{while(g.children.length)g.remove(g.children[0])});
    const cl=new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x9a9aa8});
    [[0,0,0,.75],[.55,-.05,.2,.5],[-.55,-.04,-.15,.52],[.1,-.06,-.45,.45],[-.15,-.05,.45,.46]].forEach(([x,y,z,r])=>{const m=mesh(G_('hvpuff',()=>new THREE.SphereGeometry(1,10,8)),cl,x,.25+y,z,car.styleG);m.scale.set(r,r*.5,r)});
    car.seatG.position.y=.5;
    const d=makeDoll({...lookOf(p),old:ageOfKey(p.pos)>=75,scale:1.15});d.userData.ph=p.id;   // 服は自分の色のまま
    [-1,1].forEach(w=>{const wg=mesh(new THREE.SphereGeometry(.12,8,6),mat(0xffffff,60),-.12,.3,w*.14,d);wg.scale.set(.35,1.3,.95);wg.rotation.x=w*-.5});
    const h=mesh(new THREE.TorusGeometry(.1,.016,6,18),mat(0xffe27a,140,{emissive:0xb38a00}),0,.72,0,d);h.rotation.x=Math.PI/2;
    const tg=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false,fog:false,map:canvasTex(320,96,(c,W,H)=>{c.fillStyle='#fffdf2';rr(c,5,5,W-10,H-10,38);c.fill();c.strokeStyle=hex(p.color);c.lineWidth=10;rr(c,9,9,W-18,H-18,34);c.stroke();c.fillStyle='#3b2f4a';fitText(c,p.name,W/2,H/2+3,W-56,50)})}));
    tg.scale.set(1.5,.45,1);tg.position.set(0,1.75,0);tg.renderOrder=9;car.styleG.add(tg);                                   // 名札（プレイヤーの色のふち）
    car.seatG.add(d);car.baseScale=1.25;car.g.scale.setScalar(1.25);return;
  }
  const st=p.vstage||'car',vint=p.items.some(i=>i.c==='vcar');
  const old=ageOfKey(p.pos)>=75;
  const ex=exprOf(p);
  const sig=[st,ex,p.weddingCar>0,p.inJail,old,p.skin,p.hair,p.style,JSON.stringify(p.av3||0),p.oldVeh,p.jobRank,p.jobless>0,p.cloth,p.gender,p.job&&p.job.n,p.spouse,p.spouseInfo&&p.spouseInfo.inc,p.spouseInfo&&p.spouseInfo.cloth+p.spouseInfo.gender+p.spouseInfo.hair+p.spouseInfo.style,p.loverInfo&&p.loverInfo.cloth+p.loverInfo.gender,
    p.kidList.map(k=>k.gender+k.cloth).join(','),p.petList.map(x=>x.species+x.col).join(','),p.lover,p.kids,p.grand,p.pets,vint,p.carLevel].join('|');
  if(sig===car.styleSig)return;car.styleSig=sig;
  const vk=(st==='car'&&p.weddingCar>0)?'wcar':st;                                                  // 豪華婚のあとは、しばらくウェディングカー
  Object.entries(car.vehicles).forEach(([k,v])=>v.visible=k===vk);
  car.wheels=car.vehicles[vk].wheels.slice();
  while(car.mateG.children.length)car.mateG.remove(car.mateG.children[0]);
  const mateRides=isOldStage(st)&&p.spouse;       // 老後は、配偶者が別の車椅子／シニアカーに乗ってとなりを走る
  while(car.seatG.children.length)car.seatG.remove(car.seatG.children[0]);
  while(car.styleG.children.length)car.styleG.remove(car.styleG.children[0]);
  const set=SEAT_SETS[st];car.seatG.position.y=set.y;
  let list=[{k:'driver'}];
  if(st==='stroller'){/* 赤ちゃんだけ */}
  else if(st==='bike'){for(let i=0;i<p.pets;i++)list.push({k:'pet',pt:p.petList[i]})}
  else{
    if(p.spouse&&!mateRides)list.push({k:'spouse'});else if(!p.spouse&&p.lover)list.push({k:'lover'});
    for(let i=0;i<p.kids;i++)list.push({k:'kid',i,kid:p.kidList[i]});
    for(let i=0;i<p.grand;i++)list.push({k:'grand',i});
    for(let i=0;i<p.pets;i++)list.push({k:'pet',pt:p.petList[i]});
  }
  list.slice(0,set.slots.length).forEach((e,i)=>{
    let d;
    const ride=st==='car'?'car':null;
    if(e.k==='driver')d=makeDoll({...lookOf(p),...(p.inJail?{color:0xff8a1f,prison:true}:{}),ride:st,old,sad:ex==='sad',joy:ex==='joy',job:p.job&&!p.retired&&!p.jobless&&!p.inJail&&st!=='stroller'&&st!=='bike'?p.job.n:null,rank:p.jobRank,scale:AV3_RIDE[st]&&AV3_RIDE[st].ds||.95});
    else if(e.k==='spouse'){const sp=p.spouseInfo;d=makeDoll({color:0xff8fb5,gender:p.gender==='f'?'m':'f',...lookOf(sp),old,ride,scale:.9});mesh(new THREE.TorusGeometry(.03,.01,5,10),mat(0xffd23f,120),.1,.2,.0,d)}
    else if(e.k==='lover'){const lv=p.loverInfo;d=makeDoll({color:0xffb6cf,gender:p.gender==='f'?'m':'f',...lookOf(lv),ride,scale:.88})}
    else if(e.k==='kid')d=makeDoll({color:e.kid?e.kid.cloth:KID_COL[e.i%5],gender:e.kid?e.kid.gender:(e.i%2?'f':'m'),skin:p.skin,hair:e.kid&&e.kid.hair,ride,scale:.7});
    else if(e.k==='grand')d=makeDoll({color:KID_COL[(e.i+2)%5],gender:e.i%2?'m':'f',ride,scale:.55});
    else{const ps=st==='bike'?.5:1.1,sit=st==='bike'||st==='car';   // 車・自転車では、お座りして前足を縁にかける（自転車は前かごの中）
      d=makePet(ps,e.pt?e.pt.col:0xb5763a,e.pt?e.pt.species:'dog',sit);if(sit)d.userData.sink=.088*ps}
    const sl=set.slots[i];d.userData.y0=sl[2]-(d.userData.sink||0);d.position.set(sl[0],d.userData.y0,sl[1]);d.userData.ph=Math.random()*6;car.seatG.add(d);
  });
  if(mateRides){
    const sp=p.spouseInfo,inc=sp?sp.inc:2,mt=inc>=3?'scooter':inc===2?'echair':'chair';
    const mv=buildOldVeh(mt,sp?sp.cloth:0xff8fb5);mv.scale.setScalar(.9);car.mateG.add(mv);
    const q=av3Seat(mt),d=makeDoll({color:0xff8fb5,gender:'f',...lookOf(sp),old,ride:mt,scale:.95*.9});d.position.set(q.x*.9,q.y*.9,0);d.userData.ph=1;car.mateG.add(d);
    car.wheels=car.wheels.concat(mv.wheels);
  }
  if(st==='car'){
    if(p.carLevel>=1)mesh(new THREE.BoxGeometry(.5,.02,.12),mat(0xffffff,100),.6,.59,0,car.styleG);
    if(p.carLevel>=2)mesh(new THREE.BoxGeometry(.1,.02,.7),mat(0x222222,100),-.74,.62,0,car.styleG);
    if(p.carLevel>=3)[[-.74,.62],[-.74,-.62]].forEach(a=>mesh(new THREE.BoxGeometry(.04,.16,.04),mat(0x222222),a[0]+.02,.54,a[1]*.0+(a[1]>0?.3:-.3),car.styleG));
    if(vint){[[.5,.45],[.5,-.45],[-.5,.45],[-.5,-.45]].forEach(a=>{const f=mesh(new THREE.SphereGeometry(.22,10,8),mat(0xf4efe0,100),a[0],.3,a[1]*1.08,car.styleG);f.scale.set(1.3,.7,.5)});
      mesh(new THREE.CylinderGeometry(.05,.05,.3,8),mat(0xdddddd,120),.82,.5,0,car.styleG).rotation.x=Math.PI/2}
  }
  car.baseScale=st==='car'?1+Math.min(.2,p.carLevel*.05):1;car.g.scale.setScalar(car.baseScale);
}
function cheer(p){const c=cars[p.id];if(!c)return;anim(700,k=>c.seatG.children.forEach((d,i)=>{d.position.y=(d.userData.y0||0)+Math.abs(Math.sin(k*Math.PI*2+i*.4))*.28*(1-k*.4)}))}   // ジャンプして喜ぶ
function sad(p){const c=cars[p.id];if(!c)return;anim(800,k=>c.seatG.children.forEach(d=>{d.rotation.y=Math.sin(k*Math.PI*5)*.6*(1-k)}))}                  // 首を振ってがっかり

/* ---- スタートの広場：1マス目の手前に、門と待機場所をつくる ---- */
function startSpots(){
  const p=POS[1],h=HEAD[1],px=-h.z,pz=h.x;                                          // h=進行方向、(px,pz)=横
  const at=(d,l)=>({x:p.x-h.x*d+px*l,z:p.z-h.z*d+pz*l});
  const wait=[];[[6.4,-1.8],[6.4,1.8],[8.2,-3],[8.2,0],[8.2,3],[9.8,-1.6],[9.8,1.6]].forEach(a=>wait.push(at(a[0],a[1])));
  return{gate:at(3.4,0),plaza:at(7.9,0),wait};
}
function buildStartPlaza(sp){
  const h=HEAD[1],y=designH(sp.plaza.x,sp.plaza.z),g=new THREE.Group();g.userData.lifted=1;g.userData.noLift=1;
  g.position.set(sp.plaza.x,y,sp.plaza.z);g.rotation.y=Math.atan2(-h.z,h.x);worldG.add(g);        // ローカル +x = 1マス目の方向
  const W=10.4,D=8.2,H=START_PLAZA_H;
  {const hh=h,sl=new THREE.Group();sl.userData.lifted=1;sl.userData.noLift=1;const c=POS[1];sl.position.set(c.x,designH(c.x,c.z),c.z);sl.rotation.y=Math.atan2(-hh.z,hh.x);worldG.add(sl);   // 1マス目〜門〜広場をなめらかにつなぐ床（マスの下には敷かない）
   const slab=(d0,d1,w)=>{const m=mesh(new THREE.BoxGeometry(d1-d0,H+.32,w),mat(0xfff3dc,40),-(d0+d1)/2,(H-.35)/2-.015,0,sl);m.receiveShadow=true};
   slab(1.7,6.6,9.2)}
  const base=mesh(new THREE.BoxGeometry(D,H,W),mat(0xf3ead8,40),0,H/2,0,g),rim=mesh(new THREE.BoxGeometry(D+.6,H*.6,W+.6),mat(0xfffaf0,40),0,H*.3,0,g);
  mesh(new THREE.BoxGeometry(D-1.0,.05,W-1.0),mat(0xffd9e4,30),0,H+.01,0,g);
  mesh(new THREE.BoxGeometry(D*.5,.06,3.0),mat(0xf08ab0,30),D*.25,H+.03,0,g);                       // 1マス目（門）へのびるピンクの道
  base.receiveShadow=rim.receiveShadow=true;
  for(const s of [-1,1]){mesh(new THREE.BoxGeometry(.7,.45,2.8),mat(0x8a6a4a,20),-D/2+.9,H+.22,s*(W/2-1.6),g);for(let k=0;k<5;k++)mesh(new THREE.SphereGeometry(.27,8,6),mat([0xff8fb8,0xffd23c,0xffffff][k%3],20),-D/2+.9,H+.55,s*(W/2-1.6)-1.1+k*.55,g)}   // 奥の花だん
  sp.wait.forEach(o=>{const m=mesh(new THREE.CylinderGeometry(.75,.75,.04,20),mat(0xffe27a,40),0,0,0,worldG);m.position.set(o.x,y+H+.03,o.z);m.userData.noLift=1;m.userData.lifted=1});     // 待つ場所の丸い目印
}
const START_PLAZA_H=LAT.T*.58;                          // 道の帯（縁石）の上面と同じ高さ
function layoutAll(){
  const by={};G.players.filter(p=>!p.inJail&&!inHeaven(p)).forEach(p=>{(by[p.pos]=by[p.pos]||[]).push(p)});
  G.players.filter(inHeaven).forEach(p=>{const c=cars[p.id];if(!c)return;c.target.copy(heavenSpot(p));c.heading=-Math.PI/2+(mulberry32(p.id*31+5)()-.5)*1.6});
  G.players.filter(p=>p.inJail).forEach((p,i)=>{const c=cars[p.id];if(!c)return;const o=JAIL_OFF[i%6];c.target.set(JAIL_POS.x+o[0],worldY(JAIL_POS.x+o[0],JAIL_POS.z+o[1])+CAR_Y,JAIL_POS.z+o[1]);c.heading=0});
  if(by['1']&&by['1'].length>1){                                                    // スタート：番の人（なければ先頭）が1マス目に立ち、ほかの人は手前の広場で待つ
    const arr=by['1'],cp=G.players[G.cur],on=arr.includes(cp)?cp:arr[0],sp=startSpots(),h=HEAD[1];
    arr.filter(p=>p!==on).forEach((p,i)=>{const c=cars[p.id];if(!c)return;const o=sp.wait[i%sp.wait.length];
      c.target.set(o.x,worldY(o.x,o.z)+START_PLAZA_H+CAR_Y,o.z);c.heading=Math.atan2(-h.z,h.x)});
    by['1']=[on];
  }
  for(const k in by){
    const arr=by[k],n=arr.length;
    arr.forEach((p,i)=>{
      const c=cars[p.id];if(!c)return;
      const a=n>1?(i/n)*Math.PI*2+Math.PI/4:0,r=n>1?(n>3?.95:.7)*PIECE_K:0,base=POS[k];
      c.target.set(base.x+Math.cos(a)*r,base.y+CAR_Y,base.z+Math.sin(a)*r);
      const h=HEAD[k];c.heading=Math.atan2(-h.z,h.x);
    });
  }
}
V.step=async(p,key)=>{
  const car=cars[p.id];if(!car)return;
  layoutAll();car.anim=true;Sound.step();
  const a=car.g.position.clone(),b=car.target.clone(),d=b.clone().sub(a);
  if(d.lengthSq()>.0001)car.g.rotation.y=Math.atan2(-d.z,d.x);
  await anim(300,k=>{
    car.g.position.lerpVectors(a,b,k).y=a.y+(b.y-a.y)*k+Math.sin(k*Math.PI)*.35;
    car.wheels.forEach(w=>w.rotation.z-=.4);
  });
  car.g.position.copy(b);car.anim=false;
};
V.pins=refreshCar;
V.upgradeCar=p=>{refreshCar(p);V.confetti(p.pos)};
V.finishCar=async p=>{                                         // ゴールした瞬間、光につつまれて、ひゅっと天界へ召される
  const c=cars[p.id];if(!c)return;c.ring.visible=false;c.anim=true;c.heaven=true;
  const a=c.g.position.clone(),beam=mesh(new THREE.CylinderGeometry(1.1,1.5,150,16,1,true),new THREE.MeshBasicMaterial({color:0xfff4b8,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,fog:false}),a.x,75,a.z,worldG);
  Sound.fanfare();
  await anim(600,k=>{beam.material.opacity=k*.5;c.g.position.y=a.y+Math.sin(k*Math.PI*3)*.12+k*.5;c.g.rotation.y+=.12+k*.3});      // 光がさして、ふわっと浮く
  refreshCar(p);                                                                                                                       // ここで、ひとりの天使の姿に
  const from=c.g.position.clone();                                                                                                     // 真上へ、まっすぐ
  await anim(1100,k=>{const e=k*k;c.g.position.set(from.x,from.y+(HEAVEN_Y-from.y)*e,from.z);c.g.rotation.y+=.35;const sq=1+Math.sin(k*Math.PI)*.9;c.g.scale.set(1.25/Math.sqrt(sq),1.25*sq,1.25/Math.sqrt(sq))});   // ひゅっ！
  c.g.scale.setScalar(1.25);layoutAll();c.anim=false;                                                                                  // 着いたら、自分の場所へふわっと移る
  anim(400,k=>{beam.material.opacity=.5*(1-k)}).then(()=>worldG.remove(beam));          // 光は、待たずに消える
};
function updateStacks(){
  G.players.forEach(p=>{
    const c=cars[p.id];if(!c)return;
    let v=Math.max(0,p.cash);const den=[100000,50000,10000,5000,1000],cnt=[];
    den.forEach(d=>{const n=Math.floor(v/d);v-=n*d;cnt.push(n)});
    c.stacks.forEach((s,i)=>{const n=Math.min(cnt[4-i],26);s.scale.y=Math.max(.001,n*.05);s.position.y=s.scale.y/2});
  });
}

/* ---------- お札（Canvas 2Dで描いたテクスチャ） ---------- */
const BILL={1000:{c1:'#f2fbff',c2:'#7fc8f2',ic:'🚲'},5000:{c1:'#d9f08a',c2:'#8fc83c',ic:'🎓'},10000:{c1:'#ffd08a',c2:'#ff9a2e',ic:'⚙️'},50000:{c1:'#b6a8ff',c2:'#7655e8',ic:'🔔'},100000:{c1:'#ffe27a',c2:'#ff5a4a',ic:'👑'}};
function billTexture(den){
  return G_('bill'+den,()=>canvasTex(440,200,(ctx,w,h)=>{
    const b=BILL[den],gr=ctx.createLinearGradient(0,0,w,h);gr.addColorStop(0,b.c1);gr.addColorStop(1,b.c2);
    ctx.fillStyle=gr;rr(ctx,0,0,w,h,14);ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=5;rr(ctx,9,9,w-18,h-18,10);ctx.stroke();
    ctx.strokeStyle='rgba(0,0,0,.18)';ctx.lineWidth=2;ctx.beginPath();for(let x=18;x<w-18;x+=2){const y=18+Math.sin(x*.18)*4;x===18?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.stroke();
    ctx.beginPath();for(let x=18;x<w-18;x+=2){const y=h-18+Math.sin(x*.18)*4;x===18?ctx.moveTo(x,y):ctx.lineTo(x,y)}ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.4)';ctx.beginPath();ctx.arc(w/2,h/2+6,56,0,7);ctx.fill();         // マスコットの透かし
    ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.arc(w/2-18,h/2,5,0,7);ctx.arc(w/2+18,h/2,5,0,7);ctx.fill();ctx.beginPath();ctx.arc(w/2,h/2+14,16,0.1,Math.PI-.1);ctx.stroke();
    ctx.font='60px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(b.ic,w/2,h/2+10);
    ctx.fillStyle='#2a2540';ctx.font=`900 22px ${FONT}`;ctx.fillText('LIFE ROAD BANK',w/2,34);
    const t=den.toLocaleString('en-US');ctx.font=`900 34px ${FONT}`;
    ctx.textAlign='left';ctx.fillText(t,22,64);ctx.textAlign='right';ctx.fillText(t,w-22,h-44);
    ctx.textAlign='left';ctx.font=`700 15px ${FONT}`;ctx.fillText('LR-'+String(100000+Math.floor(Math.random()*899999)),24,h-24);
    ctx.textAlign='right';ctx.fillText(t+'円',w-24,h-24);
    if(den===100000){const hg=ctx.createLinearGradient(0,0,0,h);['#f55','#fd5','#5f8','#5df','#a6f'].forEach((c,i)=>hg.addColorStop(i/4,c));ctx.globalAlpha=.55;ctx.fillStyle=hg;ctx.fillRect(w-96,12,26,h-24);ctx.globalAlpha=1}   // ホログラム帯
  }));
}
let billGeo=null;
function getBillGeo(){
  if(billGeo)return billGeo;
  billGeo=new THREE.PlaneGeometry(1.1,.5,8,1);billGeo.rotateX(-Math.PI/2);
  const p=billGeo.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,Math.sin(p.getX(i)*2.6)*.06);   // 少し反らせる
  billGeo.computeVertexNormals();return billGeo;
}
const billMat={};
function billList(amt){
  const L=[],den=[100000,50000,10000,5000,1000];let v=amt;
  for(const d of den){while(v>=d&&L.length<10){L.push(d);v-=d}}
  if(!L.length)L.push(1000);return L;
}
function endPoint(x){
  if(x==='bank')return BANK_POS.clone().add(new V3(4,1.6,0));
  const c=cars[x.id];return c?c.g.position.clone().setY(1.5):ROUL_POS.clone();
}
function flyBill(den,a,b){
  const m=billMat[den]||(billMat[den]=new THREE.MeshBasicMaterial({map:billTexture(den),side:THREE.DoubleSide}));
  const o=new THREE.Mesh(getBillGeo(),m);o.position.copy(a);scene.add(o);
  const spin=(Math.random()-.5)*8,hgt=3+Math.random()*3;
  return anim(800,k=>{
    const e=ease(k);o.position.lerpVectors(a,b,e);o.position.y+=Math.sin(k*Math.PI)*hgt;
    o.rotation.y=spin*k;o.rotation.z=Math.sin(k*9)*.5;o.scale.setScalar(1+Math.sin(k*Math.PI)*.4);
  }).then(()=>scene.remove(o));
}
V.bills=async(from,to,amt)=>{
  const list=billList(amt),a=endPoint(from),b=endPoint(to);
  if(from==='bank'||to==='bank')bankOpen();
  Sound.bill();
  await Promise.all(list.map((d,i)=>sleep(i*80).then(()=>flyBill(d,a,b))));
  Sound.coin();updateStacks();
  if(to!=='bank'&&to&&to.id!==undefined)cheer(to);
  if(from!=='bank'&&from&&from.id!==undefined)sad(from);
};
let bankOpenT=0;
function bankOpen(){bankOpenT=performance.now()+900/SPD}
V.noteStamp=async p=>{await sleep(350)};

/* ---------- ルーレット ---------- */
// 流れ：①「回す」で回り始める → ②「ストップ」で止める。止まった目はその瞬間に決まり、減速して針の位置に止まる
V.roulette=async(p,purpose,label)=>{
  await V.waitSpin(p,purpose,'start');
  await V.rouletteStart(purpose,label,p.id);
  await V.waitSpin(p,purpose,'stop');
  const r=TestMode.on&&TestMode.roll&&(TestMode.rollPid===undefined||TestMode.rollPid===p.id)?TestMode.roll:1+rnd(10);TestMode.roll=0;   // テスト：出目の固定（1回だけ・押した本人のルーレットだけ）
  await V.rouletteStop(r);
  return r;
};
V.rouletteStart=async(purpose,label,pid)=>{     // 全員の画面でカメラが真上に寄り、盤が回り始める。何のルーレットかも出す
  V.roulLabel(label,pid);if(roulCloud){const q=G.players[pid];roulCloud.visible=!!(q&&inHeaven(q))}Cam.rouletteView=true;Roul.free=true;Roul.speed=0;Roul.last=-1;
  await sleep(900);
};
V.rouletteStop=async r=>{                       // ストップ：回転がだんだん遅くなって針の下で止まる
  const TAU=Math.PI*2,sec=Math.PI/5,cur=roulDisc.rotation.y,w=Math.max(Roul.speed,3);
  const target=-(r-1+.5)*sec+(Math.random()-.5)*sec*.6;
  const d=(((target-cur)%TAU)+TAU)%TAU,n=Math.ceil((d+TAU*.9)/TAU),dist=d-TAU*n;   // 必ず0.9周以上、負方向に回って止まる
  Roul.free=false;let last=-1;
  await anim(Math.abs(dist)*2/w*1000,k=>{
    const e=1-(1-k)*(1-k);roulDisc.rotation.y=cur+dist*e;
    const idx=Math.floor(-roulDisc.rotation.y/sec);if(idx!==last){last=idx;Sound.tick()}
  });
  Sound.spinStop();V.bigNum(r);
  await sleep(1000);Cam.rouletteView=false;V.roulLabel('');await sleep(350);if(roulCloud)roulCloud.visible=false;
};
function updateRoulette(dt){                    // 回転中（ストップを待っている間）
  if(!Roul.free||!roulDisc)return;
  Roul.speed+=(Roul.max-Roul.speed)*Math.min(1,dt*2.5);
  roulDisc.rotation.y-=Roul.speed*dt;
  const idx=Math.floor(-roulDisc.rotation.y/(Math.PI/5));if(idx!==Roul.last){Roul.last=idx;Sound.tick()}
}

/* ---------- 家・紙吹雪・ふきだし ---------- */
/* ---------- 家：ちゃんと家の形（切妻屋根・玄関・窓・煙突）／マンションは先に建てておき、買うと一室がポンと立つ ---------- */
function gableRoof(len,w,h,col,over=.35){                 // 切妻屋根（三角柱）：棟はx方向
  const L=len/2+over,W=w/2+over,g=new THREE.BufferGeometry();
  const v=[-L,0,-W,-L,0,W,-L,h,0,  L,0,W,L,0,-W,L,h,0,
           -L,0,W,L,0,W,L,h,0,  -L,0,W,L,h,0,-L,h,0,
           L,0,-W,-L,0,-W,-L,h,0,  L,0,-W,-L,h,0,L,h,0];
  g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();
  return new THREE.Mesh(g,new THREE.MeshPhongMaterial({color:col,shininess:60,side:THREE.DoubleSide}));
}
const HOUSE_MAP={'平屋':['single_story_house',.5],'ログハウス':['log_house',.55],'2階建てファミリーハウス':['family_house',.55],'海辺の豪邸':['beach_house',.5],'お城風の家':['castle_house',.55]};
function houseModel(h){                                       // 購入した家：Blender製モデル（読み込み済みなら、すぐ差しかわる）。マンション2つは「一室ずつ立つ」しくみのため従来の形
  const g=houseModelProc(h),m=HOUSE_MAP[h.n];
  if(m)glbSwap(g,m[0],{s:m[1]});
  return g;
}
function houseModelProc(h){
  const g=new THREE.Group(),n=h.n;
  const box=(w,hh,d,c,x,y,z)=>mesh(new THREE.BoxGeometry(w,hh,d),mat(c,70),x,y,z,g);
  const win=(x,y,z,s=.7)=>{mesh(new THREE.BoxGeometry(s+.16,s+.16,.06),mat(0xffffff,40),x,y,z,g);mesh(new THREE.BoxGeometry(s,s,.1),mat(0x8fc4ee,120),x,y,z+.02,g)};
  const door=(x,z,c=0x7a4a2a,hh=1.7)=>{box(.95,hh,.12,c,x,hh/2,z);mesh(new THREE.SphereGeometry(.07,8,6),mat(0xffd23f,140),x+.3,hh/2,z+.09,g)};
  const roof=(len,w,hh,col,y,rot=0)=>{const r=gableRoof(len,w,hh,col);r.position.y=y;r.rotation.y=rot;g.add(r);return r};
  const chimney=(x,y,z,hh=1.6)=>{box(.55,hh,.55,0x8a5a4a,x,y,z);box(.7,.12,.7,0x4a3a3a,x,y+hh/2,z)};
  const rooms=[];
  if(n==='ワンルームマンション'){
    box(3.4,6,3.2,0xe8e0d0,0,3,0);box(3.7,.3,3.5,0x8a8a99,0,6.15,0);box(1.2,.8,1.2,0xb8b8c6,.8,6.7,-.5);
    for(let f=0;f<3;f++)[-.95,.95].forEach(x=>{win(x,1.7+f*1.9,1.65,.8);mesh(new THREE.BoxGeometry(1.15,.12,.45),mat(0x777788,60),x,1.28+f*1.9,1.85,g);rooms.push({x,y:1.7+f*1.9,z:1.65,w:1.2,h:1.2})});
    door(0,1.66,0x3a4a6a,1.2);box(1.6,.12,.9,0x9a9aa8,0,1.35,2.0)}
  else if(n==='平屋'){
    box(5.2,2.1,3.6,0xfff0d0,0,1.05,0);roof(5.2,3.6,1.7,0xc0392b,2.1);chimney(1.7,3.2,-.5,1.4);
    box(5.2,.15,1.1,0x8a5a35,0,.2,2.35);win(-1.5,1.2,1.82);win(1.5,1.2,1.82);door(0,1.82)}
  else if(n==='ログハウス'){                                  // 丸太を四方に積んだ小屋＋切妻屋根＋煙突
    for(let i=0;i<6;i++){const y=.34+i*.56,o=(i%2)*.0;
      [-1.75,1.75].forEach(z=>{const l=mesh(new THREE.CylinderGeometry(.3,.3,5.5,10),mat(0x9a6a3a,20),0,y,z,g);l.rotation.z=Math.PI/2});
      [-2.75,2.75].forEach(x=>{const l=mesh(new THREE.CylinderGeometry(.3,.3,3.9,10),mat(0x8a5a2a,20),x,y,o,g);l.rotation.x=Math.PI/2})}
    box(4.9,3.2,3.2,0x7a4a2a,0,1.75,0);                       // 中身（すき間を埋める）
    roof(5.6,3.9,2,0x5a3a2a,3.5);chimney(1.7,4.9,-.6,1.8);
    door(.9,2.0,0x4a2a1a,1.7);win(-1.3,1.7,2.04,.8)}
  else if(n==='2階建てファミリーハウス'){
    box(4.6,4.2,3.6,0xffffff,0,2.1,0);box(4.8,.15,3.8,0xd8d8e6,0,2.15,0);roof(4.6,3.6,1.8,0x3f8cff,4.2);chimney(1.5,5.4,-.5,1.3);
    [-1.4,1.4].forEach(x=>{win(x,3.0,1.82);if(x>0)win(x,1.2,1.82)});win(-1.4,1.2,1.82);door(0,1.82,0x3a6a9a);
    box(1.5,.12,.9,0xd9b38c,0,.15,2.2);
    mesh(new THREE.CylinderGeometry(.05,.05,2,6),mat(0xff6b9d),3.4,1,2,g);mesh(new THREE.BoxGeometry(.7,.06,.3),mat(0xffc933),3.4,.7,2,g)}
  else if(n==='タワーマンション'){                         // ガラス張りではなく、普通のマンションと同じ窓つきの壁
    box(5,.6,5,0xcfd6e2,0,.3,0);
    box(3.4,13,3.4,0xd8ccb2,0,7,0);
    for(let i=1;i<9;i++)box(3.55,.14,3.55,0xb8b2a4,0,i*1.55,0);                       // 階ごとの帯
    box(3.7,.3,3.7,0x8a8a99,0,13.65,0);box(1.4,1,1.4,0xb8b8c6,.7,14.3,-.5);box(2.2,.5,2.2,0xffd23f,-.4,14.0,.4);
    for(let f=0;f<8;f++)[-.8,.8].forEach(x=>{
      win(x,f*1.55+1.3,1.75,.7);mesh(new THREE.BoxGeometry(1.1,.1,.4),mat(0x777788,60),x,f*1.55+.95,1.92,g);               // 正面の窓＋バルコニー
      rooms.push({x,y:f*1.55+1.3,z:1.75,w:1.2,h:1.1});
      const w2=(wx,wy,wz,ry)=>{const m=new THREE.Group();m.position.set(wx,wy,wz);m.rotation.y=ry;const a=mesh(new THREE.BoxGeometry(.86,.86,.06),mat(0xffffff,40),0,0,0,m);const b2=mesh(new THREE.BoxGeometry(.7,.7,.1),mat(0x8fc4ee,120),0,0,.02,m);g.add(m)};
      w2(x,f*1.55+1.3,-1.75,Math.PI);w2(1.75,f*1.55+1.3,x,Math.PI/2);w2(-1.75,f*1.55+1.3,x,-Math.PI/2);                      // 背面・側面の窓
    });
    door(0,1.74,0x445566,1.3);box(1.8,.12,1.0,0x9a9aa8,0,1.35,2.1)}
  else if(n==='海辺の豪邸'){
    box(6,2.4,3.6,0xffffff,0,1.2,0);box(4,2,3,0xffffff,0,3.4,0);box(6.4,.2,4,0x3f8cff,0,2.5,0);box(4.4,.2,3.4,0x3f8cff,0,4.5,0);
    win(-1.5,1.3,1.85,.9);win(1.5,1.3,1.85,.9);win(0,3.5,1.55,1);door(0,1.85,0x2a5a8a,1.6);
    mesh(new THREE.BoxGeometry(4,.05,2.4),new THREE.MeshPhongMaterial({color:0x35b8ff,shininess:140}),0,.05,3.6,g);
    [-3.2,3.2].forEach(x=>{const t=tree(0,0,'palm',.8);worldG.remove(t);const i=occ.findIndex(o=>o.g===t);if(i>=0)occ.splice(i,1);t.position.set(x,0,2);g.add(t)})}
  else{ // お城風の家
    box(5,3.4,3.4,0xe8dcc8,0,1.7,0);
    [[-2.6,-1.6],[2.6,-1.6],[-2.6,1.6],[2.6,1.6]].forEach(a=>{mesh(new THREE.CylinderGeometry(.8,.8,5,12),mat(0xf2e6d0,70),a[0],2.5,a[1],g);mesh(new THREE.ConeGeometry(1.1,1.8,12),mat(0xd0455a,70),a[0],5.9,a[1],g)});
    mesh(new THREE.CylinderGeometry(.06,.06,1.4,6),mat(0xffffff),0,5.4,0,g);mesh(new THREE.PlaneGeometry(1,.6),new THREE.MeshBasicMaterial({color:0xff4f86,side:THREE.DoubleSide}),.5,5.8,0,g);
    win(0,2.4,1.75,.9);door(0,1.78,0x7a4a2a,1.8)}
  g.userData.rooms=rooms;
  return g;
}
function housePortrait(h){                                   // 家カードの絵（3Dモデルを撮影してキャッシュ）
  const k='house|'+h.n;if(portCache[k])return portCache[k];
  try{
    if(!portR)portraitInit();
    const g=houseModel(h),b=new THREE.Box3().setFromObject(g),c=b.getCenter(new V3()),sz=b.getSize(new V3()),R=Math.max(sz.x,sz.y*1.1,sz.z);
    g.position.sub(c);g.rotation.y=-.5;portScene.add(g);
    const cam=new THREE.PerspectiveCamera(30,150/130,.1,200);cam.position.set(R*1.0,R*.75,R*1.9);cam.lookAt(0,-R*.04,0);
    portR.setClearColor(0xcfe9ff,1);portR.render(portScene,cam);portScene.remove(g);   // 白い壁が見えるよう、空色の背景
    return portCache[k]=portR.domElement.toDataURL('image/png');
  }catch(e){return ''}
}
function fitText(c,txt,x,y,maxW,size,weight=900){            // 幅に収まるまで文字を小さくして描く
  do{c.font=`${weight} ${size}px ${FONT}`;size-=2}while(c.measureText(txt).width>maxW&&size>10);
  c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x,y);
}
function nameSign(text,col,w=2.2,h=.8){                       // 表札・看板（両面から読める）
  const g=new THREE.Group(),tex=canvasTex(512,Math.round(512*h/w),(c,W,H)=>{c.fillStyle='#fffdf2';rr(c,0,0,W,H,26);c.fill();c.strokeStyle=hex(col);c.lineWidth=18;rr(c,9,9,W-18,H-18,20);c.stroke();c.fillStyle='#3b2f4a';fitText(c,text,W/2,H/2+4,W-70,Math.round(H*.5))});
  mesh(new THREE.BoxGeometry(w,h,.08),mat(0x8a5a35,30),0,0,0,g);
  [1,-1].forEach(sd=>{const m=mesh(new THREE.PlaneGeometry(w*.96,h*.92),new THREE.MeshBasicMaterial({map:tex,transparent:true}),0,0,sd*.046,g);if(sd<0)m.rotation.y=Math.PI});
  return g;
}
/* ---------- 宝くじ売り場（屋台）と抽選会場（ガラガラ）：該当マスの隣に建てる ---------- */
const lotteryDrums=[],lotterySites=[];
function stripeTex(c1,c2){return canvasTex(128,32,(ctx,w,h)=>{for(let i=0;i<8;i++){ctx.fillStyle=i%2?c1:c2;ctx.fillRect(i*16,0,16,h)}})}
function buildLotteryShop(){
  const g=new THREE.Group();
  const box=(w,h,d,c,x,y,z,sh=70)=>mesh(new THREE.BoxGeometry(w,h,d),mat(c,sh),x,y,z,g);
  box(3.2,.2,2.2,0xd9c9a0,0,.1,0);
  box(3,2.4,.2,0xfff0b8,0,1.4,-.9);[-1.4,1.4].forEach(x=>box(.2,2.4,1.9,0xfff0b8,x,1.4,0));         // 後ろと横の壁
  box(3,1.0,1.0,0xe8454c,0,.7,.75);box(3.05,.12,1.1,0xffffff,0,1.26,.75);                           // カウンター
  const aw=mesh(new THREE.BoxGeometry(3.6,.14,2.5),new THREE.MeshPhongMaterial({map:stripeTex('#ffffff','#e8454c'),shininess:60}),0,2.75,.45,g);aw.rotation.x=.18;   // 赤白のひさし
  mesh(new THREE.PlaneGeometry(3,.9),new THREE.MeshBasicMaterial({transparent:true,map:canvasTex(512,152,(c,w,h)=>{c.fillStyle='#e8454c';rr(c,0,0,w,h,24);c.fill();c.strokeStyle='#ffd23f';c.lineWidth=12;rr(c,10,10,w-20,h-20,20);c.stroke();c.fillStyle='#ffe27a';fitText(c,'宝くじ売り場',w/2,h/2+4,w-80,84)}),side:THREE.DoubleSide,transparent:true}),0,3.45,.9,g);
  for(let i=0;i<4;i++)box(.5,.04,.3,0xffd23f,-.9+i*.5,1.34,.7,120);                                    // カウンターの上の宝くじ
  box(1.1,.75,.9,0x8a5a35,0,.55,-.2,30);                                                              // 店員が立つ台
  const clerk=makeDoll({color:0xe8454c,gender:'f',hair:0x4a3426,style:'pony',pose:'wave',scale:2.3});clerk.position.set(0,.92,-.2);clerk.rotation.y=-Math.PI/2;g.add(clerk);   // 店員：正面を向いて立ち、手をふっている   // 店員（カウンターから顔が出る大きさ）
  [-1.5,1.5].forEach(x=>{mesh(new THREE.CylinderGeometry(.04,.04,2.4,6),mat(0xffffff),x,1.2,1.3,g);mesh(new THREE.PlaneGeometry(.7,.45),new THREE.MeshBasicMaterial({color:0xffd23f,side:THREE.DoubleSide}),x+.38,2.2,1.3,g)});
  return g;
}
function buildLotteryDraw(){
  const g=new THREE.Group();
  mesh(new THREE.CylinderGeometry(2.6,2.8,.4,24),mat(0xff9ec4,70),0,.2,0,g);                           // ステージ
  [-1,1].forEach(s=>mesh(new THREE.BoxGeometry(.2,1.6,.2),mat(0x8a5a35,40),s*1.1,1.2,0,g));
  const drum=new THREE.Group();drum.position.set(0,2.0,0);g.add(drum);
  const body=mesh(new THREE.CylinderGeometry(.95,.95,1.5,8),mat(0xe8454c,100),0,0,0,drum);body.rotation.z=Math.PI/2;                      // ガラガラ
  for(let i=0;i<5;i++)mesh(new THREE.SphereGeometry(.14,8,6),mat([0xffd23f,0xffffff,0x4aa3ff,0x4cd68a,0xff9ec4][i],80),(Math.random()-.5)*.8,(Math.random()-.5)*.8,(Math.random()-.5)*.8,drum);
  mesh(new THREE.CylinderGeometry(.04,.04,.9,6),mat(0x333344),1.0,-.45,.0,drum);mesh(new THREE.SphereGeometry(.16,8,6),mat(0xffd23f,120),1.0,-.9,0,drum);   // ハンドル
  mesh(new THREE.PlaneGeometry(4.2,1.1),new THREE.MeshBasicMaterial({transparent:true,map:canvasTex(512,136,(c,w,h)=>{c.fillStyle='#ff4f86';rr(c,0,0,w,h,24);c.fill();c.strokeStyle='#fff';c.lineWidth=10;rr(c,10,10,w-20,h-20,20);c.stroke();c.fillStyle='#fff';fitText(c,'宝くじ抽選会',w/2,h/2+4,w-90,80)}),side:THREE.DoubleSide,transparent:true}),0,4.3,0,g);
  [[-2.2,.9],[2.2,.9],[-2.0,-.9],[2.0,-.9]].forEach((a,i)=>{mesh(new THREE.CylinderGeometry(.02,.02,2,5),mat(0xffffff),a[0],1.6,a[1],g);mesh(new THREE.SphereGeometry(.38,10,8),mat([0xff6b9d,0xffd23f,0x4aa3ff,0x4cd68a][i],100),a[0],2.9,a[1],g)});   // 風船
  const mc=makeDoll({color:0x8e6bff,gender:'m',pose:'wave',scale:1.9});mc.position.set(-1.6,.4,.9);mc.rotation.y=-Math.PI/2;g.add(mc);   // 司会
  lotteryDrums.push(drum);
  return g;
}
function buildLotterySites(){
  [['26','shop'],['77','shop'],['118','shop'],['44','draw'],['97','draw'],['132','draw']].forEach(([id,k])=>{
    const p=POS[id],h=HEAD[id],nrm=new V3(-h.z,0,h.x);
    let best=null;const r=k==='shop'?2.7:4.1,o={gap:1.9,kind:k==='shop'?'lotteryShop':'lotteryDraw'};       // マスのとなり（道ぎわなので余白は小さめ）
    for(const dist of [r+2.0,r+2.9,r+4,r+5.5,r+7.5]){for(const sd of [1,-1]){
      const x=p.x+nrm.x*sd*dist,z=p.z+nrm.z*sd*dist;
      if(canPlace(x,z,r,o)){best={x,z,e:reg(o.kind,x,z,r,o)};break}}
      if(best)break}
    lotterySites.push({id,k,ok:!!best,x:best&&best.x,z:best&&best.z});
    if(!best)return;
    const g=k==='shop'?buildLotteryShop():buildLotteryDraw();
    g.position.set(best.x,0,best.z);g.rotation.y=Math.atan2(p.x-best.x,p.z-best.z);   // マスのほうを向く
    worldG.add(g);best.e.g=g;{const st=lotterySites[lotterySites.length-1];st.g=g;st.drum=k==='draw'?lotteryDrums[lotteryDrums.length-1]:null}
  });
}
const mansions={};                                            // 先に建てておくマンション
function buildMansions(){
  HOUSES.filter(h=>h.n==='ワンルームマンション'||h.n==='タワーマンション').forEach(h=>{
    const g=houseModel(h),b=new THREE.Box3().setFromObject(g),sz=b.getSize(new V3()),r=Math.hypot(sz.x,sz.z)/2+.8;
    const dm=DM&&DFAC(h.n==='タワーマンション'?'tower1':'studio1'),sp=nearSpot(dm?dm.x:-14,dm?dm.z:-30,r,{kind:'mansion'},45)||landSpot(shuffle([1,2,0,4]),0,r,8,20,{kind:'mansion'});
    g.position.set(sp.x,0,sp.z);g.rotation.y=facePath(sp);worldG.add(g);sp.e.g=g;   // 透かし対象にはしない（一室が立つ場面で本体が消えないように）
    mansions[h.n]={g,used:[],h};
  });
}
function facePath(s){                                         // いちばん近い道のほうを向く
  let best=null,bd=1e9;allPts.forEach(q=>{const d=(q.x-s.x)**2+(q.z-s.z)**2;if(d<bd){bd=d;best=q}});
  return best?Math.atan2(best.x-s.x,best.z-s.z):0;
}
function houseSpot(h,size){                                   // 家の場所：地形と配置のルールを通して決める（海辺の豪邸は砂浜だけ）
  const r=Math.hypot(size.x,size.z)/2+.6;
  if(DM){const L=lotFor(h);if(L)return L}
  if(h.n==='海辺の豪邸'){
    const rs=Math.min(r,5.2);
    for(let t=0;t<300;t++){const x=-140+Math.random()*280,z=(coastZ(x)+seaZ(x))/2;if(canPlace(x,z,rs,{zone:'sand'})){return{x,z,rot:0,e:reg('house',x,z,rs,{zone:'sand'})}}}
    const s=anySpot(rs,{zone:'sand',kind:'house'});if(s)return{x:s.x,z:s.z,rot:0,e:s.e};
  }
  const prefs=h.n==='ログハウス'?[3,4]:h.n==='お城風の家'?[4,3,2]:[2,4,1,0];
  const s=landSpot(shuffle(prefs.slice()),0,r,7,18,{kind:'house'})||landSpot(shuffle(prefs.slice()),0,r,7,18,{kind:'house',gap:.8,rim:1})||anySpot(r*.8,{kind:'house',gap:.8,rim:1})||anySpot(r*.6,{kind:'house',gap:.6,rim:.8})||anySpot(r*.35,{kind:'house',gap:.4,rim:.5});   // 街がぎっしりなので、空きが少ないときは、すき間を少しつめて探す
  if(!s){console.error('[LIFE ROAD] 購入した家を置く場所がありません');return{x:-70,z:-5,rot:0,e:reg('house',-70,-5,2,{})}}   // 落ちないよう、西の公園のはしに置く
  return{x:s.x,z:s.z,rot:facePath(s),e:s.e};
}
function smokePuffs(center,R,n=16,rise=3.4,ms=1300){          // 煙だけ（ボン！の文字はなし）
  const puffs=[];
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2+Math.random()*.4;const m=mesh(new THREE.SphereGeometry(.6+Math.random()*.4,8,6),new THREE.MeshBasicMaterial({color:0xf2f2f4,transparent:true,opacity:.85}),center.x,center.y,center.z,worldG);puffs.push({m,a,r:R*(.55+Math.random()*.5),h:rise*(.6+Math.random()*.6)})}
  return anim(ms,k=>puffs.forEach(o=>{const e=easeOut(k);o.m.position.set(center.x+Math.cos(o.a)*o.r*e,center.y+o.h*e,center.z+Math.sin(o.a)*o.r*e);o.m.scale.setScalar(.5+k*2.2);o.m.material.opacity=.85*(1-k)})).then(()=>puffs.forEach(o=>worldG.remove(o.m)));
}
function makeRoomUnit(p,sl,glow){                             // マンションの一室（出っぱったユニット）。glow=明かりをこうこうとつける
  const room=new THREE.Group();
  mesh(new THREE.BoxGeometry(sl.w,sl.h,.5),mat(0xfff7e0,80),0,0,0,room);
  mesh(new THREE.BoxGeometry(sl.w*.7,sl.h*.6,.06),mat(0xffe27a,120,{emissive:glow?0xd9a500:0x8a6a00}),0,.04,.28,room);       // 灯りのついた窓
  if(glow){const gl=mesh(new THREE.PlaneGeometry(sl.w*1.9,sl.h*1.9),new THREE.MeshBasicMaterial({map:canvasTex(128,128,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,2,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,230,130,.9)');g.addColorStop(1,'rgba(255,230,130,0)');c.fillStyle=g;c.fillRect(0,0,w,h)}),transparent:true,depthWrite:false}),0,.04,.4,room);gl.renderOrder=2}
  mesh(new THREE.BoxGeometry(sl.w*1.1,.1,.35),mat(p.color,80),0,-sl.h*.5-.02,.2,room);                                          // バルコニー（プレイヤーの色）
  mesh(new THREE.CylinderGeometry(.03,.03,.9,6),mat(0xffffff),sl.w*.4,sl.h*.5+.4,.2,room);
  mesh(new THREE.PlaneGeometry(.5,.3),new THREE.MeshBasicMaterial({color:p.color,side:THREE.DoubleSide}),sl.w*.4+.26,sl.h*.5+.65,.2,room);
  {const sg=nameSign(p.name,p.color,Math.min(1.5,sl.w*.95),.42);sg.position.set(0,-sl.h*.5+.24,.5);room.add(sg)}                  // バルコニーに表札
  return room;
}
async function popRoom(p,h,mn,quiet){                               // マンションの一室が、ポンと立つ
  const slots=mn.g.userData.rooms,free=slots.map((s,i)=>i).filter(i=>!mn.used.includes(i));
  const idx=free.length?free[rnd(free.length)]:rnd(slots.length);mn.used.push(idx);
  const sl=slots[idx],room=makeRoomUnit(p,sl);room.position.set(sl.x,sl.y,sl.z+.22);mn.last=idx;
  if(quiet){mn.g.add(room);return}                              // 続きから：演出なしで置くだけ
  room.scale.set(.001,.001,.001);mn.g.add(room);mn.g.updateMatrixWorld(true);
  const wpos=mn.g.localToWorld(new V3(sl.x,sl.y,sl.z+.4));
  const az0=Cam.userAz,hgt=mn.h.n==='タワーマンション'?14:7;
  Cam.followObj={position:wpos.clone()};Cam.followDist=(hgt*.9+11)*(aspect()<1?1.4:1);Cam.followEl=.32;Cam.userAz=mn.g.rotation.y;
  await sleep(1300);
  Sound.boom();Sound.pop();Cam.shake=.7;
  smokePuffs(wpos.clone().setY(wpos.y-.4),2.4,14,2.6,1200);
  await anim(750,k=>{const e=easeBack(Math.min(1,k)),sw=.1+.9*e+(k<.55?.2*Math.sin(k/.55*Math.PI):0),sh=.05+.95*e+(k<.55?.35*Math.sin(k/.55*Math.PI):0);room.scale.set(Math.max(.001,sw),Math.max(.001,sh),Math.max(.001,sw))});
  room.scale.set(1,1,1);
  await anim(4200,k=>{Cam.userAz=mn.g.rotation.y+Math.sin(k*Math.PI)*.45});
  Cam.followObj=null;Cam.followDist=null;Cam.followEl=null;Cam.userAz=az0;
}
const houseLog=[];                                            // 建てた順（セーブ・途中参加の再現用）
V.buildHouse=(p,h)=>buildHouseView(p,h,false);
async function buildHouseView(p,h,quiet){
  houseSlots.push(p.id);houseLog.push([p.id,h.n]);
  const mn=mansions[h.n];if(mn)return popRoom(p,h,mn,quiet);
  const g=houseModel(h);
  mesh(new THREE.CylinderGeometry(.05,.05,2,6),mat(0xffffff),-2.4,1,2.6,g);mesh(new THREE.PlaneGeometry(.9,.55),new THREE.MeshBasicMaterial({color:p.color,side:THREE.DoubleSide}),-2.0,1.8,2.6,g);
  {const sg=nameSign(`${p.name}の家`,p.color,2.6,.9);sg.position.set(0,1.25,0);const post=new THREE.Group();[-.9,.9].forEach(x=>mesh(new THREE.CylinderGeometry(.06,.06,1.3,6),mat(0x8a5a35,30),x,.5,0,post));post.add(sg);
   const bb=new THREE.Box3().setFromObject(g);post.position.set(Math.min(bb.max.x-1.4,2.2),0,bb.max.z+.9);g.add(post)}        // 玄関の前に、名前の看板
  const box=new THREE.Box3().setFromObject(g),size=box.getSize(new V3()),hgt=Math.max(4,size.y);
  const sp=withSeed(WORLD_SEED+houseSlots.length*131+h.price%997,()=>houseSpot(h,size));     // 同じ順番なら、どの画面でも同じ場所に建つ
  const gy=worldY(sp.x,sp.z);g.position.set(sp.x,gy,sp.z);g.rotation.y=sp.rot;worldG.add(g);if(DM&&sp.lot)houseYard(g,size,sp);g.updateMatrixWorld(true);if(sp.e)sp.e.g=g;if(quiet)return;g.scale.set(.001,.001,.001);
  const pos=new V3(sp.x,gy,sp.z),focus={position:new V3(pos.x,gy+hgt*.45,pos.z)},az0=Cam.userAz;
  Cam.followObj=focus;Cam.followDist=Math.max(16,hgt*2.4+8)*(aspect()<1?1.5:1);Cam.followEl=.55;Cam.userAz=sp.rot-.8;      // 玄関のある正面を見る
  await sleep(1300);
  Sound.boom();Sound.pop();Cam.shake=.7;
  smokePuffs(pos.clone().setY(.6),Math.max(size.x,size.z)*.8+3,18,3.2,1400);               // 煙だけ
  await anim(750,k=>{
    const e=easeBack(Math.min(1,k)),sw=.1+.9*e+(k<.55?.18*Math.sin(k/.55*Math.PI):0),sh=.02+.98*e+(k<.55?.4*Math.sin(k/.55*Math.PI):0);
    g.scale.set(Math.max(.001,sw),Math.max(.001,sh),Math.max(.001,sw));
  });
  g.scale.set(1,1,1);
  await anim(4200,k=>{Cam.userAz=sp.rot-.8+k*1.6});                                  // 正面を中心に、左から右へゆっくり
  Cam.followObj=null;Cam.followDist=null;Cam.followEl=null;Cam.userAz=az0;
};
async function rebuildHouses(log){for(const[pid,n]of log||[]){const p=G.players[pid],h=HOUSES.find(x=>x.n===n);if(p&&h)await buildHouseView(p,h,true)}}
V.confetti=at=>{
  const o=typeof at==='string'?POS[at].clone():at.clone();o.y=Math.max(o.y,1.2);
  const cs=[0xff6b9d,0xffd23f,0x4aa3ff,0x4cd68a,0xb98cff];
  for(let i=0;i<46;i++){
    const m=new THREE.Mesh(G_('cf',()=>new THREE.PlaneGeometry(.22,.12)),lin(new THREE.MeshBasicMaterial({color:cs[rnd(5)],side:THREE.DoubleSide})));
    m.position.copy(o);scene.add(m);
    confetti.push({m,v:new V3((Math.random()-.5)*7,4+Math.random()*7,(Math.random()-.5)*7),life:0,rs:new V3(Math.random()*9,Math.random()*9,Math.random()*9)});
  }
};
V.bubble=(key,text)=>{
  V.bubbleOff();
  const t=canvasTex(512,200,(c,w,h)=>{
    c.fillStyle='#fff';rr(c,6,6,w-12,h-40,28);c.fill();c.strokeStyle=hex(TILE_COL[SQ[key].c]);c.lineWidth=9;c.stroke();
    c.fillStyle='#fff';c.beginPath();c.moveTo(w/2-24,h-36);c.lineTo(w/2,h-4);c.lineTo(w/2+24,h-36);c.fill();
    c.fillStyle='#3b2f4a';c.font=`900 32px ${FONT}`;c.textAlign='center';c.textBaseline='middle';
    const lines=[];let cur='';for(const ch of text){cur+=ch;if(cur.length>=13){lines.push(cur);cur=''}}if(cur)lines.push(cur);
    lines.slice(0,3).forEach((l,i,a)=>c.fillText(l,w/2,(h-40)/2+(i-(a.length-1)/2)*38));
  });
  bubbleSpr=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false}));
  const p=POS[key];bubbleSpr.position.set(p.x,p.y+4.6,p.z);bubbleSpr.scale.set(8,3.1,1);bubbleSpr.renderOrder=9;scene.add(bubbleSpr);
};
V.bubbleOff=()=>{if(bubbleSpr){scene.remove(bubbleSpr);bubbleSpr=null}};
V.flash=key=>{const t=TILE[key];if(!t)return;anim(600,k=>{t.g.scale.set(1+Math.sin(k*Math.PI)*.3,1+Math.sin(k*Math.PI)*.6,1+Math.sin(k*Math.PI)*.3)})};

/* ---------- 職業カードの肖像（別WebGLで1枚ずつ描画してキャッシュ） ---------- */
let portR=null,portScene=null,portCam=null;const portCache={};
function portrait(job,p,rank){
  const cloth=p?p.cloth:0x3f8cff,gender=p?p.gender:'n';
  if(rank===undefined)rank=(p&&p.job&&job&&p.job.n===job.n&&p.jobRank)?1:0;
  const lk=p?[p.skin,p.hair,p.style,JSON.stringify(p.av3||0)].join('.'):'';
  const k=(job?job.n:'-')+'|'+cloth+'|'+gender+'|'+rank+'|'+lk;if(portCache[k])return portCache[k];
  try{
    if(!portR)portraitInit();
    const d=makeDoll({...lookOf(p),color:cloth,gender,job:job?job.n:null,rank,scale:1});d.rotation.y=-.6;portScene.add(d);
    portR.setClearColor(0x000000,0);portR.render(portScene,portCam);portScene.remove(d);
    return portCache[k]=portR.domElement.toDataURL('image/png');
  }catch(e){return ''}
}
/* アバター選択のプレビュー：選んだ服・せいべつの人形が選んだ色の車に乗っている */
let prevR=null,prevScene=null,prevCam=null;
function renderAvatar(av){
  try{
    if(!prevR){prevR=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});prevR.setSize(240,170);prevR.outputEncoding=THREE.sRGBEncoding;prevScene=new THREE.Scene();
      prevScene.add(new THREE.HemisphereLight(0xffffff,0x99aabb,1.1));const dl=new THREE.DirectionalLight(0xffffff,.8);dl.position.set(2,4,4);prevScene.add(dl);
      prevCam=new THREE.PerspectiveCamera(30,240/170,.1,50);prevCam.position.set(2.3,1.5,3.4);prevCam.lookAt(.05,.45,0)}
    const g=new THREE.Group();
    mesh(new THREE.BoxGeometry(1.5,.3,.8),mat(av.car,100),0,.32,0,g);mesh(new THREE.BoxGeometry(.5,.16,.76),mat(av.car,100),.6,.5,0,g);
    mesh(new THREE.BoxGeometry(.1,.18,.7),mat(0xffffff,100),.78,.28,0,g);mesh(new THREE.BoxGeometry(.1,.18,.7),mat(0x666666,100),-.78,.28,0,g);
    [-.3,.3].forEach(z=>mesh(new THREE.SphereGeometry(.07,8,6),mat(0xfff3a0,100,{emissive:0x886600}),.78,.38,z,g));
    [[.5,.45],[.5,-.45],[-.5,.45],[-.5,-.45]].forEach(a=>{const t=mesh(new THREE.CylinderGeometry(.17,.17,.14,14),mat(0x222222,30),a[0],.17,a[1],g);t.rotation.x=Math.PI/2});
    mesh(new THREE.BoxGeometry(.26,.02,.26),mat(0x2a2236,20),.25,.485,-.1,g);
    const d=makeDoll({...lookOf(av),ride:'car',scale:1.7});d.position.set(.25,.49,-.1);g.add(d);
    g.rotation.y=-.35;prevScene.add(g);
    prevR.setClearColor(0x000000,0);prevR.render(prevScene,prevCam);prevScene.remove(g);
    return prevR.domElement.toDataURL('image/png');
  }catch(e){return ''}
}

function portraitPet(pt){
  const k='pet|'+pt.species+'|'+pt.col;if(portCache[k])return portCache[k];
  try{
    if(!portR){portraitInit()}
    const d=makePet(2.45,pt.col,pt.species);d.rotation.y=-.7;d.position.set(-.1,0,0);portScene.add(d);
    portR.setClearColor(0x000000,0);portR.render(portScene,portCam);portScene.remove(d);
    return portCache[k]=portR.domElement.toDataURL('image/png');
  }catch(e){return ''}
}
function portraitInit(){
  portR=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});portR.setSize(150,130);portR.outputEncoding=THREE.sRGBEncoding;portScene=new THREE.Scene();
  portScene.add(new THREE.HemisphereLight(0xffffff,0x99aabb,1.1));const dl=new THREE.DirectionalLight(0xffffff,.7);dl.position.set(2,3,4);portScene.add(dl);
  portCam=new THREE.PerspectiveCamera(30,150/130,.1,50);portCam.position.set(1.4,.9,2.6);portCam.lookAt(0,.4,0);
  portCam2=new THREE.PerspectiveCamera(30,150/130,.1,50);portCam2.position.set(.75,.62,1.25);portCam2.lookAt(0,.4,0);   // 顔・上半身の寄り
}
let portCam2=null;

function portraitBust(c){                       // プロフィール用：顔が大きく写る写真
  const k='bust|'+[c.cloth,c.gender,c.skin,c.hair,c.style,c.old?1:0,JSON.stringify(c.av3||0)].join('|');if(portCache[k])return portCache[k];
  try{
    if(!portR)portraitInit();
    const d=makeDoll({...lookOf(c),old:c.old,scale:1});d.rotation.y=-.5;portScene.add(d);
    portR.setClearColor(0x000000,0);portR.render(portScene,portCam2);portScene.remove(d);
    return portCache[k]=portR.domElement.toDataURL('image/png');
  }catch(e){return ''}
}

/* ---------- 記念の絵：自分と相手（配偶者・恋人・ペット）がならんで「わ〜い！」 ---------- */
let pairR=null,pairScene=null,pairCam=null;
function portraitTogether(p,c,kind){
  try{
    if(!pairR){pairR=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});pairR.setPixelRatio(1);pairR.setSize(560,420);pairR.outputEncoding=THREE.sRGBEncoding;pairScene=new THREE.Scene();
      pairScene.add(new THREE.HemisphereLight(0xffffff,0x99aabb,1.1));const dl=new THREE.DirectionalLight(0xffffff,.7);dl.position.set(2,3,4);pairScene.add(dl);
      pairCam=new THREE.PerspectiveCamera(30,4/3,.1,50);pairCam.position.set(2.5,.75,0);pairCam.lookAt(0,.42,0)}
    const g=new THREE.Group();
    const me=makeDoll({...lookOf(p),pose:'up',job:kind==='spouse'?null:(p.job&&!p.retired?p.job.n:null),scale:1});me.position.set(0,.06,.2);me.rotation.z=-.08;g.add(me);
    let you;if(kind==='pet'){you=makePet(1.5,c.col,c.species);you.position.set(.1,0,-.28);you.rotation.y=.2}
    else{you=makeDoll({...lookOf(c),pose:'up',scale:1});you.position.set(0,.06,-.2);you.rotation.z=.08}
    g.add(you);
    if(kind==='spouse'){                                                                                 // ベールと蝶ネクタイ、ブーケ
      const bride=(c.gender==='f'||p.gender!=='f')?you:me;
      mesh(new THREE.ConeGeometry(.2,.3,12,1,true),new THREE.MeshPhongMaterial({color:0xffffff,transparent:true,opacity:.7,side:THREE.DoubleSide}),-.06,.5,0,bride);
      mesh(new THREE.SphereGeometry(.07,8,6),mat(0xff8fc0,60),.14,.2,0,bride);[[0,.05],[.04,-.04],[-.03,-.03]].forEach(([y,z])=>mesh(new THREE.SphereGeometry(.03,6,6),mat(0xffe27a,60),.19,.2+y,z,bride));
    }
    const hc=kind==='pet'?0xffb347:0xff5a8a;                                                             // ハートと紙ふぶき
    [[0,1.0,0,.11],[.0,.9,.42,.07],[0,.92,-.44,.07]].forEach(([x,y,z,r])=>{const h=new THREE.Group();[-1,1].forEach(sd=>mesh(new THREE.SphereGeometry(r,10,8),mat(hc,90),0,r*.35,sd*r*.62,h));const t=mesh(new THREE.ConeGeometry(r*1.25,r*1.7,4),mat(hc,90),0,-r*.72,0,h);t.rotation.set(Math.PI,Math.PI/4,0);t.scale.x=.55;h.position.set(x,y,z);g.add(h)});
    const cs=[0xff6b9d,0xffd23f,0x4aa3ff,0x4cd68a,0xb98cff];for(let i=0;i<26;i++){const m=mesh(new THREE.BoxGeometry(.01,.05,.03),mat(cs[i%5],60),-.3,.15+((i*37)%100)/100*1.0,-.75+((i*53)%100)/100*1.5,g);m.rotation.x=i}
    pairScene.add(g);pairR.setClearColor(kind==='pet'?0xfff0d2:0xffe1ec,1);pairR.render(pairScene,pairCam);pairScene.remove(g);
    return pairR.domElement.toDataURL('image/jpeg',.86);                                                // 保存できる記念写真（背景つき）
  }catch(e){console.warn(e);return ''}
}

/* ---------- 結果発表：雲の上の表彰台（1〜3位は台の上で大よろこび、4位は横でにっこり、5位以下はうしろでしょんぼり） ---------- */
let podium=null,heavenMist=null;
function buildPodium(ranked){
  if(podium)return podium;
  const base=POS[150].clone();base.y=110;
  const g=new THREE.Group();g.position.copy(base);worldG.add(g);
  const cl=new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x8a8a99});
  for(let i=0;i<34;i++){const a=i/34*6.283,r=3+((i*7)%10)*.75,m=mesh(new THREE.SphereGeometry(1,10,8),cl,Math.cos(a)*r*1.25,-.9-((i*3)%5)*.12,Math.sin(a)*r*.7,g);m.scale.set(2.2+(i%3)*.5,1,2+(i%4)*.4)}
  mesh(new THREE.CylinderGeometry(9,9.5,.5,40),cl,0,-.45,0,g).scale.z=.62;
  const blocks=[[0,1.7,0xffd23f,'1'],[-2.3,1.15,0xdfe6ee,'2'],[2.3,.8,0xd9905a,'3']];
  blocks.forEach(([x,h,c,n])=>{mesh(new THREE.BoxGeometry(2.2,h,1.8),mat(c,120,{emissive:n==='1'?0x4a3800:0}),x,h/2-.2,0,g);
    mesh(new THREE.PlaneGeometry(1.1,Math.min(1.1,h*.8)),new THREE.MeshBasicMaterial({transparent:true,map:canvasTex(128,128,cx=>{cx.fillStyle='#3b2f4a';fitText(cx,n,64,70,110,110)})}),x,h/2-.2,.91,g)});
  const halo=mesh(new THREE.TorusGeometry(5.2,.14,8,48),mat(0xffe27a,140,{emissive:0xb38a00}),0,7.4,-.6,g);halo.rotation.x=Math.PI/2;
  [[0,3.2],[-3.4,2],[3.4,2]].forEach(([x,r])=>{const b=mesh(new THREE.CylinderGeometry(r*.2,r,18,14,1,true),new THREE.MeshBasicMaterial({color:0xfff4b8,transparent:true,opacity:.12,depthWrite:false,side:THREE.DoubleSide,fog:false}),x,8.4,-.4,g);b.userData.flat=1});
  const actors=[];
  const tag=(p,i,x,y,z)=>{const medal=['🥇','🥈','🥉'][i]||`${i+1}位`;
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false,map:canvasTex(384,150,(c,W,H)=>{c.fillStyle='#fffdf2';rr(c,4,4,W-8,H-8,26);c.fill();c.strokeStyle=hex(p.color);c.lineWidth=10;rr(c,8,8,W-16,H-16,22);c.stroke();c.fillStyle='#3b2f4a';fitText(c,`${medal} ${p.name}`,W/2,52,W-50,50);c.fillStyle='#b06a00';fitText(c,`${fmt(p.final)}円`,W/2,108,W-50,38)})}));
    const ts=i<3?1:.74;sp.scale.set(2.5*ts,.98*ts,1);sp.position.set(x,y,z);sp.renderOrder=9;g.add(sp)};
  ranked.forEach((p,i)=>{
    const top=i<3,low=i>=4,pl={...lookOf(p),old:ageOfKey(p.pos)>=75,job:p.job&&!p.retired?p.job.n:null,rank:p.jobRank,joy:top||i===3,sad:low,scale:2.5},d=makeDoll({...pl,pose:top?'up':i===3?'wave':null});
    const dS=top?makeDoll({...pl,pose:'up'}):null;                                         // 撮影用：ばんざいのまま、跳ねずにぴたっと止まる
    const holder=new THREE.Group();d.rotation.y=-Math.PI/2;holder.add(d);if(dS){dS.rotation.y=-Math.PI/2;dS.visible=false;holder.add(dS)}
    let x,y,z;
    if(top){x=blocks[i][0];y=blocks[i][1]-.2;z=0}
    else if(i===3){x=4.4;y=-.2;z=.5}
    else{const k=i-4;x=-4.6-k*1.9;y=-.2;z=-2.0;d.rotation.x=.34;d.position.z=.1;                 // うつむく
      const gl=mesh(new THREE.SphereGeometry(.34,8,6),new THREE.MeshLambertMaterial({color:0x7f8aa8,transparent:true,opacity:.8}),0,2.15,0,holder);gl.scale.set(1.5,.6,1)}   // どんより雲
    holder.position.set(x,y,z);g.add(holder);
    if(i===0)[d,dS].forEach(dd=>{const cr=new THREE.Group();mesh(new THREE.CylinderGeometry(.13,.11,.09,8,1,true),mat(0xffd23f,160,{emissive:0x664400,side:THREE.DoubleSide}),0,0,0,cr);for(let k=0;k<5;k++)mesh(new THREE.ConeGeometry(.03,.09,4),mat(0xffd23f,160,{emissive:0x664400}),Math.cos(k*1.257)*.115,.08,Math.sin(k*1.257)*.115,cr);cr.position.set(0,.66,0);dd.add(cr)});
    tag(p,i,x,y+(low?2.85:i===3?2.3:2.45),z+.05);
    actors.push({holder,d,dS,i,y,ph:i*1.3});
  });
  const t0=performance.now();
  const timer=setInterval(()=>{const t=(performance.now()-t0)/1000;
    actors.forEach(a=>{
      if(a.i<3){const j=Math.abs(Math.sin(t*(4.4-a.i*.5)+a.ph));a.holder.position.y=a.y+j*(.75-a.i*.15);a.holder.rotation.y=Math.sin(t*2.2+a.ph)*.25;a.holder.scale.set(1+(1-j)*.05,1-(1-j)*.07+j*.03,1+(1-j)*.05)}
      else if(a.i===3){a.holder.rotation.z=Math.sin(t*2)*.07;a.holder.position.y=a.y+Math.abs(Math.sin(t*2))*.08}
      else{a.holder.rotation.y=Math.sin(t*.9+a.ph)*.1;a.d.rotation.x=.34+Math.sin(t*1.4+a.ph)*.04}
    });
    halo.rotation.z=t*.3;
  },16);
  const conf=setInterval(()=>{if(!document.hidden)V.confetti(new V3(base.x+(Math.random()-.5)*7,base.y+5.5,base.z+(Math.random()-.5)*2))},900);
  const n=ranked.length,xmin=n>4?-4.6-(n-5)*1.9-1.05:-3.7,xmax=n>3?5.5:3.7;                 // 全員が画面に入る幅
  return podium={g,base,actors,timer,conf,cx:(xmin+xmax)/2,half:(xmax-xmin)/2};
}
function podiumPhoto(title){                                  // 記念撮影：飛び跳ねる動きは止めて、表情だけの静止ポーズで撮る（4:3）
  const acts=podium?podium.actors:[];
  acts.forEach(a=>{if(a.i<3){a.holder.position.y=a.y;a.holder.rotation.set(0,0,0);a.holder.scale.set(1,1,1);if(a.dS){a.d.visible=false;a.dS.visible=true}}else if(a.i===3){a.holder.rotation.z=0;a.holder.position.y=a.y}});
  const cv=shot43({});
  acts.forEach(a=>{if(a.dS){a.d.visible=true;a.dS.visible=false}});                      // 動きをもとに戻す
  return finishShot(cv,title,'');
}

/* ---------- 記念写真づくり（共通）：人形やモノを並べて、1枚の写真にする ---------- */
function ensurePair(){
  if(pairR)return;
  pairR=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});pairR.setPixelRatio(1);pairR.setSize(560,420);pairR.outputEncoding=THREE.sRGBEncoding;pairScene=new THREE.Scene();
  pairScene.add(new THREE.HemisphereLight(0xffffff,0x99aabb,1.1));const dl=new THREE.DirectionalLight(0xffffff,.7);dl.position.set(2,3,4);pairScene.add(dl);
  pairCam=new THREE.PerspectiveCamera(30,4/3,.1,50);pairCam.position.set(2.5,.75,0);pairCam.lookAt(0,.42,0);
}
function photoShot(build){                                    // build(g) が {bg,pos,look,fov} を返す
  try{ensurePair();const g=new THREE.Group(),sp=build(g);pairScene.add(g);
    const cam=new THREE.PerspectiveCamera(sp.fov||30,4/3,.1,400);cam.position.set(...sp.pos);cam.lookAt(...sp.look);
    pairR.setClearColor(sp.bg,1);pairR.render(pairScene,cam);pairScene.remove(g);
    return pairR.domElement.toDataURL('image/jpeg',.86);
  }catch(e){console.warn(e);return ''}
}
const FACE=-1.25;                                             // 斜め前のカメラに、顔を向ける
function heartAt(g,x,y,z,r,c=0xff5a8a,ry=0){const h=new THREE.Group();[-1,1].forEach(sd=>mesh(new THREE.SphereGeometry(r,10,8),mat(c,90),0,r*.35,sd*r*.62,h));const t=mesh(new THREE.ConeGeometry(r*1.25,r*1.7,4),mat(c,90),0,-r*.72,0,h);t.rotation.set(Math.PI,Math.PI/4,0);t.scale.x=.55;h.position.set(x,y,z);h.rotation.y=ry;h.userData.heart=1;g.add(h)}
function bitsAt(g,n,cx,cy,cz,sx,sy,sz){const cs=[0xff6b9d,0xffd23f,0x4aa3ff,0x4cd68a,0xb98cff];for(let i=0;i<n;i++){const m=mesh(new THREE.BoxGeometry(.05,.05,.012),mat(cs[i%5],60),cx+(((i*37)%100)/100-.5)*sx,cy+(((i*53)%100)/100)*sy,cz+(((i*71)%100)/100-.5)*sz,g);m.rotation.set(i,i*2,i*3)}}
function labelSprite(txt,col,w=1.5,h=.42,y=1){const sp=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthTest:false,fog:false,map:canvasTex(384,Math.round(384*h/w),(c,W,H)=>{c.fillStyle='#fffdf2';rr(c,5,5,W-10,H-10,H*.4);c.fill();c.strokeStyle=hex(col);c.lineWidth=10;rr(c,9,9,W-18,H-18,H*.36);c.stroke();c.fillStyle='#3b2f4a';fitText(c,txt,W/2,H/2+3,W-60,Math.round(H*.5))})}));sp.scale.set(w,h,1);sp.position.y=y;sp.renderOrder=9;return sp}
function riderList(p){                                        // 同じ車に乗っている全員
  const l=[{k:'me'}];if(p.spouse)l.push({k:'sp'});else if(p.lover)l.push({k:'lv'});
  (p.kidList||[]).forEach(k=>l.push({k:'kid',kid:k}));for(let i=0;i<(p.grand||0);i++)l.push({k:'grand',i});(p.petList||[]).forEach(pt=>l.push({k:'pet',pt}));
  return l;
}
function housePhoto(p,h,family){                               // 家の記念写真。family=車に同乗する全員が家の前にならぶ。マンションは、買った部屋の明かりがついた写真
  return photoShot(g=>{
    const hm=houseModel(h),b=new THREE.Box3().setFromObject(hm),c=b.getCenter(new V3()),sz=b.getSize(new V3());
    hm.position.set(-c.x,-b.min.y,-c.z);g.add(hm);
    const mn=mansions[h.n],rooms=hm.userData.rooms;
    if(mn&&rooms){const sl=rooms[mn.last!==undefined&&rooms[mn.last]?mn.last:0],ru=makeRoomUnit(p,sl,true);ru.position.set(sl.x,sl.y,sl.z+.22);hm.add(ru)}    // 買った部屋に灯り
    let R=Math.max(sz.x,sz.y*1.05,sz.z);const ds=Math.max(1.8,R*(family?.27:.2)),zf=sz.z*.5+ds*.6;let signX=-sz.x*.32,rowW=0;
    if(mn&&rooms&&!family){hm.userData.room=true}
    else if(!family){
      const d=makeDoll({...lookOf(p),pose:'wave',joy:true,job:p.job&&!p.retired?p.job.n:null,rank:p.jobRank,scale:ds});d.position.set(sz.x*.28,0,zf);d.rotation.y=FACE;g.add(d);
    }else{
      const L=riderList(p),wd=r=>ds*(r.k==='pet'?.62:r.k==='kid'?.52:r.k==='grand'?.42:.66),tot=L.reduce((a,r)=>a+wd(r),0);let x=-tot/2;
      R=Math.max(R,tot*1.1);signX=tot/2+ds*1.1;rowW=tot;
      L.forEach(r=>{
        let d,w=wd(r);
        if(r.k==='me')d=makeDoll({...lookOf(p),pose:'wave',joy:true,job:p.job&&!p.retired?p.job.n:null,rank:p.jobRank,scale:ds});
        else if(r.k==='sp')d=makeDoll({color:0xff8fb5,gender:p.gender==='f'?'m':'f',...lookOf(p.spouseInfo),old:ageOfKey(p.pos)>=75,joy:true,scale:ds*.95});
        else if(r.k==='lv')d=makeDoll({color:0xffb6cf,gender:p.gender==='f'?'m':'f',...lookOf(p.loverInfo),joy:true,scale:ds*.92});
        else if(r.k==='kid')d=makeDoll({...lookOf(r.kid),skin:r.kid.skin||p.skin,pose:'up',joy:true,scale:ds*.7});
        else if(r.k==='grand')d=makeDoll({color:KID_COL[(r.i+2)%5],gender:r.i%2?'m':'f',skin:p.skin,pose:'up',joy:true,scale:ds*.55});
        else d=makePet(ds*.9,r.pt.col,r.pt.species);
        d.position.set(x+w/2,0,zf+(r.k==='kid'||r.k==='grand'?ds*.18:0));d.rotation.y=FACE;g.add(d);x+=w;
      });
    }
    const gr=mesh(new THREE.CircleGeometry(R*1.9,32),mat(0xbfe3a4,10),0,-.02,0,g);gr.rotation.x=-Math.PI/2;
    {const sg=nameSign(`${p.name}の家`,p.color,ds*1.5,ds*.5);sg.position.set(signX,ds*.55,sz.z*.5+ds*.8);sg.rotation.y=.25;g.add(sg)}
    g.rotation.y=-.5;
    if(hm.userData.room){                                       // マンション：買った部屋の明かりをアップで
      const sl=rooms[mn.last!==undefined&&rooms[mn.last]?mn.last:0],lx=sl.x-c.x,ly=sl.y-b.min.y,lz=sl.z+.22-c.z,cs=Math.cos(-.5),sn=Math.sin(-.5),wx=lx*cs+lz*sn,wz=-lx*sn+lz*cs,dd=Math.max(7,R*.55);
      return{bg:0xcfe9ff,pos:[wx+.33*dd,ly+.15*dd,wz+.93*dd],look:[wx,ly,wz]};
    }
    if(family&&sz.y>sz.x*1.6){const Rt=Math.max(sz.x*1.5,sz.z*1.5,rowW*1.5);return{bg:0xcfe9ff,pos:[Rt*.9,Rt*.55,Rt*2.5],look:[0,Rt*.32,0]}}   // 高い建物：足もとの家族がよく見えるように寄る
    return{bg:0xcfe9ff,pos:[R*.9,R*.8,R*2.55],look:[0,sz.y*(mn?.45:.36),0]};
  });
}
function jailPhoto(p,why){                                     // マグショット：囚人服で、罪名の札を持って、正面から
  return photoShot(g=>{
    const wall=mesh(new THREE.PlaneGeometry(7,4.6),new THREE.MeshBasicMaterial({map:canvasTex(512,336,(c,W,H)=>{
      c.fillStyle='#cfd6c9';c.fillRect(0,0,W,H);c.strokeStyle='#2b2f40';c.fillStyle='#2b2f40';c.lineWidth=3;c.font='700 20px sans-serif';
      for(let k=0;k<=22;k++){const y=H*(1-.2*k/4.6),long=k%5===0;[[.26,.40],[.60,.74]].forEach(([x0,x1],i)=>{c.beginPath();c.moveTo(W*(i?x1-(long?.14:.07):x0),y);c.lineTo(W*(i?x1:x0+(long?.14:.07)),y);c.stroke()});
        if(long){c.fillText(String(140+k*4),W*.43,y+6);c.fillText(String(140+k*4),W*.545,y+6)}}
    })}),0,2.3,-1.3,g);
    const d=makeDoll({...lookOf(p),color:0xff8a1f,prison:true,sad:true,scale:2.5});d.position.set(0,0,0);d.rotation.y=-Math.PI/2;g.add(d);
    const pl=mesh(new THREE.PlaneGeometry(.96,.54),new THREE.MeshBasicMaterial({map:canvasTex(256,144,(c,W,H)=>{c.fillStyle='#fffdf2';c.fillRect(0,0,W,H);c.strokeStyle='#222';c.lineWidth=7;c.strokeRect(4,4,W-8,H-8);c.fillStyle='#777';fitText(c,'留置所',W/2,H*.16,W-40,24);c.fillStyle='#222';fitText(c,p.name,W/2,H*.43,W-30,50);c.fillStyle='#c4202a';fitText(c,why,W/2,H*.78,W-30,38)})}),0,.5,.5,g);
    [-1,1].forEach(sd=>mesh(new THREE.SphereGeometry(.075,8,6),mat(p.skin||0xffd9b3,60),sd*.5,.52,.52,g));                                                   // 札を持つ手
    return{bg:0x23262f,pos:[0,1.05,3.75],look:[0,1.0,0],fov:30};
  });
}
function birthPhoto(p,born){                                   // 赤ちゃん誕生：パパとママと赤ちゃん
  return photoShot(g=>{
    const me=makeDoll({...lookOf(p),pose:'up',joy:true,scale:1});me.position.set(0,.06,.5);g.add(me);
    if(p.spouseInfo){const sp=makeDoll({color:0xff8fb5,...lookOf(p.spouseInfo),pose:'up',joy:true,scale:1});sp.position.set(0,.06,-.5);g.add(sp)}
    born.forEach((k,i)=>{const b=makeDoll({...lookOf(k),skin:k.skin||p.skin,pose:'up',joy:true,scale:.55});b.position.set(.3,.06,(i-(born.length-1)/2)*.42);g.add(b)});
    [[-.4,1.15,.2,.1],[-.4,1.0,-.35,.07],[-.4,1.1,.7,.07]].forEach(([x,y,z,r])=>heartAt(g,x,y,z,r,0xff8fb0));
    bitsAt(g,30,-.2,.1,0,1,1.1,1.6);
    return{bg:0xfff1c9,pos:[3.0,.8,0],look:[0,.55,0]};
  });
}
function jobPhoto(p,title){                                    // 新しい職業：その制服で、手をふる
  return photoShot(g=>{
    const d=makeDoll({...lookOf(p),pose:'wave',joy:true,job:p.job?p.job.n:null,rank:p.jobRank,scale:1.2});d.position.set(0,.04,0);g.add(d);
    g.add(labelSprite(title,p.color,1.7,.44,1.18));
    bitsAt(g,34,-.2,.1,0,1.2,1.3,1.8);
    return{bg:0xcfe9ff,pos:[2.9,.85,0],look:[0,.66,0]};
  });
}
function lottoPhoto(p,amt){                                    // 宝くじ1等：大よろこび
  return photoShot(g=>{
    const d=makeDoll({...lookOf(p),pose:'up',joy:true,scale:1.2});d.position.set(0,.04,0);g.add(d);
    g.add(labelSprite(`1等 ${fmt(amt)}円！`,0xe6a800,2.1,.5,1.2));
    for(let i=0;i<14;i++){const a=i*.9,r=.5+(i%4)*.18,m=mesh(new THREE.CylinderGeometry(.09,.09,.02,12),mat(0xffd23f,140,{emissive:0x664400}),Math.cos(a)*r*.4-.35,.1+(i%5)*.22,Math.sin(a)*r*1.2,g);m.rotation.x=1+i}
    bitsAt(g,34,-.2,.2,0,1.2,1.4,1.8);
    return{bg:0xfff2b0,pos:[3.1,.85,0],look:[0,.68,0]};
  });
}
function carPhoto(p,title){                                    // 新車：リボンをかけた車の横で、ばんざい
  return photoShot(g=>{
    const car=buildCarModel(p.color);g.add(car);
    const rb=mat(0xff3b5c,80);mesh(new THREE.BoxGeometry(.12,.04,.84),rb,.1,.62,0,car);mesh(new THREE.BoxGeometry(1.52,.04,.12),rb,0,.62,0,car);
    [-1,1].forEach(sd=>{const lp=mesh(new THREE.SphereGeometry(.12,8,6),rb,.1,.68,sd*.12,car);lp.scale.set(1.4,.8,1)});
    const d=makeDoll({...lookOf(p),pose:'up',joy:true,scale:1.5});d.position.set(.3,0,1.05);d.rotation.y=-.75;g.add(d);
    g.add(labelSprite(title,p.color,1.8,.46,1.6));
    const gr=mesh(new THREE.CircleGeometry(3.4,32),mat(0xc8d0dc,10),0,-.02,0,g);gr.rotation.x=-Math.PI/2;
    bitsAt(g,30,0,.4,0,3,1.5,3);
    return{bg:0xd9f0ff,pos:[3.1,1.55,3.8],look:[0,.7,.2]};
  });
}

/* ---------- 結婚式場・役所（地上に実物を建てる）と、結婚式の動画・写真 ---------- */
const WEDSPOT={},WEDSITE={},WED_R={0:14,1:11.5,2:9},WS=.72,ARCHZ=gr=>gr===2?-2.6:-.6;
const WED_NAME={0:'グランドウェディング',1:'ちいさなチャペル',2:'市役所'};
function weddingSpots(){                                      // 場所を先に確保する：役所は中央の街区、式場は高級住宅街
  (DM?[[2,9,DFAC('cityhall').x,DFAC('cityhall').z],[0,14,DFAC('wedding').x,DFAC('wedding').z],[1,11.5,DESIGN.lots.find(l=>l.district==='luxury').x,DESIGN.lots.find(l=>l.district==='luxury').z]]:[[2,9,0,-28],[0,14,21,-32],[1,11.5,-30,-31]]).forEach(([gr,R,cx,cz])=>{const r=R*WS,sp=nearSpot(cx,cz,r,{kind:'wedding'},45);
    if(sp)WEDSPOT[gr]={x:sp.x,z:sp.z,r,rot:facePath(sp),e:sp.e};
  });
}
function buildWeddingSites(){                                 // 場所に、式場・役所を建てる（いちばん近い道のほうが正面）
  for(const gr of [0,1,2]){
    const sp=WEDSPOT[gr];if(!sp)continue;
    const g=new THREE.Group();g.rotation.y=sp.rot;g.scale.setScalar(WS);g.position.set(sp.x+2*WS*Math.sin(sp.rot),0,sp.z+2*WS*Math.cos(sp.rot));     // ローカル(0,0,-2)が登録した円の中心
    buildVenue(g,gr,true);worldG.add(g);WEDSITE[gr]={g,rot:sp.rot};      // ※ 実物は登録した円の中におさまる（回転した大きな箱は、はみ出し判定が実際より大きく出るので、ひもづけない）
  }
}
function buildVenue(g,gr,sign){                               // 建物・じゅうたん・花のアーチ（ローカル：正面が+z、地面がy=0）
  const R=WED_R[gr],archZ=ARCHZ(gr);
  const lawn=mesh(new THREE.CircleGeometry(R-.6,40),new THREE.MeshLambertMaterial({color:gr===0?0xbfe6a0:0xc9eaa8}),0,.02,-2,g);lawn.rotation.x=-Math.PI/2;lawn.userData.flat=1;
  if(gr<2){
    const ch=new THREE.Group(),sc=gr===0?1.2:1,cz=gr===0?-9.2:-9;ch.position.set(0,0,cz);ch.scale.setScalar(sc);g.add(ch);
    mesh(new THREE.BoxGeometry(7,5,6),mat(0xfff4ee,60),0,2.5,0,ch);
    const roof=mesh(new THREE.ConeGeometry(4.6,2.8,4),mat(gr===0?0xf2c94c:0x8fc4ee,gr===0?140:80,gr===0?{emissive:0x5a4300}:undefined),0,6.4,0,ch);roof.rotation.y=Math.PI/4;
    mesh(new THREE.BoxGeometry(1.5,2.6,1.5),mat(0xfff4ee,60),0,8.2,0,ch);mesh(new THREE.ConeGeometry(1.2,1.5,4),mat(0xffd23f,100),0,10.2,0,ch).rotation.y=Math.PI/4;
    const door=mat(0x6a4328,40);mesh(new THREE.BoxGeometry(1.8,3,.2),door,0,1.5,3.05,ch);mesh(new THREE.SphereGeometry(.9,12,8),door,0,3,3.05,ch).scale.set(1,1,.12);
    mesh(new THREE.CircleGeometry(.85,20),new THREE.MeshBasicMaterial({map:canvasTex(128,128,(c,w,h)=>{const cs=['#ff6b9d','#ffd23f','#4aa3ff','#4cd68a','#b98cff','#ff9a3d'];for(let i=0;i<6;i++){c.fillStyle=cs[i];c.beginPath();c.moveTo(w/2,h/2);c.arc(w/2,h/2,w/2,i*1.047,(i+1)*1.047);c.fill()}c.strokeStyle='#fff';c.lineWidth=6;c.beginPath();c.arc(w/2,h/2,w/2-3,0,7);c.stroke()})}),0,4.3,3.03,ch);
    [-2.3,2.3].forEach(x=>mesh(new THREE.PlaneGeometry(.9,1.7),new THREE.MeshBasicMaterial({color:0xbfe6ff}),x,2.8,3.03,ch));
    mesh(new THREE.BoxGeometry(3,.2,1.2),mat(0xe8dcc8,40),0,.1,3.6,ch);
    glbSwap(ch,gr===0?'wedding_luxury':'wedding_standard',{s:gr===0?.85:.95,origin:true});ch.scale.setScalar(1);
    const front=cz+3*sc,end=gr===0?8.4:8,len=end-front;
    const carp=mesh(new THREE.PlaneGeometry(1.7,len),new THREE.MeshLambertMaterial({color:0xd8344f}),0,.04,front+len/2,g);carp.rotation.x=-Math.PI/2;
    [-.9,.9].forEach(x=>{const e=mesh(new THREE.PlaneGeometry(.09,len),new THREE.MeshBasicMaterial({color:0xffd23f}),x,.045,front+len/2,g);e.rotation.x=-Math.PI/2});
    if(gr===0){
      [-1,1].forEach(sd=>{mesh(new THREE.CylinderGeometry(.22,.26,3.4,12),mat(0xf2c94c,140,{emissive:0x4a3800}),sd*3.9,1.7,-5.6,g);mesh(new THREE.SphereGeometry(.34,10,8),mat(0xffe27a,160,{emissive:0xb38a00}),sd*3.9,3.6,-5.6,g)});
      [-1,0,1].forEach(i=>{const b=mesh(new THREE.CylinderGeometry(.5,3,16,14,1,true),new THREE.MeshBasicMaterial({color:0xfff4b8,transparent:true,opacity:.14,depthWrite:false,side:THREE.DoubleSide,fog:false}),i*4.6,8,-11.2,g);b.rotation.z=i*.12;b.userData.flat=1});
    }
  }else{                                                      // 役所
    const hz=-6.6,hall=new THREE.Group();hall.position.set(0,0,hz);g.add(hall);
    mesh(new THREE.BoxGeometry(7,5,4.4),mat(0xe9e4d6,50),0,2.5,0,hall);mesh(new THREE.BoxGeometry(7.5,.4,4.8),mat(0x8d8d99,40),0,5.2,0,hall);
    mesh(new THREE.BoxGeometry(2,1.8,1.6),mat(0xe9e4d6,50),0,6.3,0,hall);
    mesh(new THREE.CircleGeometry(.62,20),new THREE.MeshBasicMaterial({map:canvasTex(128,128,(c,w,h)=>{c.fillStyle='#fff';c.beginPath();c.arc(w/2,h/2,w/2,0,7);c.fill();c.strokeStyle='#333';c.lineWidth=6;c.beginPath();c.arc(w/2,h/2,w/2-4,0,7);c.stroke();c.lineWidth=7;c.beginPath();c.moveTo(w/2,h/2);c.lineTo(w/2,h*.18);c.moveTo(w/2,h/2);c.lineTo(w*.7,h*.6);c.stroke()})}),0,6.3,.82,hall);
    [-1,1].forEach(sd=>mesh(new THREE.PlaneGeometry(1.5,2.6),new THREE.MeshBasicMaterial({color:0x9fd2ee}),sd*.85,1.5,2.22,hall));
    [-2.4,2.4].forEach(x=>mesh(new THREE.PlaneGeometry(1.1,1.4),new THREE.MeshBasicMaterial({color:0xbfe6ff}),x,3.2,2.22,hall));
    mesh(new THREE.BoxGeometry(3,.25,1.2),mat(0xcfcab8,40),0,.12,3,hall);[-1.5,1.5].forEach(x=>mesh(new THREE.CylinderGeometry(.14,.16,3.6,10),mat(0xffffff,70),x,1.8,2.9,hall));
    mesh(new THREE.BoxGeometry(3.6,.3,1.4),mat(0xcfcab8,40),0,3.7,2.9,hall);
    mesh(new THREE.CylinderGeometry(.05,.05,4.6,6),mat(0xdddddd,90),3.9,2.3,1.5,hall);
    mesh(new THREE.PlaneGeometry(1.3,.86),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,map:canvasTex(128,86,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.fillStyle='#d8344f';c.beginPath();c.arc(w/2,h/2,h*.3,0,7);c.fill()})}),4.55,4.3,1.5,hall);
    glbSwap(hall,'city_hall',{s:.6,origin:true});
    const wall=nameSign('市役所',0x8d8d99,3.4,.9);wall.position.set(0,4.5,2.28);hall.add(wall);
    const path=mesh(new THREE.PlaneGeometry(2.2,5),new THREE.MeshLambertMaterial({color:0xd9d2c0}),0,.04,hz+5.5,g);path.rotation.x=-Math.PI/2;
  }
  const sc2=gr===2?.8:1;                                      // 花のアーチ
  [-1.15,1.15].forEach(x=>mesh(new THREE.CylinderGeometry(.11,.11,3.3*sc2,8),mat(0xffffff,80),x*sc2,1.65*sc2,archZ,g));
  mesh(new THREE.TorusGeometry(1.15*sc2,.09,8,24,Math.PI),mat(0xffffff,80),0,3.3*sc2,archZ,g);
  const fl=[0xff6b9d,0xffffff,0xffd23f,0xff9ec4];
  for(let i=0;i<16;i++){const a=i/15*Math.PI;mesh(new THREE.SphereGeometry(.17,6,6),mat(fl[i%4],50),Math.cos(a)*1.15*sc2,(3.3+Math.sin(a)*1.15)*sc2,archZ,g)}
  [-1.15,1.15].forEach((x,j)=>{for(let i=0;i<5;i++)mesh(new THREE.SphereGeometry(.17,6,6),mat(fl[(i+j)%4],50),x*sc2,(.5+i*.62)*sc2,archZ+.05,g)});
  if(sign){const sg=nameSign(WED_NAME[gr],gr===0?0xe6a800:gr===1?0x4aa3ff:0x8d8d99,gr===0?3.4:3,.9);sg.position.set(-4.6,1.3,3.2);sg.rotation.y=.25;g.add(sg);[-.9,.9].forEach(x=>mesh(new THREE.CylinderGeometry(.06,.06,1.5,6),mat(0x8a5a35,30),-4.6+x*Math.cos(.25),.5,3.2-x*Math.sin(.25),g))}
}
function weddingCouple(p,sp,gr){                              // 新郎新婦（ドレスとスーツ／地味婚はふだんの服）
  const sf=sp.gender==='f';let pDress=p.gender==='f'||(!sf&&p.gender==='n');let sDress=!pDress&&(sf||sp.gender==='n');if(!pDress&&!sDress)sDress=true;
  const old=ageOfKey(p.pos)>=75;
  const mk=(look,dress,suit)=>{
    const o={...lookOf(look),old,joy:false,scale:1.5};
    if(gr<2){if(dress)o.color=0xffffff;else if(suit)o.color=0x1b1b2a}
    const d=makeDoll(o);
    if(gr<2&&dress){mesh(new THREE.ConeGeometry(.2,.34,12,1,true),new THREE.MeshPhongMaterial({color:0xffffff,transparent:true,opacity:.7,side:THREE.DoubleSide}),-.06,.5,0,d);[[.12,.2,.17],[.15,.24,.2],[.1,.24,.14]].forEach(([x,y,z],i)=>mesh(new THREE.SphereGeometry(.04,6,6),mat([0xff6fa5,0xffd23f,0xffffff][i],60),x,y,z,d))}
    else if(gr<2)mesh(new THREE.BoxGeometry(.04,.05,.12),mat(0xe8454c,60),.13,.3,0,d);
    else[[.12,.18,.17],[.14,.2,.19]].forEach(([x,y,z],i)=>mesh(new THREE.SphereGeometry(.035,6,6),mat([0xff6fa5,0xffd23f][i],60),x,y,z,d));
    return d;
  };
  return{dp:mk(p,pDress,!pDress),ds:mk(sp,sDress,!sDress)};
}
function weddingGuests(p,gr,archZ,g){                         // ゲスト（ほかのプレイヤーのアバター＋おなじみの人たち）
  const n=gr===0?12:gr===1?6:2,others=G.players.filter(q=>q.id!==p.id),out=[];
  const rl=()=>{const gd=pickOf(['m','f','m','f','n']);return{color:CLOTH_COLS[rnd(CLOTH_COLS.length)],gender:gd,skin:pickOf(NAT_SKIN),hair:pickOf(NAT_HAIR),style:pickOf(STYLE_BY[gd])}};
  for(let i=0;i<n;i++){
    const q=others[i],o=q?{...lookOf(q),old:ageOfKey(q.pos)>=75}:rl(),d=makeDoll({...o,pose:'up',joy:true,scale:1.1});
    let x,z;if(gr===2){x=(i?1:-1)*2.0;z=archZ+1.9}else{const row=Math.floor(i/2);x=(i%2?1:-1)*(2.3+(row%2)*.55);z=6-row*1.45}
    d.position.set(x,0,z);d.rotation.y=x<0?0:Math.PI;g.add(d);out.push({d,i});
  }
  return out;
}
function weddingExtras(g,gr){                                 // 豪華：ケーキ・リムジン／ふつう：なし
  if(gr!==0)return;
  const ck=new THREE.Group();ck.position.set(4.6,0,2.2);g.add(ck);mesh(new THREE.CylinderGeometry(.7,.7,1.1,16),mat(0xffd9e8,60),0,.55,0,ck);[[.5,.5,1.1],[.3,.38,1.6]].forEach(([r,r2,y])=>mesh(new THREE.CylinderGeometry(r,r+.12,.5,16),mat(y>1.3?0xffffff:0xffeef5,60),0,y+.15,0,ck));mesh(new THREE.SphereGeometry(.13,8,6),mat(0xe8454c,90),0,2.05,0,ck);
  const lm=buildWeddingCar();lm.position.set(-7.6,0,5.6);lm.rotation.y=.5;lm.scale.setScalar(1.5);g.add(lm);
}
function weddingPhoto(p,sp,gr){                               // 結婚式の記念写真：式のスタイルで、会場も人数もちがう
  const archZ=ARCHZ(gr);
  return photoShot(g=>{
    const gd=mesh(new THREE.CircleGeometry(45,40),new THREE.MeshLambertMaterial({color:0xaed89a}),0,-.01,-2,g);gd.rotation.x=-Math.PI/2;
    buildVenue(g,gr,false);weddingExtras(g,gr);
    const gs=weddingGuests(p,gr,archZ,g);gs.forEach(o=>{o.d.position.y=.05});
    const {dp,ds}=weddingCouple(p,sp,gr);const cz=gr===2?archZ+3.2:1.4;
    dp.position.set(-.42,0,cz);ds.position.set(.42,0,cz);dp.rotation.y=ds.rotation.y=-Math.PI/2+.0;dp.rotation.y+=.35;ds.rotation.y-=.35;g.add(dp);g.add(ds);
    [-1,1].forEach(sd=>{const a=mesh(new THREE.CylinderGeometry(.028,.03,.2,8),mat(0xffffff,90),sd*.42,1.1,cz+.18,g);a.rotation.x=.0});
    if(gr<2){for(let i=0;i<(gr===0?12:6);i++){const sd=i%2?1:-1,b=mesh(new THREE.SphereGeometry(.38,10,8),mat([0xff6b9d,0xffd23f,0x4aa3ff,0x4cd68a,0xb98cff,0xffffff][i%6],100),sd*(5+((i*37)%30)/10),2.5+((i*53)%40)/10,-1+((i*71)%60)/10,g);b.scale.y=1.2}}
    else{const tb=new THREE.Group();tb.position.set(1.6,0,archZ+1.6);g.add(tb);mesh(new THREE.BoxGeometry(2,.8,.9),mat(0xb98550,40),0,.4,0,tb);mesh(new THREE.BoxGeometry(.8,.02,.55),mat(0xffffff,20),0,.81,0,tb);mesh(new THREE.BoxGeometry(.5,.005,.12),mat(0xd8344f,20),.05,.825,.12,tb);mesh(new THREE.CylinderGeometry(.06,.06,.22,10),mat(0xd8344f,60),.3,.93,0,tb)}
    for(let i=0;i<5;i++)heartAt(g,(i-2)*.5,2.7+(i%2)*.4,cz+.3,.12+(i%3)*.03,0xff5a8a,Math.PI/2);
    bitsAt(g,60,0,.5,cz,5,5,5);
    g.rotation.y=.0;
    return gr===2?{bg:0xcfe9ff,pos:[1.4,1.55,cz+5.0],look:[0,1.7,-.6],fov:46}:{bg:0xcfe9ff,pos:[1.6,1.8,cz+6.2],look:[0,2.2,-1.2],fov:48};
  });
}

/* ---------- 結婚式の動画：豪華婚／ふつうの式／地味婚。地上の式場・役所で流れる（結婚した本人だけスキップできる） ---------- */
const Wed={active:false,dead:false,stop:null,owner:-1};
V.weddingSkip=()=>{if(!Wed.active||Wed.dead)return;Wed.dead=true;if(Wed.stop)Wed.stop()};
V.weddingScene=async(p,sp,grade)=>{
  if(AUTO||Wed.active||!p||!sp)return;
  const site=WEDSITE[grade];if(!site)return;
  Wed.active=true;Wed.dead=false;Wed.owner=p.id;
  const mine=!!(NET.on&&p.id===NET.myPid),sk=$('#skipBtn'),was2D=Cam.is2D,az0=Cam.userAz,rotY=site.rot;
  if(typeof V.peekEnd==='function')V.peekEnd();
  if(was2D)Cam.set2D(false);
  sk.classList.toggle('hidden',!mine);
  sk.onclick=()=>{V.weddingSkip();if(NET.on&&!NET.isHost)NET.send({t:'weddingSkip'})};
  document.body.classList.add('cine');
  const g=new THREE.Group();site.g.add(g);site.g.updateMatrixWorld(true);
  const W=(x,y,z)=>site.g.localToWorld(new V3(x,y,z));
  const E=x=>x<=0?0:x>=1?1:x*x*(3-2*x),L=(a,b,k)=>a+(b-a)*k,clamp01=x=>Math.max(0,Math.min(1,x));
  try{
    const archZ=ARCHZ(grade);
    weddingExtras(g,grade);
    let table=null,stamp=null;
    if(grade===2){
      table=new THREE.Group();table.position.set(0,0,archZ+1.7);g.add(table);
      mesh(new THREE.BoxGeometry(2,.8,.9),mat(0xb98550,40),0,.4,0,table);mesh(new THREE.BoxGeometry(.8,.02,.55),mat(0xffffff,20),0,.81,0,table);mesh(new THREE.BoxGeometry(.5,.005,.12),mat(0xd8344f,20),.05,.825,.12,table);
      stamp=mesh(new THREE.CylinderGeometry(.06,.06,.22,10),mat(0xd8344f,60),.3,1.4,0,table);
      const lb=labelSprite('婚姻届',0xe6a800,1.2,.36,3.3);lb.position.set(0,3.3,archZ+1.7);g.add(lb);
    }
    const guests=weddingGuests(p,grade,archZ,g),{dp,ds}=weddingCouple(p,sp,grade);g.add(dp);g.add(ds);
    const petals=[];if(grade<2)for(let i=0;i<40;i++){const m=mesh(new THREE.SphereGeometry(.09,5,4),mat(i%3?0xff9ec4:0xffffff,30),0,-9,0,g);m.scale.set(1,.3,1);petals.push({m,ph:i*.37,x:(Math.random()-.5)*9,z:(Math.random()-.5)*10+1})}
    const balloons=[];if(grade<2)for(let i=0;i<(grade===0?12:6);i++){const sd=i%2?1:-1,m=mesh(new THREE.SphereGeometry(.38,10,8),mat([0xff6b9d,0xffd23f,0x4aa3ff,0x4cd68a,0xb98cff,0xffffff][i%6],100),sd*(5.5+Math.random()*2),1.2,-1+Math.random()*7,g);m.scale.y=1.2;balloons.push({m,y0:1.2+Math.random()*.6,sp:2.2+Math.random()*1.4})}
    const doves=[];if(grade===0)for(let i=0;i<6;i++){const d=new THREE.Group();mesh(new THREE.SphereGeometry(.16,8,6),mat(0xffffff,40),0,0,0,d).scale.set(1.5,.8,.9);const w1=mesh(new THREE.BoxGeometry(.22,.02,.3),mat(0xffffff,40),0,.04,.2,d),w2=mesh(new THREE.BoxGeometry(.22,.02,.3),mat(0xffffff,40),0,.04,-.2,d);d.visible=false;d.position.set(0,2.5,archZ);g.add(d);doves.push({d,w1,w2,a:i/6*6.283})}
    const fire=[];if(grade===0)for(let b=0;b<5;b++){const cs=[0xff6b9d,0xffd23f,0x4aa3ff,0x4cd68a,0xb98cff][b],c0=new V3((b-2)*5.5,16+(b%2)*3,-16),ps=[];for(let i=0;i<26;i++){const a=i/26*6.283,e=(i%2?1:.6),m=mesh(new THREE.SphereGeometry(.14,5,4),new THREE.MeshBasicMaterial({color:cs,transparent:true,opacity:0,fog:false}),c0.x,c0.y,c0.z,g);ps.push({m,vx:Math.cos(a)*4.5*e,vy:Math.sin(a)*4.5*e})}fire.push({c0,ps,at:b*.35})}
    const sparkles=[];if(grade===0)for(let i=0;i<30;i++){const m=mesh(new THREE.SphereGeometry(.07,5,5),new THREE.MeshBasicMaterial({color:0xfff2a0,fog:false}),(Math.random()-.5)*9,.5+Math.random()*4.5,(Math.random()-.5)*10,g);sparkles.push({m,ph:Math.random()*6})}
    // 進行
    const CS=grade===0?[1.6,1.6,1.6,2.2]:grade===1?[1.3,1.2,1.2,1.3]:[1.5,1.2,1.2,1.1];
    const T=grade===0?[2.6,5,CS[0]+CS[1]+CS[2]+CS[3],3.4]:grade===1?[1.8,3.6,CS[0]+CS[1]+CS[2]+CS[3],1.8]:[1,2.4,CS[0]+CS[1]+CS[2]+CS[3],1.4],tA=T[0],tB=tA+T[1],tC=tB+T[2],tD=tC+T[3],dur=tD*1000,k2=tB+CS[0],k3=k2+CS[1],k4=k3+CS[2];
    V.banner(grade===0?'👑 豪華な結婚式！':grade===1?'💐 ふつうの結婚式':'🏠 地味婚：役所でふたりだけの結婚式');Sound.fanfare();
    const f={walk:false,kiss:false,end:false,stamp:false};
    const focus={position:W(0,3,-3)};Cam.followObj=focus;Cam.followDist=24;Cam.followEl=.3;Cam.userAz=-.5+rotY;
    const z0=grade===2?archZ+5.5:8.5,z1=grade===2?archZ+3.1:.6;
    const run=anim(dur,k=>{
      if(Wed.dead)return;const t=k*tD;
      guests.forEach(o=>{o.d.position.y=Math.abs(Math.sin(t*3.2+o.i))*(t>tB?.22:.1)});
      petals.forEach(o=>{if(t<tA){o.m.position.y=-9;return}const y=7-((t-tA)*1.1+o.ph)%7;o.m.position.set(o.x+Math.sin(t*1.3+o.ph)*.5,y,o.z)});
      const wk=E(clamp01((t-tA)/T[1])),zc=L(z0,z1,wk),bob=(t>tA&&t<tB)?Math.abs(Math.sin(t*7))*.07:0;
      const turn=E(clamp01((t-tB)/.6)),rot=L(Math.PI/2,-Math.PI/2,turn),kiss=E(clamp01((t-k4)/.7));
      const gap=L(.45,.28,kiss);
      dp.position.set(-gap,bob,zc);ds.position.set(gap,bob,zc);
      dp.rotation.y=rot+.7*kiss*(rot<0?1:0);ds.rotation.y=rot-.7*kiss*(rot<0?1:0);dp.rotation.z=.1*kiss;ds.rotation.z=-.1*kiss;
      if(t>tA&&!f.walk){f.walk=true;Sound.good()}
      if(grade===2&&t>tB+.9&&!f.stamp){f.stamp=true;Sound.stamp();V.confetti(W(0,2.5,archZ+1.7))}
      if(grade===2&&stamp)stamp.position.y=1.4-.5*Math.max(0,Math.sin(clamp01((t-tB-.6)/.5)*Math.PI));
      if(t>k4+.5&&!f.kiss){f.kiss=true;Sound.fanfare();V.confetti(W(0,2.4,.6));V.confetti(W(1.5,3.2,.2));
        for(let i=0;i<7;i++)heartAt(g,(Math.random()-.5)*1.6,2.2+Math.random()*.6,zc+.2,.12+Math.random()*.08,0xff5a8a,Math.PI/2)}
      g.children.forEach(o=>{if(o.userData&&o.userData.heart)o.position.y+=.012});
      if(t>tC&&!f.end){f.end=true;Sound.good();V.confetti(W(-2,3,2));V.confetti(W(2,3,2))}
      if(t>tC-.4)balloons.forEach(o=>{o.m.position.y=o.y0+(t-tC+.4)*o.sp*1.6});
      doves.forEach((o,i)=>{if(t<tC)return;const u=t-tC;o.d.visible=true;const a=o.a+u*.4;o.d.position.set(Math.cos(a)*u*2.2,2.5+u*(2+i*.3),archZ-u*1.2+Math.sin(a)*u);o.d.rotation.y=-a;const fl=Math.sin(u*14+i)*.7;o.w1.rotation.x=fl;o.w2.rotation.x=-fl});
      fire.forEach(o=>{const u=t-(tC-.3)-o.at;o.ps.forEach(q=>{if(u<0){q.m.material.opacity=0;return}q.m.position.set(o.c0.x+q.vx*u,o.c0.y+q.vy*u-1.6*u*u,o.c0.z);q.m.material.opacity=Math.max(0,1-u/1.6)})});
      sparkles.forEach(o=>{const u=.5+.5*Math.sin(t*5+o.ph);o.m.scale.setScalar(.4+u*1.1)});
      // カメラ（会場のローカル座標で組み立てて、ワールドにうつす）
      let fx=0,fy=3,fz=-3,dist,el,az;
      if(t<tA){const u=E(t/tA);dist=L(27,21,u);el=L(.36,.26,u);az=L(-.7,-.2,u);fy=2.8;fz=-2}
      else if(t<tB){const u=E((t-tA)/T[1]);fy=1.5;fz=zc;dist=L(10.5,8.5,u);el=.2;az=L(.7,.25,u)}
      else if(t<tC){
        const hy=.82;
        if(t<k2){const u=E((t-tB)/CS[0]);fy=L(1.4,.95,u);fz=z1;dist=L(8.6,4.0,u);el=L(.2,.07,u);az=L(.25,0,u)}
        else if(t<k3){const u=E((t-k2)/CS[1]);fx=dp.position.x;fy=hy;fz=z1;dist=L(3.0,2.1,u);el=.04;az=L(.4,.14,u)}
        else if(t<k4){const u=E((t-k3)/CS[2]);fx=ds.position.x;fy=hy;fz=z1;dist=L(3.0,2.1,u);el=.04;az=L(-.4,-.14,u)}
        else{const u=E((t-k4)/CS[3]);fy=hy;fz=z1;dist=L(3.4,2.3,u);el=.05;az=L(.12,-.1,u)}
      }
      else{const u=E((t-tC)/T[3]);fy=L(1.0,5,u);fz=L(z1,-2,u);dist=L(2.4,22,u);el=L(.05,.34,u);az=L(-.1,-.35,u)}
      focus.position.copy(W(fx,fy,fz));Cam.followDist=dist;Cam.followEl=el;Cam.userAz=az+rotY;
    });
    await Promise.race([run,new Promise(r=>{Wed.stop=r})]);
  }catch(e){console.warn('wedding scene',e)}
  finally{
    site.g.remove(g);Cam.followObj=null;Cam.followDist=null;Cam.followEl=null;Cam.userAz=az0;
    if(was2D)Cam.set2D(true);
    document.body.classList.remove('cine');sk.classList.add('hidden');sk.onclick=null;Wed.active=false;Wed.stop=null;Wed.owner=-1;
  }
};
