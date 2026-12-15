// ===== 新しいアバター（Blender製 assets/avatar.glb）=====
// 人形（makeDoll）は、まず今までの簡易な人形を作り、avatar.glb を読み込めたら中身を新しいアバターに入れかえる。
// 部品の組み合わせ（髪型・服・帽子・色・ポーズ）ごとに、頂点カラーの1つの形に焼きこんで使い回す（人が多くても軽い）。
// 読み込みに失敗したときは、今までの人形のまま。
const AV3={src:null,loading:false,fail:false,q:[],cache:{}};
const AV3_S=.34;                                            // 全高 2.2 → 人形の高さ（今までの人形より2割ほど大きく）
// 今までの髪型 → 新アバターの［前髪, うしろ髪, むすぶ］
const AV3_STYLE={short:['swept','short'],spiky:['zigzag','short'],buzz:['open','short'],bob:['straight','bob'],long:['straight','long'],
  pony:['center','short','pony'],bun:['center','short','topbun'],twin:['straight','short','twin'],tuft:['open','short','topbun']};
const AV3_HAT={straw:'hat_straw',beret:'hat_beret',peaked:'hat_cap',helmet:'hat_cap'};
// アバター設定（アバター工房と同じ着せ替え）。f=前髪 b=うしろ髪 t=むすぶ o=服 h=帽子 bk=背中 hd=持ち物 ck=ほっぺ ac=小物の色
const AV3_OPT={f:[['zigzag','ジグザグ'],['swept','ななめ'],['swept_r','ななめ（はんたい）'],['straight','ぱっつん'],['center','まんなか分け'],['open','おでこ出し']],
  b:[['short','ショート'],['bob','ボブ'],['long','ロング'],['flip','外ハネ']],
  t:[['none','なし'],['pony','ポニーテール'],['twin','ツインテール'],['topbun','おだんご'],['twinbuns','ふたつおだんご'],['braids','みつあみ']],
  o:[['sweater','セーター'],['hoodie','パーカー'],['tunic','チュニック'],['explorer','ジャケット'],['knight','よろい']],
  h:[['none','なし'],['beret','ベレー'],['crown','おうかん'],['cap','キャップ'],['straw','むぎわら'],['wizard','まほう']],
  bk:[['none','なし'],['cape','マント'],['backpack','リュック'],['wings','つばさ'],['satchel','かたかけ']],
  hd:[['none','なし'],['sword','けん'],['star_wand','ほしのつえ'],['bouquet','はなたば'],['balloon','ふうせん']]};
