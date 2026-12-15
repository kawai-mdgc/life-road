// ===== UI：カード表示・HUD・手持ちカード・タイトル・結果 =====
const CAR_COLS=[0xe63946,0x1d7ae0,0x2fb36f,0xf4a100,0x8e44ad,0xff6fa5,0xff7a1a,0x17c3d4,0x8ac926,0x2b2b3a];
const CLOTH_COLS=[0xff5a5f,0x3f8cff,0x37c486,0xffc933,0x8e6bff,0xff8fc0,0xff9a3d,0x4dd0e1,0xb6e04a,0x3b2f4a,0xffffff,0x8b5a2b];
const PCOL=CAR_COLS.slice(0,6);
const SKIN_COLS=[0xffe0c2,0xffd9b3,0xf2c29a,0xd9a06e,0xa8703f,0x6e4424];
const HAIR_COLS=[0x2a2018,0x4a3426,0x8a5a2b,0xd9a441,0xf0e0a0,0xe8454c,0xff8fc0,0x4a6fd0,0x37c486,0x9b6bff,0xdddddd];
const HAIR_STYLES=[['short','ショート'],['spiky','ツンツン'],['buzz','ぼうず'],['bob','ボブ'],['long','ロング'],['pony','ポニー'],['bun','おだんご'],['twin','ツイン'],['tuft','ちょんまげ']];
const DEF_STYLE={m:'short',f:'long',n:'tuft'};
const GENDERS=[['m','👦 男の子'],['f','👧 女の子'],['n','🧑 ひみつ']];
const defAv=i=>({gender:i%2?'f':'m',cloth:CLOTH_COLS[(i*5+1)%CLOTH_COLS.length],car:CAR_COLS[i%CAR_COLS.length],skin:SKIN_COLS[1],hair:HAIR_COLS[i%4],style:DEF_STYLE[i%2?'f':'m']});
const cleanAv=(a,i=0)=>{const g='mfn'.includes(a&&a.gender)&&a&&a.gender?a.gender:'n';return{gender:g,cloth:CLOTH_COLS.includes(a&&a.cloth)?a.cloth:CLOTH_COLS[0],car:CAR_COLS.includes(a&&a.car)?a.car:CAR_COLS[i%CAR_COLS.length],
  skin:SKIN_COLS.includes(a&&a.skin)?a.skin:SKIN_COLS[1],hair:HAIR_COLS.includes(a&&a.hair)?a.hair:HAIR_COLS[1],style:HAIR_STYLES.some(x=>x[0]===(a&&a.style))?a.style:DEF_STYLE[g]}};
let AV=[],selRow=0;
const DEF_NAME=['あなた','タロウ','ハナ','ケン','ミキ','ソラ'];
const ITEM_ICON={health:'🏥',car:'🚗',fire:'🔥',sec:'🛡️',turbo:'🎟️',coin:'🪙',back:'⏪',nap:'😴',coupon:'🏷️',boost:'🎉',swap:'🔄',map:'🗺️',key:'🔑',watch:'⌚',neck:'💎',vcar:'🚙',paint:'🖼️',vase:'🏺',ball:'⚾',bonsai:'🌳',fossil:'🦖',meteor:'☄️',ukiyoe:'🌊',katana:'🗡️',wine:'🍷',goldcoin:'🪙',oldmap:'📜',figure:'🧸'};
let cardOpen=false,logOn=false;
const prevCash={};

/* ---------- カード（マスの内容・選択） ---------- */
let cardCloseFn=null;
function cardLocal(o,p){
  if(cardCloseFn)cardCloseFn();
  return new Promise(res=>{
    cardOpen=true;
    const wrap=$('#cardWrap'),head=$('#cardHead');wrap.classList.toggle('spec',!!o.spec);$('#card').classList.toggle('wide',!!o.wide);wrap.classList.toggle('specshow',!!(o.spec&&o.profile));
    head.textContent=(o.head||'')+(o.spec&&p?`（${p.name}）`:'');head.style.background=o.color||'#3f8cff';
    $('#cardTitle').innerHTML=o.title||'';
    let t=o.text||'';
    if(o.jobs)t='<div style="display:flex;gap:6px;justify-content:center;margin-bottom:6px">'+o.jobs.map(j=>`<img src="${portrait(j,p)}" width="86" style="border-radius:10px;background:#eaf6ff">`).join('')+'</div>'+t;
    $('#cardText').innerHTML=t;
    const a=$('#cardAmt');a.textContent=o.amt||'';a.className=o.amtCls||'';
    const bx=$('#cardBtns');bx.innerHTML='';bx.className=o.col?'col':'';
    const done=i=>{if(!cardOpen)return;cardOpen=false;cardCloseFn=null;removeEventListener('keydown',key);wrap.classList.add('hidden');wrap.classList.remove('spec','specshow');Sound.click();res(i)};
    const key=e=>{if((e.code==='Enter'||e.code==='Space')&&!o.cpu&&!o.spec&&(o.btns||['OK']).length===1){e.preventDefault();done(0)}};
    cardCloseFn=()=>done(-1);                       // 外部（観戦終了）から閉じる用
    wrap.classList.remove('hidden');
    if(o.spec){                                     // 観戦：押せない。プロフィールから選ぶ場面は、選択肢を全員に見せる
      if(o.profile)(o.btns||[]).forEach((b,i)=>{const e=document.createElement('button');e.innerHTML=b;e.disabled=true;e.className=i<(o.profileN===undefined?99:o.profileN)?'prof':'alt';bx.appendChild(e)});
      return}
    (o.btns||['OK']).forEach((b,i)=>{
      const e=document.createElement('button');e.innerHTML=b;e.className=(o.profile&&i<(o.profileN===undefined?99:o.profileN))?'prof':(i>0?'alt':'');e.onclick=()=>done(i);bx.appendChild(e);
    });
    addEventListener('keydown',key);
    if(o.cpu){setTimeout(()=>{
      const bs=bx.children;if(bs[o.pick||0])bs[o.pick||0].style.outline='4px solid #ffc933';
      setTimeout(()=>done(o.pick||0),(o.btns&&o.btns.length>1?700:200)/SPD);
    },900/SPD)}
  });
}
V.card=cardLocal;

