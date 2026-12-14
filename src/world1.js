// ===== 3D ワールド（前半）：シーン・道・マス =====
const V3=THREE.Vector3;
let renderer,scene,camP,camO,cam,sun,hemi;
const POS={},HEAD={},TILE={};
let curveMain=null;const branchCurves={};
const worldG=new THREE.Group();
const TILE_COL={yellow:0xffd43b,green:0x4fdc8c,red:0xff6b7f,blue:0x4aa8ff,gold:0xf7b500};          // やわらかいが、ひと目で見分けられる5色
const SKY=[0x9bd8ff,0xaed6f5,0xa9e4ff,0x9fd0ff,0xffd9a8,0xffbfa0];
const GROUND=[0xd6f0b0,0xc8d0e0,0xc2e8b4,0xa9d3a8,0xf4c98e,0xf6e6bd];             // 章ごとの色（芝ににじませる淡い色）
const GROUND_BASE=0x6cb440,SEA_COL=0x3fb4ee,SHALLOW_COL=0x7fd4e4,SAND_COL=0xf2dca6,RIVER_COL=0x66bfe8,RIVER_BANK=0xcfd49a;   // パステルの地形色
const FONT='"Hiragino Maru Gothic ProN","Yu Gothic","Meiryo","Noto Sans JP","Noto Sans CJK JP","Roboto",sans-serif';
const matCache={};
function mat(c,shin=80,extra){      // つやのあるプラスチック風
  const k=c+'_'+shin+(extra?JSON.stringify(extra):'');
  const gl=shin>=100;                                   // ガラスだけ少しつや。ほかは、おもちゃのようなマット
  return matCache[k]||(matCache[k]=new THREE.MeshPhongMaterial(Object.assign({color:c,shininess:gl?shin:Math.min(shin,22),specular:gl?0x777777:0x2e2e2e},extra||{})));
}
const geoCache={};
const G_=(k,f)=>geoCache[k]||(geoCache[k]=f());
// 色は「sRGBで書いた色」を、計算用のリニア色に1回だけ直す（sRGB出力＋トーンマッピングで正しく見せるため）
function lin(m){
  if(Array.isArray(m)){m.forEach(lin);return m}
  if(!m||m.userData.lin)return m;m.userData.lin=1;
  if(m.color)m.color.convertSRGBToLinear();if(m.emissive)m.emissive.convertSRGBToLinear();
  if((m.isMeshBasicMaterial&&m.map)||m.isSpriteMaterial)m.toneMapped=false;      // 看板・お札・文字は色をそのまま出す
  return m;
}
function linGeo(g){const c=g&&g.attributes&&g.attributes.color;if(!c||g.userData.lin)return;g.userData.lin=1;for(let i=0;i<c.count;i++)c.setXYZ(i,Math.pow(c.getX(i),2.2),Math.pow(c.getY(i),2.2),Math.pow(c.getZ(i),2.2))}
function mesh(geo,m,x=0,y=0,z=0,parent){
  lin(m);linGeo(geo);
  const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);if(parent)parent.add(o);return o;
}
function canvasTex(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.anisotropy=4;t.encoding=THREE.sRGBEncoding;return t;
}
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
const hex=c=>'#'+c.toString(16).padStart(6,'0');

/* ---------- tween（setIntervalで駆動：非表示タブでも止まらない） ---------- */
const tweens=[];
function anim(ms,fn){
  return new Promise(res=>{tweens.push({t0:performance.now(),dur:Math.max(1,ms/SPD),fn,res})});
}
function updateTweens(){
  const now=performance.now();
  for(let i=tweens.length-1;i>=0;i--){
    const t=tweens[i],k=Math.min(1,(now-t.t0)/t.dur);
    t.fn(k);if(k>=1){tweens.splice(i,1);t.res()}
  }
}
const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
const easeOut=k=>1-Math.pow(1-k,3);
const easeBack=k=>{const c=1.70158+1;return 1+c*Math.pow(k-1,3)+(c-1)*Math.pow(k-1,2)};