function av3FromStyle(style,g){const[f,b,t]=AV3_STYLE[style]||AV3_STYLE.short;return{f,b,t:t||'none',o:g==='f'?'tunic':'sweater',h:'none',bk:'none',hd:'none',ck:1,ac:0x8e6bff}}
function av3Clean(a,g,style){                               // 保存・通信で受けとった見た目を、決まった選択肢だけにそろえる
  const d=av3FromStyle(style,g),o={};
  for(const k in AV3_OPT){const v=a&&a[k];o[k]=AV3_OPT[k].some(x=>x[0]===v)?v:d[k]}
  o.ck=a&&a.ck===0?0:1;o.ac=typeof CLOTH_COLS!=='undefined'&&CLOTH_COLS.includes(a&&a.ac)?a.ac:d.ac;return o;
}
// 腕の向き（Blender 座標：+x 右手・+y 前・+z 上）。肘 e と手 h の行き先
const AV3_POSE={down:{e:[.43,0,.72],h:[.56,.02,.52]},lap:{e:[.40,.06,.72],h:[.38,.24,.58]},hold:{e:[.43,.02,.72],h:[.56,.06,.53]},handle:{e:[.35,.14,.84],h:[.35,.30,.76]},up:{e:[.45,.02,1.2],h:[.5,.04,1.48]}};
function av3Load(){
  if(AV3.src||AV3.loading||AV3.fail)return;
  if(typeof THREE==='undefined'||typeof THREE.GLTFLoader==='undefined'){AV3.fail=true;return}
  AV3.loading=true;
  new THREE.GLTFLoader().load('assets/avatar.glb',gl=>{
    AV3.src=gl.scene;AV3.loading=false;
    for(const k in portCache)delete portCache[k];               // 先に古い人形で撮った顔写真は撮りなおす
    const q=AV3.q;AV3.q=[];q.forEach(f=>f());
    try{refreshAvIcon()}catch(e){}                              // タイトルのアバターのアイコンも、新しい人形で撮りなおす
  },undefined,()=>{AV3.fail=true;AV3.loading=false;AV3.q=[]});
}
function av3Lin(hex){return new THREE.Color(hex).convertSRGBToLinear()}
function av3Shade(c,k){const h={};c.getHSL(h);return c.clone().setHSL(h.h,h.s,Math.max(0,Math.min(1,h.l+k)))}
// 組み合わせを決める
function av3Spec(o){
  const L=o.av3,hair=o.old?0xe9e9ee:(o.hair??0x4a3426),ride=AV3_RIDE[o.ride]?o.ride:null,pose=o.pose==='up'?'up':o.pose==='wave'?'wave':'down';
  if(L){                                                     // アバター設定で選んだ見た目（職業の制服より優先）
    const hat=L.h!=='none'?'hat_'+L.h:null,ht=L.t!=='none'&&!(hat&&/bun/.test(L.t))?L.t:null;
    return{hf:L.f,hb:L.b,ht,hat,hatC:null,outfit:L.o,cloth:o.color??0x3f8cff,acc:L.ac,hair,skin:o.skin||0xffd9b3,pose,ride,
      back:L.bk!=='none'?'back_'+L.bk:null,hand:L.hd!=='none'&&!ride?'hand_'+L.hd:null,cheek:L.ck!==0};
  }
  const look=o.job?LOOK[o.job]||{}:{};
  const st=o.style||(o.gender==='m'?'short':o.gender==='f'?'long':'tuft');
  const [hf,hb,ht0]=AV3_STYLE[st]||AV3_STYLE.short;
  const hp=look.hat?look.hat.split(':'):[];
  const hat=AV3_HAT[hp[0]]||null,hatC=hp[1]?parseInt(hp[1]):(hp[0]==='straw'?null:look.body??null);
  const ht=ht0&&!(hat&&/bun/.test(ht0))?ht0:null;
  const outfit=look.body!==undefined?'explorer':o.gender==='f'?'tunic':'sweater';
  const cloth=look.body??o.color??0x3f8cff;
  return{hf,hb,ht,hat,hatC,outfit,cloth,acc:o.color??cloth,hair,skin:o.skin||0xffd9b3,pose,ride,back:null,hand:null,cheek:true};
}
// 組み合わせを組み立てて、体と（手をふる）右腕に分けて焼きこむ
function av3Bake(s){
  const R=new THREE.Group(),src=AV3.src;
  const take=n=>{const a=src.getObjectByName(n);if(!a)return null;const c=a.clone(true);R.add(c);return c};
  const base=take('base'),hair=take(`hair_${s.hb}_${s.hf}`),tie=s.ht?take('tie_'+s.ht):null,hat=s.hat?take(s.hat):null,cloth=take('outfit_'+s.outfit);
  if(s.back)take(s.back);const item=s.hand?take(s.hand):null;
  R.updateMatrixWorld(true);
  const N=n=>base.getObjectByName(n);
  const armR=N('base_arm_R'),armL=N('base_arm_L'),elbR=N('base_elbow_R'),elbL=N('base_elbow_L');
  if(cloth)for(const[a,e,sd]of[[armR,elbR,'R'],[armL,elbL,'L']]){
    const up=cloth.getObjectByName(cloth.name+'_sleeve_'+sd),fo=cloth.getObjectByName(cloth.name+'_forearm_'+sd);if(up)a.attach(up);if(fo)e.attach(fo)}
  const itemQ=item?item.getWorldQuaternion(new THREE.Quaternion()):null;if(item)elbR.attach(item);   // 持ち物は右手といっしょに動く
  // 色：素材名（skin_… / hair_… / cloth_… など）ごとに差しかえる
  const col={skin:av3Lin(s.skin),hair:av3Lin(s.hair),hairT:av3Lin(s.hair),cloth:av3Lin(s.cloth),accent:av3Lin(s.acc)};
  col.hair2=av3Shade(col.hair,-.08);col.cloth2=av3Shade(col.cloth,-.06);
  if(s.hatC!=null){col.hat=av3Lin(s.hatC);col.hat2=av3Shade(col.hat,-.08)}
  R.traverse(o=>{if(!o.isMesh)return;const role=o.material.name.replace(/_[0-9a-f]{6}$/,'');if(col[role]){o.material=o.material.clone();o.material.color.copy(col[role])}});
  // 腕の向き：pv の「下向き」を Blender 座標の点 b へ向ける
  const DOWN=new V3(0,-1,0);
  const aim=(pv,b)=>{R.updateMatrixWorld(true);
    const t=new V3(b[0],b[2],-b[1]),p=pv.getWorldPosition(new V3());
    const dir=t.sub(p).normalize().applyQuaternion(pv.parent.getWorldQuaternion(new THREE.Quaternion()).invert());
    pv.quaternion.setFromUnitVectors(DOWN,dir)};
  const rd=s.ride&&AV3_RIDE[s.ride];
  const side=(p,k)=>[p[0]*k,p[1],p[2]];
  if(rd&&s.pose==='down'){const P=AV3_POSE[rd.arm];aim(armR,side(P.e,1));aim(elbR,side(P.h,1));aim(armL,side(P.e,-1));aim(elbL,side(P.h,-1))}   // 乗りもの：ハンドルを持つ／ひざの上
  else{
    const P=s.pose==='down'?(item?AV3_POSE.hold:AV3_POSE.down):AV3_POSE.up,D=AV3_POSE.down;
    aim(armR,side(P.e,1));aim(elbR,side(P.h,1));
    const PL=s.pose==='up'?P:D;aim(armL,side(PL.e,-1));aim(elbL,side(PL.h,-1));
  }
  if(item){R.updateMatrixWorld(true);item.quaternion.copy(elbR.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(itemQ))}   // 持ち物の向きはそのまま
  const legs=[N('base_leg_R'),N('base_leg_L')];
  if(rd){if(rd.legs)legs.forEach(l=>l.rotation.x=1.35)}                                                     // 座る：足を前へ曲げる（隠すときは焼かない）
  else for(const[l,k]of[[legs[0],1],[legs[1],-1]]){l.position.x+=k*.04;l.rotation.y=-k*.18}             // 立つ：足を少し開いて、つま先を外へ
  R.updateMatrixWorld(true);
  const under=(o,a)=>{for(let q=o;q;q=q.parent)if(q===a)return true;return false};
  const cheeks=[N('base_cheek_R'),N('base_cheek_L')];
  const inArm=o=>under(o,armR),hide=o=>(rd&&!rd.legs&&legs.some(l=>under(o,l)))||(!s.cheek&&cheeks.some(c=>under(o,c)));
  if(s.pose!=='wave')return{body:glbBake(R,null,o=>!hide(o)),arm:null};
  const sh=armR.getWorldPosition(new V3());
  const arm=glbBake(R,null,inArm);arm.g.children.forEach(m=>m.geometry.translate(-sh.x,-sh.y,-sh.z));
  return{body:glbBake(R,null,o=>!inArm(o)&&!hide(o)),arm,sh};
}
// 人形の中身にする部品（人形の座標：前が +x）
function av3Parts(o){
  const s=av3Spec(o),key=JSON.stringify(s);
  const b=AV3.cache[key]||(AV3.cache[key]=av3Bake(s));
  const out=[],c=new THREE.Group(),dy=s.ride?-AV3_HIP*AV3_S:0;c.rotation.y=-Math.PI/2;c.scale.setScalar(AV3_S);c.position.y=dy;c.add(b.body.g.clone(true));out.push(c);   // 乗るときは、こしの高さを人形の原点（座面）にそろえる
  if(b.arm){                                                    // 手をふる右腕：肩を軸に横へふる（rotation.x）
    const pv=new THREE.Group();pv.position.set(-b.sh.z*AV3_S,b.sh.y*AV3_S+dy,b.sh.x*AV3_S);
    const a=new THREE.Group();a.rotation.y=-Math.PI/2;a.scale.setScalar(AV3_S);a.add(b.arm.g.clone(true));pv.add(a);out.push(pv);out.wave=pv}
  out.forEach(q=>q.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}}));
  return out;
}
function makeDoll(o){
  const d=makeDollOld(o);
  if(AV3.fail)return d;
  const old=d.children.slice();
  const swap=()=>{let n;try{n=av3Parts(o)}catch(e){console.warn('avatar3d',e);return}
    old.forEach(c=>d.remove(c));delete d.userData.wave;
    n.forEach(c=>d.add(c));if(n.wave)d.userData.wave=n.wave};
  if(AV3.src)swap();else{AV3.q.push(swap);av3Load()}
  return d;
}