/* ---------- 記念の絵を保存：絵の下に ひとこと と LIFE ROAD のロゴを入れて1枚の画像にする ---------- */
function finishShot(cv,title,sub){                            // 写真の下に ひとこと と LIFE ROAD を重ねて、そのまま画像にする（比率は変えない）
  const c=cv.getContext('2d'),W=cv.width,H=cv.height,bh=Math.round(H*.15);
  c.fillStyle='rgba(255,250,240,.88)';c.fillRect(0,H-bh,W,bh);
  c.fillStyle='#3b2f4a';fitText(c,title||'',W/2,H-bh*.64,W-30,Math.round(bh*.42));
  c.fillStyle='#ff5c93';fitText(c,'LIFE ROAD'+(sub?'　'+sub:''),W/2,H-bh*.24,W-30,Math.round(bh*.26));
  return cv.toDataURL('image/jpeg',.9);
}
async function dlURL(url,name){                               // ダウンロードに自動で保存（Blob経由。長い画像データでも確実に）
  let href=url,obj=false;
  try{if(/^data:/.test(url)){href=URL.createObjectURL(await (await fetch(url)).blob());obj=true}}catch(e){href=url}
  const l=document.createElement('a');l.href=href;l.download=name;l.rel='noopener';l.style.display='none';document.body.appendChild(l);l.click();
  setTimeout(()=>{l.remove();if(obj)URL.revokeObjectURL(href)},4000);
}
document.addEventListener('click',e=>{                        // 記念の絵を保存：絵の下に ひとこと と LIFE ROAD を重ねて、4:3のまま1枚の画像にする
  const a=e.target.closest&&e.target.closest('.savepic');if(!a)return;
  const img=a.parentElement.querySelector('img.keepsake');if(!img)return;
  const W=img.naturalWidth||560,H=img.naturalHeight||420,cv=document.createElement('canvas');cv.width=W;cv.height=H;
  cv.getContext('2d').drawImage(img,0,0,W,H);
  dlURL(img.dataset.nocap?cv.toDataURL('image/png'):finishShot(cv,img.dataset.cap||''),'life-road-'+Date.now()+'.jpg');
  a.textContent='✅ 保存しました';setTimeout(()=>a.textContent='⬇ 画像を保存',1800);Sound.click();
});
document.addEventListener('click',async e=>{                // リンクのコピー（この結果のリンク）／画像2枚つきの共有。どちらもカードは閉じない
  const a=e.target.closest&&e.target.closest('.copylink,.sharepics');if(!a||!shareCtx)return;
  if(a.classList.contains('copylink')){
    const u=shareCtx.url;try{await navigator.clipboard.writeText(u)}catch(_){const ta=document.createElement('textarea');ta.value=u;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(__){}ta.remove()}
    a.textContent='✅ コピーしました';setTimeout(()=>a.textContent='🔗 リンクをコピー',1800);return;
  }
  try{
    const files=[];if(shareCtx.pod)files.push(new File([await (await fetch(shareCtx.pod)).blob()],'life-road-podium.jpg',{type:'image/jpeg'}));
    files.push(new File([await (await fetch(shareCtx.img)).blob()],'life-road-result.png',{type:'image/png'}));
    await navigator.share({title:'LIFE ROAD',text:shareCtx.text,url:shareCtx.url,files});
  }catch(err){}
});
/* ---------- 結果のシェア：画像（4:3）・リンク・共有 ---------- */
const lastHap=p=>{const h=G.hist&&G.hist[p.id];return h&&h.length?h[h.length-1].h:0};
const man=v=>(Math.round(v/1000)/10).toLocaleString('en-US');
const b64u=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64u=s=>decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))));
const resultData=r=>({v:1,t:Date.now(),p:r.map(p=>[String(p.name).slice(0,8),p.color,p.cloth,p.gender,p.skin||0,p.hair||0,p.style||'',Math.round(p.final||0),Math.round(lastHap(p)),p.left?1:0])});
const SITE_URL='https://kawai-mdgc.github.io/life-road/';          // シェアするリンク（開くとトップページ。Xなどでは、表彰台の画像つきで表示される）
const shareURL=d=>location.href.split(/[?#]/)[0]+'#r='+b64u(JSON.stringify(d));
function loadImg(u){return new Promise(res=>{if(!u)return res(null);const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=u})}
async function resultImage(d){                                // 結果カード（4:3）
  const cv=document.createElement('canvas');cv.width=800;cv.height=600;const c=cv.getContext('2d');
  const g=c.createLinearGradient(0,0,0,600);g.addColorStop(0,'#9fd8ff');g.addColorStop(1,'#fff6dc');c.fillStyle=g;c.fillRect(0,0,800,600);
  c.fillStyle='#fffaf0';rr(c,24,24,752,552,28);c.fill();c.strokeStyle='#d2a56a';c.lineWidth=6;rr(c,24,24,752,552,28);c.stroke();
  c.textBaseline='middle';c.fillStyle='#ff5c93';c.textAlign='center';c.font=`900 44px ${FONT}`;c.fillText('🏆 LIFE ROAD 結果',400,72);
  const n=Math.min(6,d.p.length),rh=Math.min(74,Math.floor(400/Math.max(1,n)));
  const imgs=await Promise.all(d.p.slice(0,n).map(x=>loadImg(renderAvatar(cleanAv({gender:x[3],cloth:x[2],car:x[1],skin:x[4],hair:x[5],style:x[6]})))));
  d.p.slice(0,n).forEach((x,i)=>{
    const y=120+i*rh;c.fillStyle=i===0?'#fff0b8':'#f6efe2';rr(c,48,y,704,rh-8,18);c.fill();
    c.textAlign='left';c.fillStyle='#3b2f4a';c.font=`900 ${Math.round(rh*.5)}px ${FONT}`;c.fillText(['🥇','🥈','🥉'][i]||`${i+1}位`,62,y+rh/2-4);
    if(imgs[i])c.drawImage(imgs[i],128,y-2,Math.round((rh+6)*1.41),rh+6);
    c.fillStyle='#3b2f4a';c.font=`900 ${Math.round(rh*.42)}px ${FONT}`;c.fillText(String(x[0])+(x[9]?'（退出）':''),128+Math.round((rh+6)*1.41)+12,y+rh/2-4);
    c.textAlign='right';c.fillStyle=x[7]<0?'#e02d3a':'#3b2f4a';c.font=`900 ${Math.round(rh*.46)}px ${FONT}`;c.fillText(`${man(x[7])}万円`,676,y+rh/2-4);
    c.fillStyle='#c4571f';c.font=`800 ${Math.round(rh*.3)}px ${FONT}`;c.fillText(`😊${x[8]}`,738,y+rh/2-4);
  });
  c.textAlign='center';c.fillStyle='#887';c.font=`700 20px ${FONT}`;c.fillText('みんなで遊ぶ、オンライン人生すごろく',400,548);
  return cv;
}
async function copySiteLink(quiet){
  try{await navigator.clipboard.writeText(SITE_URL)}catch(e){const ta=document.createElement('textarea');ta.value=SITE_URL;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(_){}ta.remove()}
  if(!quiet)V.toast('リンクをコピーしました');
}
let shareCtx=null;
async function shareResults(r){
  const d=resultData(r),url=shareURL(d),cv=await resultImage(d),img=cv.toDataURL('image/png');
  let pod='';try{if(typeof podium!=='undefined'&&podium)pod=podiumPhoto(`🏆 ${r.slice(0,3).map((p,k)=>`${k+1}位 ${p.name}`).join('　')}`)}catch(e){console.warn(e)}      // 表彰台の写真（静止ポーズ）も一緒に
  const text=`LIFE ROAD の結果！ 🏆 ${r[0].name} が優勝（${man(r[0].final)}万円）`;
  shareCtx={url,text,pod,img};
  await cardLocal({head:'🔗 結果をシェア',color:'#3f8cff',wide:true,title:'みんなの結果',text:`<div class="keeprow">${pod?`<div class="keep"><img class="keepsake" data-nocap="1" src="${pod}" alt=""><a class="savepic">⬇ 表彰台を保存</a></div>`:''}<div class="keep"><img class="keepsake" data-nocap="1" src="${img}" alt=""><a class="savepic">⬇ 結果を保存</a></div></div><div class="sharebtns"><a class="copylink">🔗 リンクをコピー</a></div><small>リンクを開くと、この結果の表彰台が見られて、「自分も遊んでみる」から遊べます</small>`,btns:['閉じる'],cpu:false},null);
  shareCtx=null;
}
async function showSharedResult(){                            // 結果リンクから開いたとき：表彰台のシーンで、その結果を見せる
  let d;try{d=JSON.parse(unb64u(location.hash.slice(3)))}catch(e){return}
  if(!d||d.v!==1||!Array.isArray(d.p)||!d.p.length||d.p.length>8)return;
  d.p=d.p.map(x=>[String(x[0]||'').slice(0,8),+x[1]||0,+x[2]||0,String(x[3]||'n'),+x[4]||0,+x[5]||0,String(x[6]||''),+x[7]||0,+x[8]||0,x[9]?1:0]);
  G.players=d.p.map((x,i)=>{const av=cleanAv({gender:x[3],cloth:x[2],car:x[1],skin:x[4],hair:x[5],style:x[6]},i),q=newPlayer(i,x[0],true,av.car,av.cloth,av.gender,av);q.final=x[7];q.rank=i+1;q.pos='150';q.finished=true;q.left=!!x[9];return q});
  G.cur=0;G.over=true;
  $('#titleScr').classList.add('hidden');
  const r=G.players,pd=buildPodium(r);Cam.title=false;Cam.heaven=1;
  Cam.followObj={position:pd.base.clone().add(new V3(pd.cx,1.9,0))};Cam.followEl=.2;Cam.userAz=0;
  const fit=()=>{Cam.followDist=Math.max(13.5,pd.half*1.06/(Math.tan(Math.PI/8)*aspect()))};fit();addEventListener('resize',fit);
  document.title=`LIFE ROAD 結果：優勝 ${r[0].name}`;
  const bar=$('#podiumBar');bar.classList.remove('hidden');
  bar.innerHTML=`<div class="pdt">🏆 ${esc(r[0].name)} の優勝！　${man(r[0].final)}万円</div><div class="pdb"><button id="pdDetail">📊 詳しい結果</button><button id="pdAgain" class="pink">🎮 自分も遊んでみる</button></div>`;
  const card=async(url,cap,head)=>{if(cardOpen)return;await cardLocal({head,color:'#ff4f86',wide:true,title:cap,text:`<div class="keep"><img class="keepsake" src="${url}" alt=""></div>`,btns:['閉じる'],cpu:false},null)};
  $('#pdDetail').onclick=async()=>card((await resultImage(d)).toDataURL('image/png'),'みんなの結果','📊 結果');
  $('#pdAgain').onclick=()=>location.replace(location.pathname+location.search);
}
/* ---------- カメラ：いまのプレイ画面を、4:3の写真にして保存できる ---------- */
async function takePhoto(){
  const p=G.players[NET.myPid];if(!p||cardOpen||Cam.title)return;
  Sound.stamp();const fl=$('#photoFlash');fl.classList.remove('hidden');fl.style.animation='none';void fl.offsetWidth;fl.style.animation='';setTimeout(()=>fl.classList.add('hidden'),500);
  const cv=shot43({}),url=finishShot(cv,`${p.name}（${ageOfKey(p.pos)}歳）の人生`,'');
  dlURL(url,'life-road-'+Date.now()+'.jpg');V.toast('📸 写真を保存しました');                 // 押したら、すぐ保存
}
/* ---------- リアクション・コメント（待っているあいだも楽しめるように） ---------- */
const CHAT_EMO=['😂','👏','😭','😱','❤️','🎉','👍','🙏','🔥','💸'];
function showChat(pid,x){
  const p=G.players[pid];if(!p||typeof x!=='string'||!x)return;
  const emo=CHAT_EMO.includes(x),d=document.createElement('div');d.className='cf'+(emo?' emo':'');
  d.innerHTML=`<span class="cf-n" style="background:${hex(p.color)}">${esc(p.name)}</span><span class="cf-t">${esc(x)}</span>`;
  const box=$('#chatFloat');box.appendChild(d);while(box.children.length>6)box.removeChild(box.firstChild);
  setTimeout(()=>d.classList.add('out'),emo?3200:5200);setTimeout(()=>d.remove(),emo?3800:5800);
  if(emo)Sound.pop();else Sound.click();
}
let chatLast=0;
function sendChat(x){
  x=String(x||'').trim().slice(0,30);if(!x||!NET.on)return;
  const now=Date.now();if(now-chatLast<500)return;chatLast=now;
  if(NET.isHost){bc({t:'chat',pid:NET.myPid,x});showChat(NET.myPid,x)}else NET.send({t:'chat',x});
}
(function(){
  $('#chatEmo').innerHTML=CHAT_EMO.map(e=>`<button data-e="${e}">${e}</button>`).join('');
  $('#chatEmo').querySelectorAll('button').forEach(b=>b.onclick=()=>sendChat(b.dataset.e));
  $('#chatBtn').onclick=()=>{$('#chatPanel').classList.toggle('hidden');Sound.click()};
  const go=()=>{const i=$('#chatIn');if(i.value.trim()){sendChat(i.value);i.value=''}};
  $('#chatSend').onclick=go;$('#chatIn').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&!e.isComposing){e.preventDefault();go()}});
  $('#stage').addEventListener('pointerdown',()=>$('#chatPanel').classList.add('hidden'));
})();
/* ---------- ファビコン：自分の番が来たら、赤ポチがつく（別のタブを見ていても気づける） ---------- */
const favCache={};
function favURL(dot){
  if(favCache[dot])return favCache[dot];
  const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d');
  const g=c.createLinearGradient(0,0,0,64);g.addColorStop(0,'#9fd8ff');g.addColorStop(1,'#c9f0a8');
  c.fillStyle=g;rr(c,2,2,60,60,16);c.fill();
  c.fillStyle='#e8d8b0';c.fillRect(2,44,60,18);c.fillStyle='#fff';for(let i=0;i<4;i++)c.fillRect(6+i*15,52,8,3);   // 道とセンターライン
  c.fillStyle='#ff4f86';rr(c,10,28,38,16,6);c.fill();rr(c,17,19,24,14,6);c.fill();                                       // 車体
  c.fillStyle='#dff3ff';rr(c,21,22,7,8,2);c.fill();rr(c,30,22,7,8,2);c.fill();
  c.fillStyle='#2a2236';[19,40].forEach(x=>{c.beginPath();c.arc(x,45,6,0,7);c.fill()});c.fillStyle='#ddd';[19,40].forEach(x=>{c.beginPath();c.arc(x,45,2.3,0,7);c.fill()});
  if(dot){c.fillStyle='#fff';c.beginPath();c.arc(48,16,14,0,7);c.fill();c.fillStyle='#ff2a2a';c.beginPath();c.arc(48,16,11,0,7);c.fill()}   // 赤ポチ
  return favCache[dot]=cv.toDataURL('image/png');
}
let favNow=null;
function setFav(dot){
  if(favNow===dot)return;favNow=dot;
  const l=$('#fav');if(l)l.href=favURL(dot?1:0);
}
window.addEventListener('load',()=>setFav(false));
/* ---------- トースト・ログ・数字・バナー ---------- */
let toastT=0;
V.toast=m=>{const t=$('#toast');t.textContent=m;t.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>t.style.opacity=0,3200)};
V.log=m=>{const b=$('#logBox'),d=document.createElement('div');d.textContent=m;b.prepend(d);while(b.children.length>60)b.removeChild(b.lastChild)};
V.bigNum=r=>{
  let e=$('#bigNum');if(!e){e=document.createElement('div');e.id='bigNum';e.style.cssText='position:fixed;left:0;right:0;top:30%;text-align:center;font-size:clamp(80px,22vw,190px);font-weight:900;color:#fff;text-shadow:0 6px 0 #ff4f86,0 12px 20px #0006;z-index:20;pointer-events:none;transition:all .6s';document.body.appendChild(e)}
  e.textContent=r;e.style.opacity=1;e.style.transform='scale(1)';
  setTimeout(()=>{e.style.opacity=0;e.style.transform='scale(1.5) translateY(-40px)'},900/SPD);
};
V.banner=txt=>{const b=$('#banner');b.textContent=txt;b.classList.remove('hidden');b.style.animation='none';void b.offsetWidth;b.style.animation='';setTimeout(()=>b.classList.add('hidden'),2500)};
V.chapter=(ch,p)=>{if(p&&ch>(p.maxCh||0)){p.maxCh=ch;V.banner(CHAPTER_NAME[ch]);Sound.good()}};

