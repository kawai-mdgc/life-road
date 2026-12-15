// ===== Blender製GLBモデルの読み込み =====
// 読み込んだモデルは、素材の色を頂点カラーに焼きこんで1つの形にまとめる（建物1つ＝描画1回で軽い）。
// 読み込み中や失敗時は、それぞれの場所に作ってある簡易モデルをそのまま表示する。
const GLBC={};
function glbBake(root,tint,pick){
  root.updateMatrixWorld(true);
  const B={m:{pos:[],nor:[],col:[],idx:[]},g:{pos:[],nor:[],col:[],idx:[]}};
  root.traverse(o=>{
    if(!o.isMesh||(pick&&!pick(o)))return;
    const mt=o.material,geo=o.geometry,L=B[(mt.transparent||mt.opacity<1)?'g':'m'],p=geo.attributes.position,n=geo.attributes.normal;
    if(!p||!n)return;
    const base=L.pos.length/3,nm=new THREE.Matrix3().getNormalMatrix(o.matrixWorld),v=new V3(),nv=new V3();
    const c=mt.color?mt.color.clone():new THREE.Color(1,1,1);
    if(mt.emissive&&mt.emissiveIntensity>0&&(mt.emissive.r+mt.emissive.g+mt.emissive.b)>.02){c.r=Math.min(1,c.r+mt.emissive.r*Math.min(1,mt.emissiveIntensity)*.5);c.g=Math.min(1,c.g+mt.emissive.g*Math.min(1,mt.emissiveIntensity)*.5);c.b=Math.min(1,c.b+mt.emissive.b*Math.min(1,mt.emissiveIntensity)*.5)}
    if(tint)tint(c);
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);nv.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();
      L.pos.push(v.x,v.y,v.z);L.nor.push(nv.x,nv.y,nv.z);L.col.push(c.r,c.g,c.b);
    }
    if(geo.index){const ix=geo.index.array;for(let i=0;i<ix.length;i++)L.idx.push(base+ix[i])}else for(let i=0;i<p.count;i++)L.idx.push(base+i);
  });
  const g=new THREE.Group(),bb=new THREE.Box3();
  for(const k in B){
    const L=B[k];if(!L.pos.length)continue;
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(L.pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(L.nor,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(L.col,3));
    geo.setIndex(L.idx);geo.userData.lin=1;geo.computeBoundingBox();bb.union(geo.boundingBox);
    let m=toyMat('m');
    if(k==='g'){m=G_('glbglass',()=>{const q=new THREE.MeshPhongMaterial({vertexColors:true,transparent:true,opacity:.8,depthWrite:false,shininess:60,specular:0x888888});q.userData.lin=1;return q})}
    g.add(new THREE.Mesh(geo,m));
  }
  return{g,bb};
}
const SPIN=[];                                            // まわる乗り物（観覧車）
function glbBakeFerris(root,tint){                        // 観覧車：本体・輪・ゴンドラに分けて、輪をまわしてゴンドラは水平をたもつ
  root.updateMatrixWorld(true);
  const node=n=>{let r=null;root.traverse(o=>{if(o.name===n)r=o});return r},wp=o=>o.getWorldPosition(new V3());
  const grp=new THREE.Group(),bb=new THREE.Box3();
  const part=(name,parent,pivot)=>{const t=glbBake(root,tint,o=>{for(let q=o;q;q=q.parent)if(q.name&&(q.name==='ferris_wheel'||q.name==='ferris_wheel_Wheel'||/^ferris_wheel_Gondola_\d$/.test(q.name)))return q.name===name;return false});t.g.children.forEach(m=>{m.geometry.translate(-pivot.x,-pivot.y,-pivot.z);m.geometry.computeBoundingBox()});bb.union(t.bb);t.g.children.slice().forEach(m=>parent.add(m))};
  const O=new V3();part('ferris_wheel',grp,O);
  const wn=node('ferris_wheel_Wheel'),wpos=wp(wn),wg=new THREE.Group();wg.position.copy(wpos);wg.userData.spinWheel=1;grp.add(wg);part('ferris_wheel_Wheel',wg,wpos);
  for(let i=0;i<10;i++){const gn=node('ferris_wheel_Gondola_'+i);if(!gn)continue;const gp=wp(gn),gg=new THREE.Group();gg.position.copy(gp.clone().sub(wpos));gg.userData.gond=1;wg.add(gg);part('ferris_wheel_Gondola_'+i,gg,gp)}
  return{g:grp,bb};
}
function glbBakeSpin(root,tint){                           // メリーゴーランド：土台はそのまま、回る部分（merry_spin）だけ別にして回す
  root.updateMatrixWorld(true);
  const inSpin=o=>{for(let q=o;q;q=q.parent)if(q.name==='merry_spin')return true;return false};
  const a=glbBake(root,tint,o=>!inSpin(o)),b=glbBake(root,tint,o=>inSpin(o));
  const grp=new THREE.Group(),sp=new THREE.Group();sp.userData.spinY=1;
  a.g.children.slice().forEach(m=>grp.add(m));b.g.children.slice().forEach(m=>sp.add(m));grp.add(sp);
  return{g:grp,bb:a.bb.clone().union(b.bb)};
}
/* 噴水：まん中からふき上がった水が、弧をえがいて池に落ちる。池には波紋がひろがる */
const FOUNTAINS=[];
function fountainFx(g,w){
  g.updateMatrixWorld(true);
  const bb=new THREE.Box3().setFromObject(w),lo=g.worldToLocal(bb.min.clone()),hi=g.worldToLocal(bb.max.clone());
  const R=(hi.x-lo.x)/2,H=hi.y-lo.y,cx=(hi.x+lo.x)/2,cz=(hi.z+lo.z)/2,y0=lo.y;
  const fx=new THREE.Group();fx.position.set(cx,y0,cz);fx.userData.fx=1;g.add(fx);
  const gm=new THREE.SphereGeometry(1,8,6),wm=new THREE.MeshBasicMaterial({color:0xcdeeff,transparent:true,opacity:.85,depthWrite:false});
  const drops=[],N=48,topY=H*.86,waterY=H*.24;
  for(let i=0;i<N;i++){const m=new THREE.Mesh(gm,wm);m.scale.setScalar(R*.045);m.userData.noLift=1;fx.add(m);drops.push({m,a:i/N*Math.PI*2,ph:(i*.618)%1,reach:R*(.5+.12*(i%4)),up:topY})}
  const rm=new THREE.RingGeometry(.86,1,28),rings=[];
  for(let i=0;i<3;i++){const mt=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false}),m=new THREE.Mesh(rm,mt);m.rotation.x=-Math.PI/2;m.position.y=waterY+.03;fx.add(m);rings.push({m,mt,ph:i/3})}
  FOUNTAINS.push({fx,drops,rings,R,H,waterY,t:Math.random()*10});
}
function fountainTick(dt){JET_U.uT.value+=dt;FOUNTAINS.forEach(f=>{f.t+=dt;
  f.drops.forEach(d=>{const k=(f.t*.75+d.ph)%1;                     // 0→1：うえへ→おちる
    const r=d.reach*k,y=d.up+f.H*.55*k*(1-k)-(d.up-f.waterY)*k*k;
    d.m.position.set(Math.cos(d.a)*r,k>.98?-9:Math.max(f.waterY,y),Math.sin(d.a)*r);d.m.scale.setScalar(f.R*(.034-.012*k))});
  f.rings.forEach(q=>{const k=(f.t*.35+q.ph)%1;q.m.scale.setScalar(f.R*(.15+.6*k));q.mt.opacity=.5*(1-k)})})}
