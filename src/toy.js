// ===== ミニチュア部品キット：角が丸いブロック・ひとまとめ（頂点カラー）で、軽くてかわいい造形を作る =====
const RBG={};
function rbGeo(w,h,d,r){                                  // 角丸ブロック（左右・上下・奥行きをそれぞれ6分割し、角を丸く寄せる）
  r=Math.max(.001,Math.min(r,w/2*.98,h/2*.98,d/2*.98));
  const k=[w,h,d,r].map(v=>v.toFixed(3)).join('_');if(RBG[k])return RBG[k];
  const g=new THREE.BoxGeometry(w,h,d,6,6,6),p=g.attributes.position,n=g.attributes.normal;
  const H=[w/2,h/2,d/2],tb=a=>[0,a-r,a-r+r*.55,a];
  const rm=(v,a)=>{const t=Math.round(Math.abs(v)/a*3);return Math.sign(v)*tb(a)[Math.min(3,t)]};
  for(let i=0;i<p.count;i++){
    const q=[rm(p.getX(i),H[0]),rm(p.getY(i),H[1]),rm(p.getZ(i),H[2])];
    const inn=q.map((v,j)=>Math.max(-(H[j]-r),Math.min(H[j]-r,v))),off=q.map((v,j)=>v-inn[j]),L=Math.hypot(off[0],off[1],off[2]);
    if(L>1e-6){const s=r/L;p.setXYZ(i,inn[0]+off[0]*s,inn[1]+off[1]*s,inn[2]+off[2]*s);n.setXYZ(i,off[0]/L,off[1]/L,off[2]/L)}
    else p.setXYZ(i,q[0],q[1],q[2]);
  }
  return RBG[k]=g;
}
const TOYM={};
function toyMat(kind){                                     // おもちゃのようなマット質感（つやは最小限）
  if(TOYM[kind])return TOYM[kind];
  const o={vertexColors:true,shininess:8,specular:0x161616};
  const m=new THREE.MeshPhongMaterial(kind==='g'?{vertexColors:true,shininess:70,specular:0x9a9a9a}:kind==='e'?{vertexColors:true,shininess:8,specular:0x000000,emissive:0x555555}:o);
  m.userData.lin=1;return TOYM[kind]=m;
}
class Parts{                                               // 部品を集めて1つの形（メッシュ）にまとめる
  constructor(){this.b={}}
  add(geo,col,x=0,y=0,z=0,o={},bk='m'){
    const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx||0,o.ry||0,o.rz||0,'YXZ')),mt=new THREE.Matrix4().compose(new V3(x,y,z),q,new V3(o.sx||1,o.sy||1,o.sz||1));
    const L=this.b[bk]||(this.b[bk]={pos:[],nor:[],col:[],idx:[]}),p=geo.attributes.position,n=geo.attributes.normal,base=L.pos.length/3;
    const c=new THREE.Color(col).convertSRGBToLinear(),nm=new THREE.Matrix3().getNormalMatrix(mt),v=new V3(),nv=new V3();
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(mt);nv.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();
      const sh=o.v?1+(Math.random()-.5)*o.v:1;                                      // 色に少しゆらぎ（ブロックごとの色ムラ）
      L.pos.push(v.x,v.y,v.z);L.nor.push(nv.x,nv.y,nv.z);L.col.push(c.r*sh,c.g*sh,c.b*sh);
    }
    if(geo.index){const ix=geo.index.array;for(let i=0;i<ix.length;i++)L.idx.push(base+ix[i])}else for(let i=0;i<p.count;i++)L.idx.push(base+i);
    return this;
  }
  box(w,h,d,r,col,x,y,z,o,bk){return this.add(rbGeo(w,h,d,r),col,x,y,z,o,bk)}
  cyl(rt,rb,h,seg,col,x,y,z,o,bk){return this.add(G_('tcy'+[rt,rb,h,seg].join('_'),()=>new THREE.CylinderGeometry(rt,rb,h,seg)),col,x,y,z,o,bk)}
  sph(r,col,x,y,z,o,bk){return this.add(G_('tsp'+r,()=>new THREE.SphereGeometry(r,8,6)),col,x,y,z,o,bk)}
  roof(w,h,d,col,x,y,z,o,bk){                                 // 切妻屋根：三角柱（角を丸く、ひさしつき）。棟は z 方向
    return this.add(G_('trf'+[w,h,d].join('_'),()=>{
      const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();
      const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:.07,bevelSize:.07,bevelSegments:2,steps:1});g.translate(0,0,-d/2);return g}),col,x,y,z,o,bk);
  }
  pyr(w,h,col,x,y,z,o,bk){return this.add(G_('tpy'+w+'_'+h,()=>{const g=new THREE.ConeGeometry(w/Math.SQRT2,h,4,1);g.rotateY(Math.PI/4);g.translate(0,h/2,0);return g}),col,x,y,z,o,bk)}
  build(parent,over){
    const g=new THREE.Group();
    for(const k in this.b){
      const L=this.b[k],geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(L.pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(L.nor,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(L.col,3));
      geo.setIndex(L.idx);geo.userData.lin=1;
      const m=new THREE.Mesh(geo,(over&&over[k])||toyMat(k));g.add(m);
    }
    if(parent)parent.add(g);return g;
  }
}
const TOY={                                                // 色パレット：明るくポップ
  wall:[0xfff0d0,0xffe0d6,0xe4f1ff,0xe9ffe0,0xfff6b8],roof:[0xf07a4a,0x4f86e0,0xe8564b,0x8a6bd1,0x3fb59a],
  leaf:[0x5cc94c,0x73d85d,0x4db843,0x86e06a],stone:0xd8d2c4,wood:0xb9804a,white:0xffffff,glass:0xa9dcff,
};
/* ---------- 小物：どれも1つのメッシュ。置き場所は呼び出し側で canPlace を通す ---------- */
function propBench(x,z,rot){
  const P=new Parts(),w=0x9a5e32;
  P.box(1.7,.12,.5,.04,0xd89b5a,0,.42,0);P.box(1.7,.5,.1,.04,0xd89b5a,0,.78,-.22,{rx:-.12});
  [-.7,.7].forEach(s=>{P.box(.12,.42,.46,.03,w,s,.21,0)});
  const g=P.build(worldG);g.position.set(x,0,z);g.rotation.y=rot;glbSwap(g,'bench',{s:.85});return g;
}
function propLamp(x,z,glowCol=0xffe9a0){
  const P=new Parts();
  P.cyl(.2,.28,.25,8,0x4a4a55,0,.12,0);P.cyl(.07,.1,2.3,8,0x4a4a55,0,1.35,0);P.box(.5,.1,.5,.03,0x4a4a55,0,2.55,0);
  P.box(.34,.42,.34,.1,glowCol,0,2.82,0,{},'e');P.pyr(.6,.3,0x4a4a55,0,3.02,0);
  const g=P.build(worldG);g.position.set(x,0,z);glbSwap(g,'street_lamp',{s:.8});return g;
}
function propFence(x,z,len,rot,col=0xfff6e8){
  const P=new Parts(),n=Math.max(2,Math.round(len/.45));
  for(let i=0;i<n;i++){const t=-len/2+len*(i+.5)/n;P.box(.2,.8,.08,.03,col,t,.4,0);P.pyr(.2,.12,col,t,.8,0,{sx:1,sz:.5})}
  P.box(len,.1,.07,.02,col,0,.28,.0);P.box(len,.1,.07,.02,col,0,.6,0);
  const g=P.build(worldG);g.position.set(x,0,z);g.rotation.y=rot;return g;
}
function propMailbox(x,z,rot=0){
  const P=new Parts();P.box(.18,1,.18,.04,0x8a6a4a,0,.5,0);P.box(.55,.45,.4,.16,0xe8433b,0,1.1,0);P.box(.3,.06,.04,.02,0xffffff,0,1.12,.21);P.box(.06,.25,.04,.02,0xffd23f,.3,1.3,0);
  const g=P.build(worldG);g.position.set(x,0,z);g.rotation.y=rot;return g;
}
function propBin(x,z){
  const P=new Parts();P.cyl(.32,.27,.8,10,0x4fb59a,0,.4,0);P.cyl(.36,.36,.1,10,0x3a9a82,0,.84,0);P.cyl(.18,.18,.06,8,0x2d7d68,0,.92,0);
  const g=P.build(worldG);g.position.set(x,0,z);return g;
}
function propBush(x,z,s=1,col){
  const P=new Parts(),cs=col||TOY.leaf;
  [[0,.45,0,1.05],[.55,.35,.1,.8],[-.5,.32,-.1,.75],[.05,.62,.1,.8]].forEach(([a,b,c,d],i)=>P.box(d*s,d*.85*s,d*s,.38*d*s,Array.isArray(cs)?cs[i%cs.length]:cs,a*s,b*s,c*s,{v:.12}));
  const g=P.build(worldG);g.position.set(x,0,z);g.rotation.y=Math.random()*6;glbSwap(g,'bush',{s:.5*s});return g;
}
function propRock(x,z,s=1){
  const P=new Parts();P.box(1.1*s,.75*s,.95*s,.3*s,0xb8b4aa,0,.36*s,0,{ry:.5,v:.1});P.box(.7*s,.55*s,.6*s,.22*s,0xa8a49a,.7*s,.26*s,.3*s,{ry:1.2,v:.1});
  const g=P.build(worldG);g.position.set(x,0,z);g.rotation.y=Math.random()*6;glbSwap(g,'rock',{s:.7*s});return g;
}
function propPlanter(x,z,col=0xe8733f){                     // 植木鉢
  const P=new Parts();P.cyl(.34,.26,.42,10,col,0,.21,0);P.box(.5,.45,.5,.2,0x5cc94c,0,.6,0);
  [[.15,.82,.1,0xff6b9d],[-.12,.8,-.08,0xffd23f],[0,.9,.0,0xffffff]].forEach(([a,b,c,d])=>P.sph(.1,d,a,b,c));
  const g=P.build(worldG);g.position.set(x,0,z);return g;
}
function propFlowerbed(x,z,len=2.4,rot=0){                 // 花壇（レンガのふち＋色とりどりの花）
  const P=new Parts(),cs=[0xff6b9d,0xffd23f,0xffffff,0xb98cff,0xff8a4f];
  P.box(len,.34,.9,.12,0xe0b890,0,.17,0);P.box(len-.2,.12,.7,.05,0x7a5a3a,0,.36,0);
  const n=Math.round(len*2.6);for(let i=0;i<n;i++){const a=-len/2+.2+(len-.4)*(i%(n/2|0||1))/Math.max(1,(n/2|0)-1),zz=i<n/2?-.18:.18;P.box(.16,.2,.16,.05,0x4fb843,a,.5,zz);P.sph(.12,cs[i%5],a,.64,zz,{v:.1})}
  const g=P.build(worldG);g.position.set(x,0,z);g.rotation.y=rot;glbSwap(g,'flower_bed',{s:len/3.4});return g;
}
function propSign(x,z,text,col=0xffffff,rot=0){
  const P=new Parts();P.box(.14,1.5,.14,.04,0x8a6a4a,0,.75,0);const g=P.build(worldG);
  const c=canvasTex(256,128,(cx,w,h)=>{cx.fillStyle=hex(col);rr(cx,4,4,w-8,h-8,22);cx.fill();cx.strokeStyle='#e9a24a';cx.lineWidth=8;cx.stroke();cx.fillStyle='#6b4a2a';cx.font=`900 52px ${FONT}`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(text,w/2,h/2+3)});
  [1,-1].forEach(s=>{const pl=mesh(new THREE.PlaneGeometry(1.5,.75),new THREE.MeshBasicMaterial({map:c,side:THREE.FrontSide}),0,1.55,s*.09,g);if(s<0)pl.rotation.y=Math.PI});
  g.position.set(x,0,z);g.rotation.y=rot;return g;
}
function propCar(x,z,rot,col=0xff6b6b){                    // 停まっている車（丸いおもちゃ車）
  const P=new Parts();P.box(2.4,.7,1.2,.28,col,0,.55,0);P.box(1.2,.62,1.0,.26,col,-.1,1.08,0);P.box(1.02,.46,1.04,.14,0xa9dcff,-.1,1.1,0,{},'g');
  [[.8,.62],[-.8,.62],[.8,-.62],[-.8,-.62]].forEach(([a,b])=>P.cyl(.3,.3,.22,10,0x333340,a,.3,b,{rx:Math.PI/2}));
  P.box(.1,.22,.3,.04,0xfff3a8,1.2,.58,.35,{},'e');P.box(.1,.22,.3,.04,0xfff3a8,1.2,.58,-.35,{},'e');
  const g=P.build(worldG);g.position.set(x,0,z);g.rotation.y=rot;return g;
}
function propFountain(x,z){
  const P=new Parts();
  P.cyl(2.4,2.5,.55,24,0xe3dccb,0,.28,0);P.cyl(2.1,2.1,.2,24,0xfff8ea,0,.6,0);
  P.cyl(1.95,1.95,.12,24,0x7fd3ef,0,.62,0,{},'g');
  P.cyl(.5,.7,.9,12,0xe3dccb,0,1.1,0);P.cyl(1.1,.9,.25,16,0xe3dccb,0,1.65,0);P.cyl(.9,.9,.1,16,0x8adcf2,0,1.76,0,{},'g');
  P.cyl(.2,.28,.7,10,0xe3dccb,0,2.1,0);
  for(let i=0;i<8;i++){const a=i/8*6.28;P.sph(.12,0xbfeaff,Math.cos(a)*.7,2.35-.0,Math.sin(a)*.7,{},'g');P.sph(.1,0xbfeaff,Math.cos(a)*1.4,1.1,Math.sin(a)*1.4,{},'g')}
  P.sph(.2,0xd6f4ff,0,2.65,0,{},'g');P.sph(.17,0xd6f4ff,0,3.0,0,{},'g');
  const g=P.build(worldG);g.position.set(x,0,z);glbSwap(g,'fountain',{r:3.1});return g;
}
/* ---------- 窓つきの壁の模様（窓わく・窓ガラス・十字の桟） ---------- */
function facadeTex(wall,cols,rows){
  return canvasTex(cols*32,rows*32,(c,w,h)=>{
    c.fillStyle=hex(wall);c.fillRect(0,0,w,h);
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const x=i*32+6,y=j*32+5;c.fillStyle='#ffffff';rr(c,x-1,y-1,22,24,4);c.fill();
      const g=c.createLinearGradient(0,y,0,y+22);g.addColorStop(0,'#bfe8ff');g.addColorStop(1,((i*7+j*3)%5===0)?'#ffe9a8':'#7fc4f0');c.fillStyle=g;rr(c,x+1.5,y+1.5,17,19,3);c.fill();
      c.fillStyle='#ffffff';c.fillRect(x+9.5,y+1.5,1.4,19);c.fillRect(x+1.5,y+11,17,1.4);
    }
  });
}

function roundify(root){                                    // 残った四角いブロックも、角を丸くして統一感を出す
  root.traverse(o=>{
    if(!o.isMesh||!o.geometry||o.geometry.type!=='BoxGeometry'||o.userData.flat)return;
    const p=o.geometry.parameters;if(p.widthSegments>1)return;
    const m=Math.min(p.width,p.height,p.depth);if(m<.22)return;
    o.geometry=rbGeo(p.width,p.height,p.depth,Math.min(.16,m*.3));
  });
}