/* ---------- ターン開始（マリオパーティ風：なまえ ターン！ ＋ その人にズーム） ---------- */
V.turnIntro=async(p,label)=>{
  label=label||'ターン！';if(!p)return;        // 通信では未指定が null で届くので、ここで補う
  Cam.introUntil=performance.now()+1900/SPD;if(typeof layoutAll==="function")layoutAll();
  const b=$('#turnBanner');
  b.innerHTML=`<span class="tb-n" style="background:${hex(p.color)}">${esc(p.name)}</span><span class="tb-t">${label}</span>`;
  b.classList.remove('hidden');b.style.animation='none';void b.offsetWidth;b.style.animation='';
  Sound.coin();
  await sleep(1900);
  b.classList.add('hidden');
};

/* ---------- いま何のルーレットか／ガラガラの確定演出 ---------- */
V.roulLabel=(label,pid)=>{const e=$('#roulLabel');if(!label){e.classList.add('hidden');return}
  const p=G.players[pid];e.innerHTML=`${p?`<span class="rl-n" style="background:${hex(p.color)}">${esc(p.name)}</span>`:''}<span>${esc(label)}</span>`;e.classList.remove('hidden')};
V.garaFx=on=>$('#garaFx').classList.toggle('hidden',!on);

/* ---------- ほかのプレイヤーの情報 ---------- */
function showPlayerInfo(p){
  if(!p||cardOpen)return;
  const fam=[p.spouseInfo?`💍 ${esc(p.spouseInfo.name)}（${p.spouseInfo.age}歳・${esc(p.spouseInfo.job)}）`:p.loverInfo?`💗 恋人 ${esc(p.loverInfo.name)}`:'👤 独身',
    p.kidList.length?'👶 '+p.kidList.map(k=>esc(k.name)+(k.gender==='f'?'♀':'♂')).join('・'):'',p.grand?`🧒 孫 ${p.grand}人`:'',p.petList.length?'🐾 '+p.petList.map(x=>esc(x.name)+'（'+esc(x.breed)+'）').join('・'):''].filter(Boolean).join('<br>');
  const cols=p.items.filter(i=>i.ty==='col'),oth=p.items.filter(i=>i.ty!=='col');
  const row=(a,b)=>`<tr><td>${a}</td><td style="text-align:left">${b}</td></tr>`;
  cardLocal({head:'プレイヤーの情報',color:hex(p.color),wide:true,title:`${esc(p.name)}（${ageOfKey(p.pos)}歳）`,
    text:`<img src="${renderAvatar({cloth:p.cloth,gender:p.gender,car:p.color,skin:p.skin,hair:p.hair,style:p.style})}" width="150" alt=""><table class="tbl">
      ${row('現在地',`マス ${esc(p.pos)}${p.finished?'（ゴール済み）':''}${p.inJail?'／留置所':''}${p.skip?'／💤休み':''}`)}
      ${row('現金',`${fmt(p.cash)}円`)}${row('総資産（見込み）',`${fmt(p.settled?p.final:assetsOf(p))}円`)}
      ${row('約束手形',p.notes?`<span class="minus">${p.notes}枚（返済 ${fmt(p.notes*NOTE_BACK)}円）${p.chased?' 🕶取り立て中':''}</span>`:'なし')}
      ${row('職業',p.retired?'退職（年金）':p.job?`${p.jobRank?'✨':''}${esc(rankName(p))}（給料 ${fmt(salaryOf(p))}円）${p.jobless?' 🥲失業中':''}`:'学生')}
      ${row('家族',fam)}${row('幸福度',`😊 ${happinessOf(p)}`)}
      ${row('家',p.houses.length?p.houses.map(h=>esc(h.n)).join('・'):'なし')}
      ${row('お宝',cols.length?cols.map(i=>(ITEM_ICON[i.c]||'')+esc(i.n)).join('・'):'なし')}
      ${row('アイテム',oth.length?oth.map(i=>(ITEM_ICON[i.c]||'')+esc(i.n)).join('・'):'なし')}
      ${row('株券・宝くじ',`株券 ${p.stocks.length?p.stocks.join('・'):'なし'} ／ 宝くじ ${p.tickets.length?p.tickets.join('・')+'番':'なし'}`)}
    </table>`,btns:['🎥 とびカメラで見る','閉じる'],cpu:false},p).then(i=>{if(i===0)V.peekStart(p.id)});
}