// ===== 乗りもの（アバター工房と同じ形・同じ乗り方）=====
// 工房の寸法（全高 2.2 のアバターに合わせた単位・前が +z）で作り、ゲームの向き（前が +x）と大きさに直して置く。
// y=座面の高さ　k=工房での体の縮尺　z=体の前後の位置　legs=足を曲げて座る(1)／隠す(0)　arm=腕の形　ds=ゲームでの人形の大きさ　plat=家族が立つ台つき
const AV3_RIDE={stroller:{y:.62,k:.62,z:0,legs:0,arm:'down',ds:.88},bike:{y:.95,k:.8,z:-.32,legs:1,arm:'handle',ds:.98},
  chair:{y:.62,k:1,z:-.05,legs:1,arm:'lap',ds:.95,plat:1},echair:{y:.66,k:1,z:-.05,legs:1,arm:'lap',ds:.95,plat:1},
  scooter:{y:.82,k:1,z:-.3,legs:1,arm:'handle',ds:.95,plat:1},car:{legs:0,arm:'down'}};
const AV3_HIP=.48,AV3_PLAT=.065;
const av3RideScale=t=>{const r=AV3_RIDE[t];return AV3_S*r.ds/r.k};
function av3Seat(t){const r=AV3_RIDE[t],vs=av3RideScale(t);return{y:(r.plat?AV3_PLAT:0)+r.y*vs,x:r.z*vs}}
// 角の丸い箱：箱の頂点を、内側の箱から半径rの球面に押し出して作る
function av3RBox(w,h,d,r){
  r=Math.max(0,Math.min(r,w/2-.002,h/2-.002,d/2-.002));
  if(r<.004)return new THREE.BoxGeometry(w,h,d);
  const s=3,n=2*s+1,g=new THREE.BoxGeometry(1,1,1,n,n,n),P=g.attributes.position,N=g.attributes.normal,H=[w/2,h/2,d/2];
  const mp=(u,hh)=>{const t=(u+.5)*n;return t<=s?-hh+r*t/s:t>=s+1?hh-r+r*(t-s-1)/s:-hh+r+(t-s)*(2*hh-2*r)};
  const p=new V3(),q=new V3(),dv=new V3();
  for(let i=0;i<P.count;i++){
    p.set(mp(P.getX(i),H[0]),mp(P.getY(i),H[1]),mp(P.getZ(i),H[2]));
    q.set(Math.max(-H[0]+r,Math.min(H[0]-r,p.x)),Math.max(-H[1]+r,Math.min(H[1]-r,p.y)),Math.max(-H[2]+r,Math.min(H[2]-r,p.z)));
    dv.subVectors(p,q);if(dv.lengthSq()<1e-12)continue;dv.normalize();
    p.copy(q).addScaledVector(dv,r);P.setXYZ(i,p.x,p.y,p.z);N.setXYZ(i,dv.x,dv.y,dv.z);
  }
  g.computeBoundingSphere();return g;
}
const av3Hex=c=>typeof c==='number'?c:parseInt(c.slice(1),16);
const av3Sh=(c,f)=>{const x=new THREE.Color(av3Hex(c));x.lerp(f<0?new THREE.Color(0,0,0):new THREE.Color(1,1,1),Math.abs(f));return x.getHex()};
function vB(par,w,h,d,c,x,y,z,o={}){
  const r=o.r??Math.min(w,h,d)*.12;
  const k='vb'+[w,h,d,r].map(v=>v.toFixed(3)).join();
  const m=mesh(G_(k,()=>av3RBox(w,h,d,r)),mat(av3Hex(c),20),x,y,z,par);
  if(o.rx)m.rotation.x=o.rx;if(o.ry)m.rotation.y=o.ry;if(o.rz)m.rotation.z=o.rz;m.castShadow=o.cast!==false;m.receiveShadow=true;return m;
}
// 車輪：ゲームは車輪を rotation.z で回すので、回す軸がゲームの z（工房の x）になるように包む
function vWheel(v,x,y,z,r,t){
  const wg=new THREE.Group();wg.position.set(x,y,z);wg.rotation.y=-Math.PI/2;v.add(wg);
  const tm=mesh(G_('vw'+r+'|'+t,()=>new THREE.TorusGeometry(r,t,10,28)),mat(0x2e2e36,20),0,0,0,wg);tm.castShadow=true;
  vB(wg,r*.5,r*.5,t*1.6,'#e6e6e6',0,0,0,{r:r*.12});for(const a of[0,Math.PI/2])vB(wg,t*.8,r*1.9,t*.8,'#cfcfd6',0,0,0,{rz:a,r:.01});
  v.wheels.push(wg);return wg;
}
const AV3_VEH={
  stroller(v,c){
    vB(v,.9,.46,1.1,c,0,.72,0,{r:.12});vB(v,.74,.05,.94,av3Sh(c,-.35),0,.96,0,{r:.02,cast:false});
    vB(v,1,.62,.1,'#ffffff',0,1.22,-.56,{r:.04});vB(v,1,.1,.56,'#ffffff',0,1.52,-.33,{rx:.35,r:.04});
    for(const sd of[-1,1]){vB(v,.07,.9,.07,'#dcdce2',sd*.4,1.18,-.78,{rx:-.45,r:.02});for(const z of[-.42,.42]){vB(v,.06,.42,.06,'#cfcfd6',sd*.4,.36,z,{r:.02});vB(v,.12,.28,.28,'#2e2e36',sd*.46,.14,z,{r:.1})}}
    vB(v,.9,.08,.08,'#4a4a55',0,1.56,-.98,{r:.03})},
  bike(v,c){
    vWheel(v,0,.42,.78,.38,.06);vWheel(v,0,.42,-.78,.38,.06);
    vB(v,.08,.08,1.12,c,0,.78,.06,{rx:.08,r:.03});vB(v,.08,.08,1.0,c,0,.55,.05,{rx:-.45,r:.03});vB(v,.08,.08,.8,c,0,.42,-.4,{r:.03});
    vB(v,.08,.58,.08,c,0,.66,-.32,{rx:-.2,r:.03});vB(v,.07,.56,.07,'#cfcfd6',0,.68,.72,{rx:.28,r:.02});
    vB(v,.07,.26,.07,'#4a4a55',0,1.02,.62,{r:.02});vB(v,.72,.07,.07,'#33333c',0,1.14,.6,{r:.03});vB(v,.28,.09,.38,'#33333c',0,.93,-.38,{r:.04});
    vB(v,.44,.28,.32,'#c98a4b',0,1.0,.9,{r:.05});for(const sd of[-1,1])vB(v,.18,.05,.1,'#44444c',sd*.2,.3,-.05,{r:.02})},
  chair(v,c){
    vB(v,.8,.1,.7,c,0,.56,0,{r:.04});vB(v,.8,.72,.1,c,0,.95,-.36,{r:.04});
    for(const sd of[-1,1]){vB(v,.08,.06,.6,'#44444c',sd*.44,.86,0,{r:.02});vB(v,.07,.5,.07,'#9a9aa6',sd*.44,.6,-.3,{r:.02});vB(v,.08,.08,.24,'#33333c',sd*.38,1.32,-.5,{r:.03});
      vWheel(v,sd*.52,.46,-.08,.44,.05);vB(v,.06,.22,.06,'#9a9aa6',sd*.3,.24,.36,{r:.02});vB(v,.08,.16,.16,'#2e2e36',sd*.3,.08,.38,{r:.06})}
    vB(v,.6,.05,.22,'#44444c',0,.17,.52,{r:.02})},
  echair(v,c){
    vB(v,.62,.3,.56,'#33334a',0,.32,-.04,{r:.06});vB(v,.84,.12,.72,c,0,.6,0,{r:.05});vB(v,.84,.74,.12,c,0,1.0,-.36,{r:.05});
    for(const sd of[-1,1]){vB(v,.1,.08,.6,'#33333c',sd*.46,.9,0,{r:.03});vB(v,.16,.62,.62,'#2e2e36',sd*.46,.31,-.12,{r:.24});vB(v,.06,.26,.26,'#e6e6e6',sd*.55,.31,-.12,{r:.05});vB(v,.12,.24,.24,'#2e2e36',sd*.3,.12,.4,{r:.09})}
    vB(v,.05,.16,.05,'#222222',.46,1.0,.24,{r:.02});vB(v,.11,.11,.11,'#ff4d5a',.46,1.1,.24,{r:.05});vB(v,.6,.05,.22,'#44444c',0,.16,.54,{r:.02})},
  scooter(v,c){
    vB(v,.8,.14,1.5,c,0,.27,0,{r:.06});vB(v,.66,.32,.32,c,0,.46,.62,{r:.1});vB(v,.6,.24,.42,'#33334a',0,.46,-.52,{r:.06});
    vB(v,.1,.36,.1,'#cfcfd6',0,.52,-.28,{r:.03});vB(v,.64,.12,.58,'#f4efe0',0,.76,-.3,{r:.05});vB(v,.64,.5,.1,'#f4efe0',0,1.06,-.58,{r:.04});
    vB(v,.1,.72,.1,'#dcdce2',0,.82,.5,{rx:-.35,r:.03});vB(v,.72,.08,.08,'#33333c',0,1.18,.38,{r:.03});vB(v,.5,.3,.34,'#c98a4b',0,.78,.82,{r:.05});
    for(const sd of[-1,1])for(const z of[-.52,.52])vB(v,.14,.34,.34,'#2e2e36',sd*.42,.17,z,{r:.12})}
};
function av3Veh(t,color){
  const v=new THREE.Group();v.wheels=[];
  const L=new THREE.Group();L.rotation.y=Math.PI/2;L.scale.setScalar(av3RideScale(t));L.wheels=v.wheels;v.add(L);
  if(AV3_RIDE[t].plat){L.position.y=AV3_PLAT;vB(v,1.5,.05,.8,0x8d8d99,0,.04,0,{r:.02,cast:false})}   // 家族が立つ台
  AV3_VEH[t](L,color);return v;
}