/* ---------- マスの絵柄（Canvas 2D） ---------- */
function drawIcon(ctx,kind,cx,cy,s){
  ctx.save();ctx.translate(cx,cy);ctx.lineWidth=s*.07;ctx.lineJoin='round';
  if(kind==='card'){                       // アイテム＝カード
    ctx.rotate(-.2);ctx.fillStyle='#fff';ctx.strokeStyle='#2a63c8';rr(ctx,-s*.3,-s*.4,s*.6,s*.8,s*.08);ctx.fill();ctx.stroke();
    ctx.fillStyle='#ffc933';star(ctx,0,0,s*.2,s*.09,5);ctx.fill();
  }else if(kind==='roulette'){             // 勝負＝ルーレット
    for(let i=0;i<10;i++){ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,s*.42,i*Math.PI/5,(i+1)*Math.PI/5);ctx.fillStyle=i%2?'#fff':'#ff4d5a';ctx.fill()}
    ctx.strokeStyle='#c98a00';ctx.beginPath();ctx.arc(0,0,s*.42,0,7);ctx.stroke();
    ctx.fillStyle='#ffc933';ctx.beginPath();ctx.arc(0,0,s*.09,0,7);ctx.fill();
  }else if(kind==='heart'){                // 家族＝ハート
    ctx.fillStyle='#ff4f86';ctx.strokeStyle='#fff';ctx.beginPath();
    ctx.moveTo(0,s*.38);ctx.bezierCurveTo(-s*.62,-s*.05,-s*.3,-s*.5,0,-s*.2);ctx.bezierCurveTo(s*.3,-s*.5,s*.62,-s*.05,0,s*.38);ctx.fill();ctx.stroke();
  }else if(kind==='tie'){                  // 職業＝ネクタイ
    ctx.fillStyle='#fff';ctx.strokeStyle='#2a63c8';ctx.beginPath();ctx.moveTo(-s*.3,-s*.4);ctx.lineTo(0,-s*.18);ctx.lineTo(s*.3,-s*.4);ctx.lineTo(s*.3,-s*.1);ctx.lineTo(0,s*.12);ctx.lineTo(-s*.3,-s*.1);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#e8454c';ctx.beginPath();ctx.moveTo(-s*.1,-s*.15);ctx.lineTo(s*.1,-s*.15);ctx.lineTo(s*.16,s*.2);ctx.lineTo(0,s*.42);ctx.lineTo(-s*.16,s*.2);ctx.closePath();ctx.fill();ctx.stroke();
  }else if(kind==='coin'){
    ctx.fillStyle='#fff3a0';ctx.strokeStyle='#c98a00';ctx.beginPath();ctx.arc(0,0,s*.38,0,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='#c98a00';ctx.font=`900 ${s*.5}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('L',0,s*.03);
  }else if(kind==='ticket'){
    ctx.rotate(-.15);ctx.fillStyle='#fff3a0';ctx.strokeStyle='#c98a00';rr(ctx,-s*.4,-s*.26,s*.8,s*.52,s*.07);ctx.fill();ctx.stroke();
    ctx.fillStyle='#c98a00';ctx.font=`900 ${s*.3}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('宝',-s*.14,0);ctx.fillText('7',s*.2,0);
  }else if(kind==='clover'){
    ctx.fillStyle='#fff';for(let i=0;i<4;i++){ctx.save();ctx.rotate(i*Math.PI/2);ctx.beginPath();ctx.arc(s*.17,0,s*.17,0,7);ctx.fill();ctx.restore()}
    ctx.fillStyle='#2fb36f';ctx.fillRect(-s*.03,s*.1,s*.06,s*.3);
  }else if(kind==='warn'){
    ctx.fillStyle='#fff';ctx.strokeStyle='#c4202a';ctx.beginPath();ctx.moveTo(0,-s*.42);ctx.lineTo(s*.42,s*.34);ctx.lineTo(-s*.42,s*.34);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#c4202a';ctx.font=`900 ${s*.5}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('!',0,s*.1);
  }else if(kind==='q'){
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,s*.38,0,7);ctx.fill();
    ctx.fillStyle='#2a63c8';ctx.font=`900 ${s*.6}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('?',0,s*.04);
  }else if(kind==='flag'){
    ctx.fillStyle='#fff';ctx.fillRect(-s*.28,-s*.4,s*.07,s*.8);ctx.fillStyle='#e8454c';ctx.beginPath();ctx.moveTo(-s*.21,-s*.4);ctx.lineTo(s*.32,-s*.2);ctx.lineTo(-s*.21,0);ctx.fill();
  }
  ctx.restore();
}
function star(ctx,cx,cy,R,r,n){ctx.beginPath();for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,rad=i%2?r:R;ctx.lineTo(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad)}ctx.closePath()}
function tileTexture(sq){                                // マスの上面（256pxで高精細に）
  const base=TILE_COL[sq.c];
  const tex=canvasTex(256,256,(ctx)=>{
    ctx.scale(2,2);
    const g=ctx.createRadialGradient(52,46,6,64,64,70);g.addColorStop(0,'#ffffff');g.addColorStop(.35,hex(base));g.addColorStop(1,hex(base));
    ctx.fillStyle=hex(base);ctx.fillRect(0,0,128,128);
    ctx.globalAlpha=.5;ctx.fillStyle=g;ctx.fillRect(0,0,128,128);ctx.globalAlpha=1;
    ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=1.6;ctx.setLineDash([4,4]);rr(ctx,11,11,106,106,13);ctx.stroke();ctx.setLineDash([]);
    let icon={yellow:'coin',green:'clover',red:'warn',blue:'q',gold:'flag'}[sq.c];
    if(sq.c==='blue')icon={item:'card',duel:'roulette',family:'heart',job:'tie',event:'q',lottery:'ticket'}[sq.k];
    ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
    ctx.lineWidth=6;ctx.strokeStyle='rgba(30,20,50,.55)';
    ctx.font=`900 28px ${FONT}`;const label=sq.id;ctx.strokeText(label,64,25);ctx.fillText(label,64,25);
    ctx.font=`900 15px ${FONT}`;ctx.lineWidth=4;const age=ageOfKey(sq.id)+'歳';
    const tw=ctx.measureText(age).width+12;ctx.fillStyle='rgba(30,20,50,.5)';rr(ctx,64-tw/2,37,tw,17,8);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(age,64,46);   // 年齢のラベル
    drawIcon(ctx,icon,64,83,42);
    if(sq.c==='gold'){const t=sq.id==='1'?'START':sq.id==='150'?'GOAL':'STOP';ctx.font=`900 15px ${FONT}`;ctx.lineWidth=4;ctx.strokeText(t,64,112);ctx.fillText(t,64,112)}
  });
  tex.anisotropy=8;return tex;
}

/* ---------- 道（曲がりくねった経路）とマスの配置 ---------- */
function ribbon(curve,n,w,color,y){
  const pts=curve.getSpacedPoints(n),pos=[],idx=[];
  pts.forEach((p,i)=>{
    const t=curve.getTangentAt(Math.min(1,i/n)),nx=-t.z*w/2,nz=t.x*w/2;
    pos.push(p.x+nx,y,p.z+nz,p.x-nx,y,p.z-nz);
    if(i<n){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
  });
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  return new THREE.Mesh(g,new THREE.MeshLambertMaterial({color,side:THREE.DoubleSide}));
}
function buildPath(){
  // 新マップ：街区のあいだを縫って進む1本の道（設計図の通り。南西スタート→東→北東(橋)→北→北西の城の丘でゴール）
  const pts=[[-66,46],[-73,38],[-73,25],[-65,14],[-50,13],[-38,16],[-24,14],[-8,16],[8,14],[24,16],[40,14],[53,17],
    [66,17],[75,9],[71,-3],[57,-7],[44,-4],[34,-10],[43,-18],[55,-20],[66,-25],[65,-31],[64,-38],[58,-46],[44,-48],
    [26,-46],[8,-41],[-10,-43],[-26,-38],[-39,-42],[-51,-40],[-61,-33],[-61,-22],[-54,-15],[-46,-21],[-46,-29]].map(p=>new V3(p[0],0,p[1]));
  const curve=new THREE.CatmullRomCurve3(pts,false,'catmullrom',.5);curve.arcLengthDivisions=3000;curveMain=curve;
  for(let n=1;n<=150;n++){const t=(n-1)/149;POS[n]=curve.getPointAt(t);HEAD[n]=curve.getTangentAt(t).setY(0).normalize()}
  // 分岐ルート
  function branch(prefix,count,fromN,toN,side,out){
    const A=POS[fromN].clone(),B=POS[toN].clone(),f=HEAD[fromN].clone(),nrm=new V3(-f.z,0,f.x).multiplyScalar(side);
    const c=new THREE.CatmullRomCurve3([A,
      A.clone().addScaledVector(nrm,out*.5).addScaledVector(f,-1.8),
      A.clone().addScaledVector(nrm,out).addScaledVector(f,-.9),
      B.clone().addScaledVector(nrm,out).addScaledVector(f,.9),               // 折り返しを広げる（マスどうしが重ならないように）
      B.clone().addScaledVector(nrm,out*.5).addScaledVector(f,1.8),B],false,'catmullrom',.5);
    c.arcLengthDivisions=800;branchCurves[prefix]=c;
    for(let j=1;j<=count;j++){const t=j/(count+1);POS[prefix+j]=c.getPointAt(t);HEAD[prefix+j]=c.getTangentAt(t).setY(0).normalize()}
  }
  branch('U',12,20,21,-1,13);branch('W',8,20,21,1,9);
  branch('S',10,80,81,1,10);branch('R',10,80,81,-1,10);
  // 追加コース：本線から外へふくらんで、少し先で合流する
  function detour(prefix,count,fromN,toN,side,out,col,ov=.25){
    const A=POS[fromN].clone(),B=POS[toN].clone(),f=B.clone().sub(A).setY(0).normalize(),nrm=new V3(-f.z,0,f.x).multiplyScalar(side),M=A.clone().add(B).multiplyScalar(.5);
    const c=new THREE.CatmullRomCurve3([A,A.clone().addScaledVector(nrm,out*.6).addScaledVector(f,-out*.25),M.clone().addScaledVector(nrm,out),B.clone().addScaledVector(nrm,out*.6).addScaledVector(f,out*ov),B],false,'catmullrom',.5);
    c.arcLengthDivisions=800;branchCurves[prefix]=c;
    for(let j=1;j<=count;j++){const t=j/(count+1);POS[prefix+j]=c.getPointAt(t);HEAD[prefix+j]=c.getTangentAt(t).setY(0).normalize()}
  }
  DETOURS.forEach(d=>detour(...d));
}
const DETOURS=[['D',8,86,90,1,6,0xf2c14e,.25],['C',8,86,90,-1,8,0x7fb2f0,-.4],['G',8,120,124,-1,8,0xb06ad9]];   // 置ける場所を総当たりで調べて決めた位置
function discGeo(R,H,b){                                   // ふちが丸い厚みのあるマス
  const p=[new THREE.Vector2(0,0),new THREE.Vector2(R-b,0)];
  for(let i=1;i<=5;i++){const a=i/5*Math.PI/2;p.push(new THREE.Vector2(R-b+Math.sin(a)*b,b-Math.cos(a)*b))}
  for(let i=1;i<=5;i++){const a=i/5*Math.PI/2;p.push(new THREE.Vector2(R-b+Math.cos(a)*b,H-b+Math.sin(a)*b))}
  p.push(new THREE.Vector2(0,H));return new THREE.LatheGeometry(p,40);
}
function buildTiles(){                                   // マスの上面（番号・アイコン）と旗。マスの「かたまり」本体は buildCourseCells() が、道の中心線にそって作る
  SQDATA.forEach(sq=>{
    const p=POS[sq.id],h=HEAD[sq.id],g=new THREE.Group();g.position.copy(p);
    const gold=sq.c==='gold',W=gold?3.0:2.58;
    const plate=new THREE.Mesh(G_('ttop'+W,()=>new THREE.PlaneGeometry(W-.3,W-.3)),new THREE.MeshLambertMaterial({map:tileTexture(sq)}));
    plate.userData.plate=1;g.add(plate);                                 // 向き・傾きは buildCourseCells() で道の向きにあわせる（文字はゆがまない）
    if(gold){
      mesh(G_('pole',()=>new THREE.CylinderGeometry(.05,.05,2.2,8)),mat(0xffffff),W*.38,1.4,-W*.38,g);
      const fl=mesh(G_('flag',()=>new THREE.PlaneGeometry(.9,.55)),new THREE.MeshPhongMaterial({color:0xf5b800,side:THREE.DoubleSide,shininess:60}),W*.38+.45,2.1,-W*.38,g);fl.userData.flag=1;
    }
    worldG.add(g);g.userData.lifted=1;TILE[sq.id]={g,base:null,top:plate,sq};
  });
}
/* マスそのものがコースになる：各マスは中心線のうえの区間（となりのマスと境界を共有）。直線は長方形、カーブは扇形・台形になる。
   上面は鮮やかな色、ふちと側面はアイボリー。ふちは少し面取り。番号プレートは向き・傾きを道にあわせる */
const BRCNT={};
function buildCourseCells(){
  Object.keys(POS).forEach(k=>{if(!/^\d+$/.test(k)){const pre=k.replace(/\d+$/,'');BRCNT[pre]=Math.max(BRCNT[pre]||0,+k.slice(pre.length))}});
  const W=3.3,M=.14,BV=.09,TT=.35,IVO=new THREE.Color(0xfff1d4),SIDE=new THREE.Color(0xf0dcb2),V=new THREE.Vector3();
  const mt=new THREE.MeshLambertMaterial({vertexColors:true});
  SQDATA.forEach(sq=>{
    const id=sq.id,T=TILE[id],main=/^\d+$/.test(id);let curve,t0,t1,hAt;
    if(main){const n=+id;curve=curveMain;t0=Math.max(0,(n-1.5)/149);t1=Math.min(1,(n-.5)/149);hAt=t=>keyH(1+149*t)}
    else{const pre=id.replace(/\d+$/,''),j=+id.slice(pre.length),cnt=BRCNT[pre],[a,b]=BR_ENDS[pre];curve=branchCurves[pre];t0=(j-.5)/(cnt+1);t1=(j+.5)/(cnt+1);hAt=t=>lerpN(keyH(a),keyH(b),t)}
    const len=curve.getLength()*(t1-t0),K=Math.max(2,Math.ceil(len/.7)),p0=POS[id],bridge=RIVER.bridge&&RIVER.bridge.includes(id);
    const S=[];for(let i=0;i<=K;i++){const t=t0+(t1-t0)*i/K,p=curve.getPointAt(t),tg=curve.getTangentAt(t).setY(0).normalize();S.push({x:p.x,z:p.z,tx:tg.x,tz:tg.z,nx:-tg.z,nz:tg.x,y:hAt(t)+SLAB_T+TT})}
    const pos=[],col=[],idx=[],col0=new THREE.Color(TILE_COL[sq.c]);
    const vtx=(x,y,z,c)=>{pos.push(x-p0.x,y-p0.y,z-p0.z);col.push(c.r,c.g,c.b);return pos.length/3-1};
    const quad=(a,b,c,d)=>idx.push(a,b,c,a,c,d);
    const bot=(q,sd)=>{const x=q.x+q.nx*W/2*sd,z=q.z+q.nz*W/2*sd;return bridge?q.y-1.2:Math.min(q.y-1.7,terrainY(x,z)-.5)};
    const oL=[],oR=[],iL=[],iR=[],bL=[],bR=[],tbL=[],tbR=[];
    S.forEach((q,i)=>{
      oL.push(vtx(q.x+q.nx*W/2,q.y-BV,q.z+q.nz*W/2,IVO));oR.push(vtx(q.x-q.nx*W/2,q.y-BV,q.z-q.nz*W/2,IVO));
      const e=(i===0?M:i===K?-M:0);                                   // 両はしのふち：となりのマスとの境目
      iL.push(vtx(q.x+q.nx*(W/2-M)+q.tx*e,q.y,q.z+q.nz*(W/2-M)+q.tz*e,col0));iR.push(vtx(q.x-q.nx*(W/2-M)+q.tx*e,q.y,q.z-q.nz*(W/2-M)+q.tz*e,col0));
      bL.push(vtx(q.x+q.nx*W/2,bot(q,1),q.z+q.nz*W/2,SIDE));bR.push(vtx(q.x-q.nx*W/2,bot(q,-1),q.z-q.nz*W/2,SIDE));
    });
    for(let i=0;i<K;i++){
      quad(iL[i],iL[i+1],iR[i+1],iR[i]);                                // 色のある上面
      quad(oL[i],oL[i+1],iL[i+1],iL[i]);quad(iR[i],iR[i+1],oR[i+1],oR[i]);   // 面取りしたふち（左右）
      quad(oL[i],bL[i],bL[i+1],oL[i+1]);quad(oR[i],oR[i+1],bR[i+1],bR[i]);   // 側面
    }
    quad(oL[0],iL[0],iR[0],oR[0]);quad(iL[K],oL[K],oR[K],iR[K]);          // 両はしのふち
    quad(oL[0],oR[0],bR[0],bL[0]);quad(oR[K],oL[K],bL[K],bR[K]);          // 両はしの側面（となりのマスに隠れる）
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.setIndex(idx);geo.computeVertexNormals();
    const cell=new THREE.Mesh(geo,mt);cell.userData.noLift=1;T.g.add(cell);T.base=cell;
    // 番号プレート：マスの中央で、道の向き・傾きにそろえる（文字の上＝進む向き）
    const ta=curve.getPointAt(Math.max(t0,(t0+t1)/2-.002)),tb=curve.getPointAt(Math.min(t1,(t0+t1)/2+.002)),ya=hAt(Math.max(t0,(t0+t1)/2-.002)),yb=hAt(Math.min(t1,(t0+t1)/2+.002));
    const Y=new THREE.Vector3(tb.x-ta.x,yb-ya,tb.z-ta.z).normalize(),Xr=new THREE.Vector3().crossVectors(Y,new THREE.Vector3(0,1,0)).normalize(),Z=new THREE.Vector3().crossVectors(Xr,Y).normalize();
    const pl=T.top;pl.matrixAutoUpdate=false;pl.matrix.makeBasis(Xr,Y,Z);const mid=curve.getPointAt((t0+t1)/2);
    pl.matrix.setPosition(mid.x-p0.x+Z.x*.012,hAt((t0+t1)/2)+SLAB_T+TT-p0.y+.012,mid.z-p0.z+Z.z*.012);
  });
}