/* ---------- とびカメラ：ターン中でも、だれかの表情（アップ）や現在地（上から）をのぞける ---------- */
function renderPeek(){
  const k=Cam.peek;if(!k)return;const p=G.players[k.id];if(!p)return;
  $('#pkName').innerHTML=`<span style="color:${hex(p.color)}">●</span> ${esc(p.name)}${p.id===NET.myPid?'（あなた）':''} <small>😊${happinessOf(p)}${p.inJail?' 🚔留置所':p.finished?' ☁天界':p.chased?' 🕶追われ中':''}</small>`;
  $('#pkMode').textContent=k.mode==='face'?'📍 現在地':'😀 表情';
}
V.peekStart=(pid,mode)=>{
  const p=G.players[pid],c=cars[pid];if(!p||!c||Cam.title)return;
  if(Cam.is2D){Cam.pan.set(c.g.position.x,0,c.g.position.z);V.toast(`📍 ${p.name} のいる場所`);return}
  Cam.peek={id:pid,mode:mode||(Cam.peek&&Cam.peek.mode)||'face',until:performance.now()+15000};
  $('#peekBar').classList.remove('hidden');renderPeek();Sound.click();
};
V.peekEnd=()=>{Cam.peek=null;$('#peekBar').classList.add('hidden')};
(function(){
  const step=d=>{if(!Cam.peek)return;const n=G.players.length;V.peekStart((Cam.peek.id+d+n)%n)};
  $('#pkPrev').onclick=()=>step(-1);$('#pkNext').onclick=()=>step(1);$('#pkClose').onclick=()=>V.peekEnd();
  $('#pkMode').onclick=()=>{if(!Cam.peek)return;Cam.peek.mode=Cam.peek.mode==='face'?'place':'face';Cam.peek.until=performance.now()+15000;renderPeek()};
})();
/* ---------- ルーレットボタン ---------- */
V.waitSpin=(p,purpose,phase='start')=>new Promise(res=>{
  if(p.cpu||AUTO){setTimeout(res,(phase==='stop'?400+rnd(900):650)/SPD);return}
  const b=$('#spinBtn');
  if(purpose==='gara'){b.textContent=`🎊 ${p.name}：ガラガラを回す！`;b.className='go'}
  else if(phase==='start'){b.textContent=purpose==='move'?`🎯 ${p.name}：ルーレットを回す`:purpose==='bonus'?`🎁 ${p.name}：ボーナスルーレット！`:`🎰 ${p.name}：勝負のルーレット！`;b.className='go'}
  else{b.textContent='✋ ストップ！';b.className='stop';V.toast('好きなタイミングでストップを押そう！')}
  const go=()=>{b.classList.add('hidden');b.onclick=null;removeEventListener('keydown',key);Sound.resume();res()};
  const key=e=>{if((e.code==='Space'||e.code==='Enter')&&!cardOpen){e.preventDefault();go()}};
  b.onclick=go;addEventListener('keydown',key);
});

