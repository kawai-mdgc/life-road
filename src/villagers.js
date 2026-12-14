/* ===== 村人：島の道・広場を歩いて、街をにぎやかにする（頭の上に「村人」と出る）=====
   歩く道は設計図の道路（歩道がわ）と、広場・花畑・池の庭のまわり。決まった順路を行き来するだけで、ランダムには動かない。 */
const VILLAGERS=[];
const VIL_COL=[0xe86a6a,0x4a8fe0,0xf0b440,0x58b868,0xa070d8,0xf08ab0,0x3aa7a0,0xe0884a];
const VIL_HAIR=[0x4a3426,0x2a2018,0x8a5a35,0xb07a3a,0x1a1a22,0xd4a060];
const VIL_STYLE=['short','long','bob','pony','bun','twin','tuft','spiky'];
let VIL_LABEL=null;
function villagerLabel(){
  if(!VIL_LABEL)VIL_LABEL=new THREE.SpriteMaterial({map:canvasTex(160,64,(c,w,h)=>{c.fillStyle='rgba(255,253,242,.96)';rr(c,2,2,w-4,h-4,30);c.fill();c.strokeStyle='#8fbf6a';c.lineWidth=5;rr(c,2,2,w-4,h-4,30);c.stroke();
    c.fillStyle='#3b2f4a';c.font=`900 38px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText('村人',w/2,h/2+2)}),transparent:true,depthWrite:false});
  const s=new THREE.Sprite(VIL_LABEL);s.scale.set(1.5,.6,1);s.renderOrder=6;return s;
}
function buildVillagers(){
  const routes=[];
  for(const r of DESIGN.roads){let L=0;for(let i=1;i<r.pts.length;i++)L+=Math.hypot(r.pts[i][0]-r.pts[i-1][0],r.pts[i][1]-r.pts[i-1][1]);if(L<22)continue;routes.push({pts:r.pts,off:r.w/2+.55,L,loop:false})}
  for(const z of decorZones())if(z.kind!=='orchard'){const pts=[];for(let i=0;i<=24;i++){const a=i/24*6.2832;pts.push([z.x+Math.cos(a)*z.r*.82,z.z+Math.sin(a)*z.r*.82])}routes.push({pts,off:0,L:2*Math.PI*z.r*.82,loop:true})}
  const N=Math.min(22,routes.length+4);
  for(let i=0;i<N;i++){
    const rt=routes[i%routes.length],male=i%2===0;
    const d=makeDoll({color:VIL_COL[i%VIL_COL.length],gender:male?'m':'f',hair:VIL_HAIR[i%VIL_HAIR.length],style:VIL_STYLE[i%VIL_STYLE.length],scale:1});
    const g=new THREE.Group();d.scale.setScalar(2.7);g.add(d);const lb=villagerLabel();lb.position.y=2.35;g.add(lb);scene.add(g);
    VILLAGERS.push({g,d,rt,t:((i*.37)%1)*rt.L,dir:i%3===0?-1:1,sp:.9+(i%4)*.18,ph:i*1.7,wait:0,side:i%2?1:-1});
  }
}
function villagerPos(v,t){                                  // 道の上の位置（距離t）と進む向き
  const P=v.rt.pts;let acc=0;
  for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(t<=acc+L||i===P.length-1){const k=L?Math.max(0,Math.min(1,(t-acc)/L)):0,ux=(b[0]-a[0])/(L||1),uz=(b[1]-a[1])/(L||1);
    return{x:a[0]+(b[0]-a[0])*k-uz*v.rt.off*v.side,z:a[1]+(b[1]-a[1])*k+ux*v.rt.off*v.side,ux,uz}}acc+=L}
  return{x:P[0][0],z:P[0][1],ux:1,uz:0};
}
function villagerTick(dt,tAcc){
  for(const v of VILLAGERS){
    if(v.wait>0){v.wait-=dt;v.d.position.y=0;continue}
    v.t+=v.dir*v.sp*dt;
    if(v.rt.loop){v.t=(v.t+v.rt.L)%v.rt.L}
    else if(v.t<0||v.t>v.rt.L){v.t=Math.max(0,Math.min(v.rt.L,v.t));v.dir*=-1;v.wait=1.5+(v.ph%2)}      // 道のはしで少し立ち止まって、引き返す
    const p=villagerPos(v,v.t);
    v.g.position.set(p.x,worldY(p.x,p.z),p.z);
    v.g.rotation.y=Math.atan2(p.ux*v.dir,p.uz*v.dir)-Math.PI/2*0;
    v.d.rotation.y=-Math.PI/2;                              // 人形の正面は +x
    v.d.position.y=Math.abs(Math.sin(tAcc*7+v.ph))*.05;v.d.rotation.z=Math.sin(tAcc*7+v.ph)*.07;
    v.g.visible=!Cam.is2D;
  }
}