const JET_U={uT:{value:0}};
function glbBakeFountain(root,tint){                      // 噴水：水の線（M_water_light）だけ別にして、流れるしま模様をつける
  root.updateMatrixWorld(true);
  const isJet=o=>o.material&&o.material.name==='M_water_light';
  const a=glbBake(root,tint,o=>!isJet(o)),b=glbBake(root,tint,isJet);
  const mt=new THREE.MeshPhongMaterial({vertexColors:true,shininess:60,specular:0x99aabb,transparent:true,opacity:.92});mt.userData.lin=1;
  mt.onBeforeCompile=sh=>{sh.uniforms.uT=JET_U.uT;
    sh.vertexShader='varying vec3 vJ;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvJ=position;');
    sh.fragmentShader='uniform float uT;varying vec3 vJ;\n'+sh.fragmentShader.replace('#include <dithering_fragment>',
      'float ph=length(vJ.xz)*2.2+vJ.y*1.1-uT*5.0;float st=sin(ph*3.14159);if(st<-.45)discard;gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.),smoothstep(.2,1.,st)*.6);gl_FragColor.a*=.75+.25*st;\n#include <dithering_fragment>')};
  const grp=new THREE.Group();a.g.children.slice().forEach(m=>grp.add(m));
  b.g.children.forEach(m=>{m.material=mt;m.userData.noLift=1;grp.add(m)});
  return{g:grp,bb:a.bb.clone().union(b.bb)};
}
function glbTick(dt){FOUNTAINS.length&&fountainTick(dt);SPIN.forEach(w=>{if(w.userData.spinY){w.rotation.y+=dt*.55;return}w.rotation.z+=dt*.22;w.children.forEach(c=>{if(c.userData.gond)c.rotation.z=-w.rotation.z})})}
function glbLoad(name,tint,tkey,cb){
  const key=name+(tkey||'');
  let e=GLBC[key];
  if(e){if(e.t)cb(e.t);else if(!e.fail)e.q.push(cb);return}
  e=GLBC[key]={t:null,q:[cb],fail:false};
  if(typeof THREE.GLTFLoader==='undefined'){e.fail=true;return}
  new THREE.GLTFLoader().load('assets/'+name+'.glb',gl=>{
    try{e.t=name==='ferris_wheel'?glbBakeFerris(gl.scene,tint):name==='merry_go_round'?glbBakeSpin(gl.scene,tint):name==='fountain'?glbBakeFountain(gl.scene,tint):glbBake(gl.scene,tint)}catch(err){e.fail=true;console.warn('GLB bake failed',name,err);return}
    e.q.forEach(f=>f(e.t));e.q=[];
    clearTimeout(GLBC.__t);GLBC.__t=setTimeout(()=>{if(window.__worldCheck){worldG.updateMatrixWorld(true);window.__worldCheck=checkWorld()}},2500);   // モデルが入れかわったあとで、配置チェックをやりなおす
  },undefined,()=>{e.fail=true});
}
const faceRoad=(x,z)=>{const q=nearestTile(x,z);return q?Math.round(Math.atan2(q.x-x,q.z-z)/(Math.PI/2))*Math.PI/2:0};   // いちばん近い道のほうに正面を向ける（90度ずつ）
// g の中の簡易モデル（o.keep に入れたものは残す）を、GLBモデルに置きかえる。
// o.r=置き場所の半径に合わせて自動で大きさを決める ／ o.s=縮尺を直接 ／ o.sx,o.sy=横・縦の縮尺 ／ o.face=道のほうを向く ／ o.y=高さのずらし
function glbSwap(g,name,o={}){
  const old=g.children.filter(c=>!(o.keep&&o.keep.includes(c)));
  glbLoad(name,o.tint,o.tkey,t=>{
    const b=t.bb,ex=b.max.x-b.min.x,ez=b.max.z-b.min.z;
    const sxz=o.sx??o.s??((o.r||3)*1.05/Math.hypot(ex/2,ez/2)),sy=(o.sy??o.s??sxz)*(o.ky||1);
    old.forEach(c=>g.remove(c));
    const m=t.g.clone(true),w=new THREE.Group();
    m.scale.set(sxz,sy,sxz);m.position.set(o.origin?0:-(b.min.x+b.max.x)/2*sxz,-b.min.y*sy+(o.y||0),o.origin?0:-(b.min.z+b.max.z)/2*sxz);
    w.add(m);if(o.ry)w.rotation.y=o.ry;g.add(w);
    if(o.face)g.rotation.y=faceRoad(g.position.x,g.position.z);
    g.updateMatrixWorld(true);
    const oc=occ.find(q=>q.g===g);if(oc)oc.box=new THREE.Box3().setFromObject(g).expandByScalar(.5);
    w.traverse(q=>{if(q.userData.spinWheel||q.userData.spinY)SPIN.push(q)});
    if(name==='fountain')fountainFx(g,w);
    if(o.done)o.done(w,sxz);
  });
}
const HOUSE_GLB=['standard_house','family_house','log_house','single_story_house','standard_house','family_house'];let houseN=0;
const OFFICE_GLB=['office','office','tower_apartment','studio_apartment','office','tower_apartment'];
const autumnTint=h=>c=>{const hsl={};c.getHSL(hsl);if(hsl.h>.17&&hsl.h<.48&&hsl.s>.15)c.setHSL(h,Math.min(1,hsl.s*1.15),hsl.l)};   // 緑の葉を紅葉の色にする

function glbPreload(){['wedding_luxury','wedding_standard','city_hall','single_story_house','log_house','family_house','beach_house','castle_house'].forEach(n=>glbLoad(n,null,'',()=>{}))}   // 家カードの写真などで、すぐ使えるように先に読んでおく