/* ---------- HUD / プレイヤー一覧 / 手持ちカード ---------- */
function houseCardHtml(h){return `<img src="${housePortrait(h)}" alt=""><div class="tt">${esc(h.n)}</div>`}
V.hud=()=>{
  if(!G.players.length)return;
  const turnP=G.players[G.cur],cur=(NET.on&&G.players[NET.myPid])||turnP;
  G.players.forEach(refreshCar);updateStacks();
  // 左：プレイヤー一覧（総資産ランキング順）
  const ord=[...G.players].sort((a,b)=>(b.settled?b.final:assetsOf(b))-(a.settled?a.final:assetsOf(a)));
  $('#plist').innerHTML=ord.map((p,i)=>`<div class="pl ${p===turnP?'cur':''}" data-pid="${p.id}" title="タップで情報を見る"><span>${i+1}</span><span class="dot" style="background:${hex(p.color)}"></span><span class="nm">${esc(p.name)}${p.cpu?'🤖':''}${p.finished?'🏁':''}</span><small class="ag">${ageOfKey(p.pos)}歳</small><span class="as">${fmt(p.settled?p.final:assetsOf(p))}</span><button class="pk" data-pid="${p.id}" title="とびカメラ">🎥</button></div>`).join('');
  $('#plist').querySelectorAll('.pk').forEach(b=>b.onclick=e=>{e.stopPropagation();document.body.classList.remove('m-left');V.peekStart(+b.dataset.pid)});
  $('#plist').querySelectorAll('.pl').forEach(e=>e.onclick=()=>showPlayerInfo(G.players[+e.dataset.pid]));
  // 右上：手番プレイヤー
  const m=$('#money');
  $('#hudName').innerHTML=`<span style="color:${hex(cur.color)}">●</span> ${esc(cur.name)} ${cur.cpu?'🤖':''} <span class="age">🎂 ${ageOfKey(cur.pos)}歳 ${{stroller:'🍼',bike:'🚲',car:'🚗',chair:'🧑‍🦽',echair:'🦼',scooter:'🛵'}[cur.vstage]||''}</span> <span class="hp">😊${happinessOf(cur)}</span>`;
  m.textContent=fmt(cur.cash)+'円';
  const pv=prevCash[cur.id];
  if(pv!==undefined&&pv!==cur.cash){m.className=cur.cash>pv?'up':'down';setTimeout(()=>m.className='',700)}
  G.players.forEach(p=>prevCash[p.id]=p.cash);
  $('#hudNote').innerHTML=`📜 約束手形 ${cur.notes}枚${cur.notes?`（返済 ${fmt(cur.notes*NOTE_BACK)}円）`:''}`;
  const marks=[cur.weddingCar>0?`💒ウェディングカーあと${cur.weddingCar}ターン`:'',cur.promo?`昇進×${cur.promo}`:'',cur.qual?`資格×${cur.qual}`:'',cur.president?esc(cur.bizTitle||'社長'):'',cur.abroad?'留学':'',cur.halfPay?'給料半分':'',cur.coupon?'🏷クーポン待機':'',cur.booster?'🎉ブースター待機':'',cur.redShield?'🛡ドック':'',cur.skip?'💤1回休み':'',cur.jobless?'🥲失業中×'+cur.jobless:'',cur.spouseJobless?'🥲相手失業×'+cur.spouseJobless:''].filter(Boolean).join(' ');
  $('#hudJob').innerHTML=`💼 ${cur.retired?'退職（年金）':cur.job?(cur.jobRank?'✨':'')+esc(rankName(cur))+'（'+fmt(salaryOf(cur))+'）':'学生'} ${marks}`;
  const kidIcons=cur.kidList.map(k=>k.gender==='f'?'👧':'👦').join('');
  const fam=[cur.spouse?'💍'+(cur.spouseInfo?esc(cur.spouseInfo.name):'配偶者'):cur.lover?'💗'+(cur.loverInfo?esc(cur.loverInfo.name):'恋人'):'',cur.affairInfo?'🖤'+esc(cur.affairInfo.name):'',kidIcons,cur.grand?'🧒×'+cur.grand:'',cur.pets?cur.petList.map(x=>x.species==='cat'?'🐱':'🐶').join(''):''].filter(Boolean).join(' ');
  $('#hudFam').innerHTML=fam||'👤ひとり';
  renderHand(cur);
  $('#heavenBtn').classList.toggle('hidden',!(NET.on&&G.players[NET.myPid]&&!G.over))               // カメラボタン：プレイ中はいつでも
  setFav(!!(NET.on&&!G.over&&turnP&&turnP.id===NET.myPid));       // 自分の番だけ、赤ポチ
  $('#mbName').innerHTML=`<span style="color:${hex(cur.color)}">●</span> ${esc(cur.name)} <span class="age">🎂${ageOfKey(cur.pos)}歳</span> <span class="hp">😊${happinessOf(cur)}</span>`;
  $('#mbMoney').textContent=fmt(cur.cash)+'円';
  $('#mbSub').innerHTML=`${turnP===cur?'▶ あなたの番':'▶ '+esc(turnP.name)+' の番'}${cur.notes?` ・📜手形${cur.notes}枚`:''} ・💼${cur.retired?'退職':cur.job?esc(rankName(cur)):'学生'}`;
};
/* ---------- スマホ：上のメニューバー（プレイヤー一覧・くわしい情報・道具・手札の出し入れ） ---------- */
(function(){
  const B=document.body,only=c=>{const on=!B.classList.contains(c);B.classList.remove('m-left','m-hud','m-tools');if(on)B.classList.add(c);Sound.click()};
  $('#mbPl').onclick=()=>only('m-left');$('#mbInfo').onclick=()=>only('m-hud');$('#mbMenu').onclick=()=>only('m-tools');
  $('#mbHand').onclick=()=>{B.classList.toggle('m-nohand');$('#mbHand').classList.toggle('off',B.classList.contains('m-nohand'));Sound.click()};
  $('#stage').addEventListener('pointerdown',()=>B.classList.remove('m-left','m-hud','m-tools'));
  $('#plist').addEventListener('click',()=>B.classList.remove('m-left'));
})();
const DENS=[100000,50000,10000,5000,1000];
const billImg={};
const billURL=d=>billImg[d]||(billImg[d]=billTexture(d).image.toDataURL('image/png'));
function breakdown(cash){let v=Math.max(0,cash);return DENS.map(d=>{const n=Math.floor(v/d);v-=n*d;return[d,n]})}
function renderHand(p){
  const h=$('#hand');h.innerHTML='';
  const mk=c=>{const d=document.createElement('div');d.className='hc '+c.cls;d.innerHTML=c.html;return d};
  // 種類ごとのまとまり。1枚ならそのまま、複数枚なら少しずつずらして重ね、重なりが見えるようにする（タップで広げる）
  const group=(label,cards,wide)=>{
    const g=document.createElement('div');g.className='hg';g.innerHTML=`<div class="hl">${label}${cards.length>1?` <span class="gc">×${cards.length}</span>`:''}</div><div class="hrow"></div>`;
    const row=g.querySelector('.hrow');h.appendChild(g);
    if(cards.length===1){const d=mk(cards[0]);d.onclick=cards[0].fn;row.appendChild(d);return}
    const st=document.createElement('div');st.className='stack'+(wide?' wide':'');st.style.setProperty('--n',Math.min(cards.length,4));
    cards.slice(-4).forEach((c,i)=>{const d=mk(c);d.style.setProperty('--i',i);st.appendChild(d)});    // 少しずらして重ね、枚数がわかるようにする
    const top=st.lastChild;const bd2=document.createElement('span');bd2.className='cnt';bd2.textContent='×'+cards.length;top.appendChild(bd2);
    groupMap[label]=cards;st.onclick=()=>openGroupPopup(label,groupMap[label]||cards);                                                          // タップでポップアップに全部表示
    row.appendChild(st);
  };
  // 💰 財布：お札の枚数（高額順）
  const bd=breakdown(p.cash);
  group('💰 財布',[{cls:'wallet',html:`<div class="wt">${fmt(p.cash)}円</div><div class="wb">${bd.map(([d,n])=>`<div class="wi ${n?'':'zero'}"><img src="${billURL(d)}" alt=""><b>×${n}</b></div>`).join('')}</div>`,fn:()=>zoom(p,'wallet')}]);
  // 💼 職業カード
  group('💼 職業',[p.job&&!p.retired?{cls:'job '+(p.job.deck==='s'?'sp':'')+(p.jobRank?' ranked':''),html:`<img src="${portrait(p.job,p)}" style="${p.jobless?'filter:grayscale(1) opacity(.55)':''}"><div class="tt">${p.jobRank?'✨':''}${esc(rankName(p))}</div>${p.jobless?`<span class="cnt lost">失業中 あと${p.jobless}回</span>`:p.jobRank?'<span class="cnt">ランクアップ後</span>':''}`,fn:()=>zoom(p,'job')}
    :{cls:'empty',html:`<div class="ic">${p.retired?'🌴':'🎓'}</div><div class="tt">${p.retired?'退職':'学生'}</div>`,fn:()=>{}}]);
  // 🎟 宝くじ
  if(p.tickets.length)group('🎟 宝くじ',p.tickets.map(n=>({cls:'ticket',html:`<div class="big">${n}</div><div class="tt">宝くじ ${n}番</div>`,fn:()=>zoom(p,'ticket',n)})));
  // 💍 配偶者
  if(p.spouseInfo){const c=p.spouseInfo;group('💍 配偶者',[{cls:'mate',html:`<img src="${portraitBust(c)}"><div class="tt">${esc(c.name)}</div>`,fn:()=>zoom(p,'spouse')}])}
  // 💗 恋人 / 🖤 愛人
  if(p.loverInfo){const c=p.loverInfo;group('💗 恋人',[{cls:'mate',html:`<img src="${portraitBust(c)}"><div class="tt">${esc(c.name)}</div>`,fn:()=>zoom(p,'lover')}])}
  if(p.affairInfo){const c=p.affairInfo;group('🖤 愛人',[{cls:'mate',html:`<img src="${portraitBust(c)}"><div class="tt">${esc(c.name)}</div>`,fn:()=>zoom(p,'affair')}])}
  // 👶 子ども
  if(p.kidList.length)group('👶 子ども',p.kidList.map(k=>({cls:'mate',html:`<img src="${portraitBust(k)}"><div class="tt">${esc(k.name)}</div>`,fn:()=>zoom(p,'kid',k)})));
  // 🐾 ペット
  if(p.petList.length)group('🐾 ペット',p.petList.map(pt=>({cls:'mate',html:`<img src="${portraitPet(pt)}"><div class="tt">${esc(pt.name)}</div>`,fn:()=>zoom(p,'pet',pt)})));
  // 💎 お宝カード
  const cols=p.items.filter(i=>i.ty==='col');
  if(cols.length)group('💎 お宝',cols.map(it=>({cls:'col',html:`<div class="ic">${ITEM_ICON[it.c]||'💎'}</div><div class="tt">${esc(it.n)}</div>`,fn:()=>zoom(p,'item',it)})));
  // 🎁 アイテムカード（保険・使い切り）
  const its=p.items.filter(i=>i.ty!=='col');
  if(its.length)group('🎁 アイテム',its.map(it=>({cls:it.ty,html:`<div class="ic">${ITEM_ICON[it.c]||'🎁'}</div><div class="tt">${esc(it.n)}</div>`,fn:()=>zoom(p,'item',it)})));
  // 🏠 家カード
  if(p.houses.length)group('🏠 家',p.houses.map(hs=>({cls:'house',html:houseCardHtml(hs),fn:()=>zoom(p,'house',hs)})),true);
  // 📈 株券
  if(p.stocks.length)group('📈 株券',p.stocks.map(n=>({cls:'stock',html:`<div class="big">${n}</div><div class="tt">株券 ${n}</div>`,fn:()=>zoom(p,'stock',n)})));
  // 📜 約束手形
  if(p.notes)group('📜 手形',[{cls:'note',html:`<div class="big">×${p.notes}</div><div class="tt">返済 ${fmt(p.notes*NOTE_BACK)}円</div>`,fn:()=>zoom(p,'note')}]);
}
const groupMap={};                                // 重なったカード（種類ごとの最新の一覧）
function openGroupPopup(label,cards){            // 同じ種類のカードを、ポップアップで全部見せる
  const grid=$('#gpGrid');grid.innerHTML='';$('#gpTitle').textContent=`${label}（${cards.length}枚）`;
  cards.forEach(c=>{
    const d=document.createElement('div');d.className='hc '+c.cls;d.innerHTML=c.html;
    d.onclick=async()=>{                         // カードの詳細を見て「閉じる」を押したら、ポップアップに戻る
      closeGroupPopup();await c.fn();
      const again=groupMap[label];if(again&&again.length>=2&&!cardOpen)openGroupPopup(label,again);
    };
    grid.appendChild(d);
  });
  $('#groupPop').classList.remove('hidden');
}
function closeGroupPopup(){$('#groupPop').classList.add('hidden')}
$('#gpClose').onclick=closeGroupPopup;$('#groupPop').onclick=e=>{if(e.target.id==='groupPop')closeGroupPopup()};
async function zoom(p,type,x){
  if(cardOpen)return;
  let o;
  if(type==='wallet'){
    const bd=breakdown(p.cash);
    o={head:'💰 財布',color:'#c98a00',title:`${fmt(p.cash)}円`,text:`<table class="tbl">${bd.map(([d,n])=>`<tr><td><img src="${billURL(d)}" width="78" style="vertical-align:middle;border-radius:4px"> ${fmt(d)}円</td><td>×${n}</td><td>${fmt(d*n)}円</td></tr>`).join('')}</table>${p.notes?`<div class="minus" style="margin-top:6px">📜 約束手形 ${p.notes}枚（返済 ${fmt(p.notes*NOTE_BACK)}円）</div>`:'<div style="margin-top:6px;color:#887">約束手形はありません</div>'}<div style="margin-top:6px">総資産（見込み）<b> ${fmt(assetsOf(p))}円</b></div>`};
  }
  else if(type==='spouse')o={head:'💍 配偶者',color:'#ff6fa5',title:esc(p.spouseInfo.name),text:`<div class="prof zoomprof">${spouseHtml(p.spouseInfo)}</div>`};
  else if(type==='lover')o={head:'💗 恋人',color:'#ff6fa5',title:esc(p.loverInfo.name),text:`<div class="prof zoomprof">${spouseHtml(p.loverInfo)}</div>`};
  else if(type==='affair')o={head:'🖤 愛人',color:'#6a4fd0',title:esc(p.affairInfo.name),text:`<div class="prof zoomprof">${spouseHtml(p.affairInfo)}</div>`};
  else if(type==='kid')o={head:'👶 子ども',color:'#ff9a3d',title:esc(x.name),text:`<div class="prof zoomprof"><img class="pimg" src="${portraitBust(x)}" alt=""><div class="pi"><b>${esc(x.name)}</b>（${x.gender==='f'?'女の子':'男の子'}）<br>今 ${Math.max(0,ageOfKey(p.pos)-x.bornAge)}歳</div></div>`};
  else if(type==='pet')o={head:'🐾 ペット',color:'#ff9a3d',title:esc(x.name),text:`<div class="prof zoomprof">${petHtml(x)}</div>`};
  else if(type==='note')o={head:'約束手形',color:'#e8454c',title:`${p.notes}枚`,text:`1枚につき ${fmt(NOTE_LOAN)}円 を借りています。<br>返すときは1枚 ${fmt(NOTE_BACK)}円（ゴールで自動返済）。<br>合計の返済額：<b class="minus">${fmt(p.notes*NOTE_BACK)}円</b>`};
  else if(type==='job'){
    const j=p.job,r=RANK_UP[j.n],ranked=p.jobRank&&r;
    const side=(label,name,sal,on,img)=>`<div class="rk ${on?'on':'off'}"><div class="rkh">${label}</div><img src="${img}" width="86"><div class="rkn">${esc(name)}</div><div class="rks">給料 ${fmt(sal)}円</div></div>`;
    o={head:'職業カード',color:j.deck==='s'?'#c98a00':'#3f8cff',title:esc(rankName(p)),
      text:`<div class="rkrow">${side('ランクアップ前',j.n,j.sal,!ranked,portrait(j,p,0))}${r?`<div class="rkarr">▶</div>${side('ランクアップ後',r[0],Math.round(j.sal*r[1]),ranked,portrait(j,p,1))}`:''}</div>
        ${r?`<small>昇進のマス（29・68・91）に止まるか通過すると、ランクアップ！ 給料×${r[1]}。ランクアップ済みなら昇進ボーナス（給料1回分）</small><br>`:''}
        ${p.jobless?`<b class="minus">🥲 失業中：次の${p.jobless}回の給料日は、失業手当（給料の30%）だけ</b><br>`:''}今の給料 ${fmt(salaryOf(p))}円（昇進マーカー×${p.promo}）<br>特殊能力：${esc(j.abt)}<br><small>${esc(j.look)}</small>`};
  }
  else if(type==='ticket')o={head:'🎟 宝くじ',color:'#e6a800',title:`${x}番`,text:`抽選会（マス44・97・132）のルーレットで、<br>数字が一致すれば当たり！ もう一度回して等級が決まります（1等 ${fmt(LOT_FIRST)}円・2等 ${fmt(LOT_SECOND)}円・3等 ${fmt(LOT_THIRD)}円）。となり合う数字は前後賞 ${fmt(LOT_SIDE)}円`};
  else if(type==='item'){
    o={head:{ins:'アイテム（保険）',use:'アイテム（使い切り）',col:'お宝（コレクション）'}[x.ty],color:{ins:'#3f8cff',use:'#8e6bff',col:'#c98a00'}[x.ty],title:`${ITEM_ICON[x.c]||''} ${esc(x.n)}`,text:`${esc(x.eff)}<br>価値：${esc(x.v)}`};
  }
  else if(type==='house')o={head:'家カード',color:'#c98a00',title:esc(x.n),text:`<img src="${housePortrait(x)}" width="130" alt=""><br>購入価格 ${fmt(x.price)}円<br>ゴールでの売却額：${esc(x.sellt)}<br><small>${esc(x.look)}</small>`};
  else o={head:'株券',color:'#2fb36f',title:`株券 ${x}`,text:'誰かがこの数字を出すたび、配当 5,000円。<br>ゴールで 10,000円 で買い取られます。'};
  const actions=[];                                                           // [ボタン名, 実行する処理]
  const canUse=type==='item'&&G.awaiting===p&&!p.cpu&&usableItems(p).includes(x.c);
  if(canUse)actions.push(['使う',async()=>{if(G.awaiting!==p)return;if(NET.on&&!NET.isHost)NET.send({t:'useItem',c:x.c});else await useItem(p,x.c)}]);
  if((type==='wallet'||type==='note')&&p.notes>0){                            // 途中でも精算できる
    const can=Math.min(p.notes,Math.floor(p.cash/NOTE_BACK));
    const doRepay=n=>async()=>{if(NET.on&&!NET.isHost)NET.send({t:'repay',n});else await repayNotes(p,n)};
    if(can>=1)actions.push([`手形を1枚返す（${fmt(NOTE_BACK)}円）`,doRepay(1)]);
    if(can>=2)actions.push([`返せるだけ返す（${can}枚＝${fmt(can*NOTE_BACK)}円）`,doRepay(can)]);
    if(can<1)o.text+=`<div class="minus" style="margin-top:6px">現金が足りないので、まだ返せません（1枚 ${fmt(NOTE_BACK)}円）</div>`;
  }
  actions.push(['閉じる',async()=>{}]);
  const i=await cardLocal(Object.assign(o,{btns:actions.map(a=>a[0]),cpu:false,col:actions.length>2}),p);
  await actions[i][1]();
}

/* ---------- 結果 ---------- */
function drawChart(cv,players,key,yMin,yMax,fmtY){
  const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,L=46,R=10,T=10,B=24;
  ctx.clearRect(0,0,W,H);ctx.fillStyle='#fffdf7';ctx.fillRect(0,0,W,H);
  const maxAge=Math.max(80,...players.map(p=>Math.max(0,...(G.hist[p.id]||[]).map(x=>x.a))));
  const X=a=>L+(W-L-R)*a/maxAge,Y=v=>T+(H-T-B)*(1-(v-yMin)/(yMax-yMin||1));
  ctx.font='11px sans-serif';ctx.textBaseline='middle';ctx.lineWidth=1;
  for(let i=0;i<=4;i++){const v=yMin+(yMax-yMin)*i/4,y=Y(v);ctx.strokeStyle='#e8e2d4';ctx.beginPath();ctx.moveTo(L,y);ctx.lineTo(W-R,y);ctx.stroke();ctx.fillStyle='#887';ctx.textAlign='right';ctx.fillText(fmtY(v),L-4,y)}
  ctx.textAlign='center';ctx.textBaseline='top';
  for(let a=0;a<=maxAge;a+=20){ctx.fillStyle='#887';ctx.fillText(a+'歳',X(a),H-B+5);ctx.strokeStyle='#eee';ctx.beginPath();ctx.moveTo(X(a),T);ctx.lineTo(X(a),H-B);ctx.stroke()}
  players.forEach(p=>{
    const hs=G.hist[p.id]||[];if(!hs.length)return;
    ctx.strokeStyle=hex(p.color);ctx.fillStyle=hex(p.color);ctx.lineWidth=2.6;ctx.lineJoin='round';ctx.beginPath();
    hs.forEach((x,i)=>{const px=X(x.a),py=Y(x[key]);i?ctx.lineTo(px,py):ctx.moveTo(px,py)});ctx.stroke();
    const e=hs[hs.length-1];ctx.beginPath();ctx.arc(X(e.a),Y(e[key]),4,0,7);ctx.fill();
  });
}
V.results=async()=>{
  Cam.rouletteView=false;
  const r=[...G.players].sort((a,b)=>b.final-a.final);
  Sound.fanfare();
  const medal=['🥇','🥈','🥉'];
  const lastH=p=>{const h=G.hist&&G.hist[p.id];return h&&h.length?h[h.length-1].h:0};
  const rows=r.map((p,i)=>`<tr><td>${medal[i]||(i+1)+'位'}</td><td><span style="color:${hex(p.color)}">●</span> ${esc(p.name)}${p.cpu?'🤖':''}${p.left?'（退出）':''}</td><td>${fmt(p.final)}円</td><td>😊${lastH(p)}</td></tr>`).join('');
  const happy=[...G.players].sort((a,b)=>lastH(b)-lastH(a))[0];
  const legend=G.players.map(p=>`<span style="color:${hex(p.color)};font-weight:800">● ${esc(p.name)}</span>`).join('　');
  const det=r.map(p=>`<details style="text-align:left;font-size:.8rem"><summary>${esc(p.name)} の内訳</summary><table class="tbl">${p.report.map(x=>`<tr><td>${esc(x[0])}</td><td class="${x[1]<0?'minus':''}">${fmt(x[1])}円</td></tr>`).join('')}${p.bonusTotal?`<tr><td>ボーナスルーレット合計（上がった後）</td><td>${fmt(p.bonusTotal)}円</td></tr>`:''}</table></details>`).join('');
  document.title=`LIFE ROAD 結果：優勝 ${r[0].name}`;
  window.__result={winner:r[0].name,ranking:r.map(p=>[p.name,p.final])};
  if(AUTO)return;
  const detail=async()=>{                                   // くわしい結果（表とグラフ）。閉じると表彰台に戻る
    const pr=cardLocal({head:'🏆 総資産ランキング',color:'#c98a00',wide:true,title:`${esc(r[0].name)} の優勝！`,text:`<table class="tbl"><tr><th>順位</th><th>名前</th><th>総資産</th><th>幸福度</th></tr>${rows}</table>
      <div style="margin:6px 0 2px">😊 いちばん幸せだったのは <b>${esc(happy.name)}</b>（${lastH(happy)}）</div>
      <div class="chartwrap"><b>😊 幸福度の推移</b><canvas id="chH" width="520" height="220"></canvas></div>
      <div class="chartwrap"><b>💰 総資産の推移</b><canvas id="chW" width="520" height="220"></canvas></div>
      <div style="font-size:.78rem;margin:4px 0">${legend}</div>${det}`,btns:['表彰台にもどる'],cpu:false},null);
    setTimeout(()=>{
      const cvH=$('#chH'),cvW=$('#chW');if(!cvH||!cvW)return;
      drawChart(cvH,G.players,'h',0,100,v=>Math.round(v));
      const mx=Math.max(100000,...G.players.map(p=>Math.max(...(G.hist[p.id]||[{w:0}]).map(x=>x.w))));
      const mn=Math.min(0,...G.players.map(p=>Math.min(...(G.hist[p.id]||[{w:0}]).map(x=>x.w))));
      drawChart(cvW,G.players,'w',mn,mx,v=>Math.round(v/10000)+'万');
    },60);
    await pr;
  };
  // 表彰台へカメラを移す（ポップアップではなく、3Dの場面で発表）
  if(cardCloseFn)cardCloseFn();closeGroupPopup();
  if(Cam.is2D){Cam.set2D(false)}
  ['#left','#hudR','#actions','#hand','#tools','#testPanel','#spinBtn','#roulLabel'].forEach(q=>{const e=$(q);if(e)e.classList.add('hidden')});
  const pd=buildPodium(r);Cam.heaven=1;
  $('#mbar').classList.add('hidden');document.body.classList.remove('m-left','m-hud','m-tools');
  Cam.title=false;Cam.followObj={position:pd.base.clone().add(new V3(pd.cx,1.9,0))};Cam.followEl=.2;Cam.userAz=0;
  const fit=()=>{Cam.followDist=Math.max(13.5,pd.half*1.06/(Math.tan(Math.PI/8)*aspect()))};fit();addEventListener('resize',fit);   // 縦長の画面でも、端の人が見切れない距離まで引く
  V.banner(`🏆 優勝：${r[0].name}！`);
  const myRank=NET.on?r.findIndex(p=>p.id===NET.myPid):0,canPhoto=myRank>=0&&myRank<3;
  const bar=$('#podiumBar');bar.classList.remove('hidden');
  bar.innerHTML=`<div class="pdt">🏆 ${esc(r[0].name)} の優勝！${NET.on&&myRank>=0?`　あなたは ${myRank+1}位`:''}</div><div class="pdb">${canPhoto?'<button id="pdPhoto" class="pink">📸 記念撮影</button>':''}<button id="pdDetail">📊 くわしい結果</button><button id="pdShare" class="green">🔗 結果をシェア</button><button id="pdAgain" class="alt">もう一度遊ぶ</button></div>`;
  $('#pdDetail').onclick=()=>{if(!cardOpen)detail()};
  $('#pdShare').onclick=()=>{if(!cardOpen)shareResults(r)};      // 表彰台と結果の画像（保存ボタンつき）と、リンクのコピー
  if(canPhoto)$('#pdPhoto').onclick=async()=>{
    Sound.stamp();const fl=$('#photoFlash');fl.classList.remove('hidden');fl.style.animation='none';void fl.offsetWidth;fl.style.animation='';
    const url=podiumPhoto(`🏆 ${r.slice(0,3).map((p,k)=>`${k+1}位 ${p.name}`).join('　')}`);
    setTimeout(()=>fl.classList.add('hidden'),500);
    await cardLocal({head:'📸 記念写真',color:'#ff4f86',wide:true,title:'はい、チーズ！',text:`<div class="keep"><img class="keepsake" data-nocap="1" src="${url}" alt=""><a class="savepic">⬇ 画像を保存</a></div>`,btns:['閉じる'],cpu:false},null);
  };
  await new Promise(res=>{$('#pdAgain').onclick=res});
  location.reload();
};

/* ---------- 道具ボタン ---------- */
$('#btnIsl').onclick=()=>{                                   // 島ぜんたいを見るカメラ（高低差や池の確認用）
  Cam.island=!Cam.island;
  if(Cam.island){Cam._sv=[Cam.userDist,Cam.userEl];Cam.userDist=262;Cam.userEl=.72;if(Cam.is2D){Cam.set2D(false);$('#btn2d').textContent='🗺 2D表示'}}
  else if(Cam._sv){Cam.userDist=Cam._sv[0];Cam.userEl=Cam._sv[1]}
  $('#btnIsl').textContent=Cam.island?'🎮 戻る':'🏝 全体';Sound.click()};
$('#btn2d').onclick=()=>{Cam.set2D(!Cam.is2D);$('#btn2d').textContent=Cam.is2D?'🎥 3D表示':'🗺 2D表示';Sound.click()};
$('#btnSnd').onclick=()=>{Sound.resume();$('#btnSnd').textContent=Sound.toggle()?'🔊':'🔇'};
$('#btnSpd').onclick=()=>{if(AUTO)return;SPD=SPD>=4?1:SPD*2;$('#btnSpd').textContent=`⏩ ×${SPD}`;Sound.click()};
$('#heavenBtn').onclick=takePhoto;
$('#btnSave').onclick=()=>{if(typeof pauseGame==='function')pauseGame()};
$('#btnLog').onclick=()=>{logOn=!logOn;$('#logBox').classList.toggle('hidden',!logOn)};

/* ---------- タイトル画面 ---------- */
let avCb=null;
function loadMe(){
  try{const s=JSON.parse(localStorage.getItem('liferoad_me')||'null');if(s){const a=cleanAv(s,0);a.name=String(s.name||'あなた').slice(0,8);return a}}catch(e){}
  const g='mf'[rnd(2)];return{name:'あなた',gender:g,cloth:CLOTH_COLS[rnd(CLOTH_COLS.length)],car:CAR_COLS[rnd(CAR_COLS.length)],skin:SKIN_COLS[1],hair:HAIR_COLS[rnd(4)],style:DEF_STYLE[g]};
}
function saveMe(){try{localStorage.setItem('liferoad_me',JSON.stringify(AV[0]))}catch(e){}}
let avTab='face';
function renderAvatarEditor(){
  const av=AV[0];
  $('#avTabs').querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b.dataset.t===avTab);b.onclick=()=>{avTab=b.dataset.t;Sound.click();renderAvatarEditor()}});
  document.querySelectorAll('.avpane').forEach(e=>e.classList.toggle('hidden',e.dataset.t!==avTab));
  $('#avGender').innerHTML=GENDERS.map(g=>`<button data-g="${g[0]}" class="${av.gender===g[0]?'pink':'alt'}">${g[1]}</button>`).join('');
  $('#avGender').querySelectorAll('button').forEach(b=>b.onclick=()=>{av.gender=b.dataset.g;av.style=DEF_STYLE[av.gender];renderAvatarEditor()});
  $('#avStyle').innerHTML=HAIR_STYLES.map(g=>`<button data-g="${g[0]}" class="${av.style===g[0]?'pink':'alt'}">${g[1]}</button>`).join('');
  $('#avStyle').querySelectorAll('button').forEach(b=>b.onclick=()=>{av.style=b.dataset.g;renderAvatarEditor()});
  [['swSkin',SKIN_COLS,'skin'],['swHair',HAIR_COLS,'hair']].forEach(([id,cols,key])=>{$('#'+id).innerHTML=cols.map(c=>`<span data-c="${c}" class="${av[key]===c?'sel':''}" style="background:${hex(c)}"></span>`).join('');
    $('#'+id).querySelectorAll('span').forEach(e=>e.onclick=()=>{av[key]=+e.dataset.c;renderAvatarEditor()})});
  $('#swCloth').innerHTML=CLOTH_COLS.map(c=>`<span data-c="${c}" class="${av.cloth===c?'sel':''}" style="background:${hex(c)}"></span>`).join('');
  $('#swCar').innerHTML=CAR_COLS.map(c=>`<span data-c="${c}" class="${av.car===c?'sel':''}" style="background:${hex(c)}"></span>`).join('');
  $('#swCloth').querySelectorAll('span').forEach(e=>e.onclick=()=>{av.cloth=+e.dataset.c;renderAvatarEditor()});
  $('#swCar').querySelectorAll('span').forEach(e=>e.onclick=()=>{av.car=+e.dataset.c;renderAvatarEditor()});
  $('#avPrev').src=renderAvatar(av);
}
function refreshAvIcon(){$('#avIconImg').src=renderAvatar(AV[0]);$('#avIconName').textContent=AV[0].name}
function openAvatar(cb){avCb=cb;$('#avName').value=AV[0].name;renderAvatarEditor();$('#avModal').classList.remove('hidden')}
function closeAvatar(){
  AV[0].name=($('#avName').value.trim()||'あなた').slice(0,8);saveMe();
  $('#avModal').classList.add('hidden');refreshAvIcon();
  const cb=avCb;avCb=null;if(cb)cb();
}
function buildTitle(){                                   // 保存済みのアバターを読み込む（なければランダム）
  AV[0]=loadMe();
  $('#avIcon').onclick=()=>openAvatar(null);$('#avDone').onclick=closeAvatar;
  refreshAvIcon();
}
/* ---------- スマホ（iPhone・Android）向け：画面を消さない・拡大や引っぱり更新をおさえる・もどったら音を復帰 ---------- */
let wakeLock=null;
async function keepAwake(){try{if('wakeLock' in navigator&&!document.hidden&&!wakeLock){wakeLock=await navigator.wakeLock.request('screen');wakeLock.addEventListener('release',()=>{wakeLock=null})}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){try{Sound.resume()}catch(e){}if(G.players&&G.players.length)keepAwake()}});
window.addEventListener('pageshow',()=>{try{Sound.resume()}catch(e){}});
['gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,e=>e.preventDefault()));       // iPhone：ふたつ指で、ページごと拡大されないように
document.addEventListener('dblclick',e=>{if(!(e.target.closest&&e.target.closest('input,textarea')))e.preventDefault()},{passive:false});
function enterGameUI(){
  keepAwake();
  $('#titleScr').classList.add('hidden');
  ['#tools','#left','#hudR','#actions','#hand','#mbar','#chatFloat'].forEach(s=>$(s).classList.remove('hidden'));
  $('#chatBtn').classList.toggle('hidden',!NET.on);
  if(NET.on)$('#btnSpd').classList.add('hidden');
  $('#btnSave').classList.toggle('hidden',!NET.on);
  if(NET.on&&TestMode.on)initTestPanel();
  G.players.forEach(p=>makeCar(p));
  layoutAll();G.players.forEach(p=>cars[p.id].g.position.copy(cars[p.id].target));
  V.setCamDefault();Cam.userAz=.6;
  G.players.forEach(p=>p.maxCh=0);
}
async function startGame(list,save){
  Sound.resume();
  setupGame(list);if(save)loadState(save.state);enterGameUI();
  if(save){await rebuildHouses(save.houseLog);G.players.forEach(p=>p.maxCh=chapterLabel(p.pos))}
  V.hud();V.banner(save?'▶ 続きから再開！':'LIFE ROAD スタート！');
  await sleep(1200);
  if(save)for(const p of G.players)if(p.chased&&!p.finished)await V.thugsArrive(p);     // 取り立て屋も元どおり
  await playGame();
}
window.addEventListener('load',()=>{
  buildTitle();
  try{initWorld()}catch(e){
    $('#sub').innerHTML='⚠ このブラウザでは3D(WebGL)を使えません。別のブラウザでお試しください。<br><small>'+esc(e.message)+'</small>';
    console.error(e);return;
  }
  if(/^#r=/.test(location.hash)&&!AUTO)showSharedResult();
  if(AUTO){
    const n=+((location.search.match(/n=(\d)/)||[])[1]||4);
    startGame(Array.from({length:n},(_,i)=>({name:'CPU'+(i+1),cpu:true,color:CAR_COLS[i],cloth:defAv(i).cloth,gender:defAv(i).gender})));
  }
});
