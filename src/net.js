// ===== オンライン対戦（PeerJS / WebRTC P2P・ルームコード方式）=====
// ホストがゲーム進行（rules.js）をすべて実行し、参加者の画面には「表示イベント」と「状態スナップショット」を配信する。
// 参加者は自分の番の入力（カードの選択・ルーレット・アイテム使用）だけをホストへ送る。
// 直接つなぐとき（P2P）の設定。TURN（中継）を自分で用意できる場合は TURN_SERVERS に足す
//  例：{urls:'turn:xxx.metered.live:443?transport=tcp',username:'…',credential:'…'}
const TURN_SERVERS=[];
const ICE={iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:'stun:global.stun.twilio.com:3478'},{urls:'stun:stun.cloudflare.com:3478'},...TURN_SERVERS]};
const FORCE_RELAY=/[?&]relay=1/.test(location.search);       // テスト用：直接つながず、必ず中継を使う
const NET={on:false,isHost:false,peer:null,code:'',conns:[],slots:[],nSlots:4,myPid:0,rid:1,pend:{},hostConn:null,started:false,name:'あなた',cids:[],away:{},outbox:[],shown:new Set()};
NET.send=m=>{if(NET.hostConn&&NET.hostConn.open)NET.hostConn.send(m);else if(NET.started&&!NET.isHost&&m&&(m.t==='cardAns'||m.t==='spinGo'))NET.outbox.push(m)};   // 切れている間の答えは、もどったときに送る
const bc=m=>{if(!(NET.on&&NET.isHost))return;NET.conns.forEach(c=>{if(c.conn.open)c.conn.send(m)})};
const sendTo=(c,m)=>{if(c&&c.conn.open)c.conn.send(m)};
const connOf=pid=>NET.conns.find(c=>c.pid===pid);
const isRemote=p=>NET.on&&NET.isHost&&p&&!p.cpu&&p.id!==NET.myPid;
const pidOf=x=>x==='bank'?'bank':x.id;
const unPid=x=>x==='bank'?'bank':G.players[x];

/* ---------- ホスト：表示イベントの配信（V.* をラップ） ---------- */
(function hostWrap(){
  const ev=(name,ser)=>{const o=V[name];V[name]=(...a)=>{bc({t:'ev',n:name,a:ser?ser(...a):a});return o(...a)}};
  ev('toast');ev('log');ev('banner');
  ev('step',(p,k)=>[p.id,k]);
  ev('bills',(f,t,amt)=>[pidOf(f),pidOf(t),amt]);
  ev('flash');ev('bubble');ev('bubbleOff');
  ev('confetti',at=>[typeof at==='string'?at:null]);
  ev('buildHouse',(p,h)=>[p.id,h]);
  ev('weddingScene',(p,sp,g)=>[p.id,sp?{name:sp.name,gender:sp.gender,cloth:sp.cloth,hair:sp.hair,skin:sp.skin,style:sp.style}:null,g]);ev('weddingSkip');
  ev('upgradeCar',p=>[p.id]);ev('finishCar',p=>[p.id]);ev('turnIntro',(p,l)=>[p.id,l]);ev('garagara',(p,sq,r,hit,gr)=>[p.id,sq,r,hit,gr]);ev('policeDispatch',(p,d)=>[p.id,d]);ev('policeLeave',(p,d)=>[p.id,d]);ev('policeTake',(p,d)=>[p.id,d]);ev('release',p=>[p.id]);ev('thugsArrive',p=>[p.id]);ev('thugsLeave',p=>[p.id]);
  // 状態スナップショット（hud が呼ばれるたびに、まとめて1回だけ送る）
  const hud=V.hud;let pending=false;
  V.hud=()=>{
    hud();
    if(!(NET.on&&NET.isHost)||pending)return;
    pending=true;setTimeout(()=>{pending=false;sendSnap()},25);
  };
  // 効果音（ルール側で鳴らすものだけ参加者にも鳴らす）
  ['good','bad','stamp','stopSq','fanfare'].forEach(n=>{const o=Sound[n];Sound[n]=()=>{bc({t:'snd',n});o()}});
  // ルーレット：入力待ち→演出を全員に配信
  const wait=V.waitSpin;
  V.waitSpin=(p,purpose,phase)=>{
    if(!isRemote(p))return wait(p,purpose,phase);
    return new Promise(res=>{
      const rid=NET.rid++,msg={t:'spinWait',rid,pur:purpose,phase};NET.pend[rid]={res,pid:p.id,kind:'spin',msg};
      sendTo(connOf(p.id),msg);
      V.toast(phase==='stop'?`${p.name} がストップを狙っています…`:`${p.name} がルーレットを回します…`);
    });
  };
  ev('rouletteStart');ev('rouletteStop');
  const results=V.results;V.results=async()=>{if(NET.on&&NET.isHost)clearSave();sendSnap();bc({t:'results',hist:G.hist});await results()};
  // カード：本人にだけボタンを出し、他の人は観戦表示
  const clean=(o)=>{const c={...o};delete c.sq;delete c.cpu;delete c.pick;return c};
  V.card=(o,p)=>{
    if(!(NET.on&&NET.isHost))return cardLocal(o,p);
    const pid=p?p.id:-1;
    if(!isRemote(p)){
      bc({t:'card',o:{...clean(o),spec:true},pid});
      return cardLocal(o,p).then(i=>{bc({t:'cardClose'});return i});
    }
    return new Promise(res=>{
      const rid=NET.rid++;
      const msg={t:'card',o:clean(o),pid,rid};NET.pend[rid]={res,pid,kind:'card',pick:o.pick||0,msg};
      NET.conns.forEach(c=>{if(c.pid===pid)sendTo(c,msg);else sendTo(c,{t:'card',o:{...clean(o),spec:true},pid})});
      cardLocal({...clean(o),spec:true},p);          // ホスト自身も観戦
    });
  };
})();
function sendSnap(){bc({t:'snap',cur:G.cur,turn:G.turnNo,aw:G.awaiting?G.awaiting.id:-1,p:G.players})}
function resolvePend(rid,val){
  const q=NET.pend[rid];if(!q)return;delete NET.pend[rid];
  if(q.kind==='card'){if(cardCloseFn)cardCloseFn();bc({t:'cardClose'})}
  q.res(val);
}

/* ---------- セーブ（ホストの端末に保存）・中断・続きから ---------- */
const SAVE_KEY='liferoad_save';
function autoSave(paused){
  if(!(NET.on&&NET.isHost)||AUTO||!NET.startList)return;
  try{localStorage.setItem(SAVE_KEY,JSON.stringify({v:1,at:Date.now(),list:NET.startList,houseLog,state:saveState(),code:NET.code,paused:!!paused}))}catch(e){console.warn('save',e)}
}
function readSave(){try{const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');return s&&s.v===1&&s.state&&s.list?s:null}catch(e){return null}}
function clearSave(){try{localStorage.removeItem(SAVE_KEY)}catch(e){}}
function pauseGame(){                                        // 💾中断：だれが押しても、全員に反映される（セーブはホストの端末）
  if(!NET.on)return;
  const msg=NET.isHost?'ゲームをセーブして中断しますか？\n全員の画面が中断されます。\n（この番のはじめから再開できます。最初の画面の「続きから」で、もう一度ルームを作ってください）':'ゲームを中断しますか？\n全員の画面が中断され、ホストがセーブします。';
  if(!confirm(msg))return;
  if(NET.isHost)doPause(G.players[NET.myPid]?G.players[NET.myPid].name:'ホスト');else NET.send({t:'pause'});
}
function doPause(by){                                         // ホスト：セーブして、全員に知らせる
  if(!(NET.on&&NET.isHost)||NET.pausing)return;NET.pausing=true;
  autoSave(true);bc({t:'paused',by});
  const mine=G.players[NET.myPid]&&G.players[NET.myPid].name;
  if(by===mine)setTimeout(()=>location.reload(),400);
  else cardLocal({head:'💾 中断',color:'#3f8cff',title:`${by} がゲームを中断しました`,text:'セーブしました。続きは最初の画面の「続きから」で再開できます。',btns:['最初に戻る']},null).then(()=>location.reload());
}
const saveMembers=sv=>sv.state.players.filter(p=>!p.left).map(p=>p.name);
function refreshResumeBtn(){
  const sv=readSave(),box=$ol('olResumeBox');if(!box)return;
  box.classList.toggle('hidden',!sv);if(!sv)return;
  const d=new Date(sv.at),pad=n=>String(n).padStart(2,'0');
  $ol('olResumeInfo').textContent=`${d.getMonth()+1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())} のセーブ・${sv.state.turnNo}ターン目・${saveMembers(sv).join('／')}`;
}
/* ---------- ホスト：参加者からの入力 ---------- */
function hostRecv(c,m){
  if(!m||typeof m!=='object')return;
  if(m.t==='join'){
    if(c.slot)return;                                        // この接続はもう参加済み（二重の参加は無視）
    if(NET.started){if(!hostRejoin(c,m.cid,m.name))c.conn.send({t:'full',why:hostSeatMsg()});return}
    c.cid=typeof m.cid==='string'?m.cid.slice(0,40):'';
    if(c.cid)NET.conns.filter(x=>x!==c&&x.cid===c.cid).forEach(x=>{hostLeft(x);try{x.conn.close()}catch(e){}});   // 同じ端末からの古い接続が残っていたら、入れ替える（同じ人が増えないように）
    let i=NET.slots.findIndex((s,k)=>k>0&&s.kind==='open');
    if(i<0){if(NET.slots.length>=6){c.conn.send({t:'full',why:'ルームが満員です（最大6人）'});return}i=NET.slots.length;NET.slots.push({kind:'open'})}
    const av=cleanAv(m.av,i),taken=new Set(NET.slots.filter(x=>x.av).map(x=>x.av.car));
    if(taken.has(av.car))av.car=CAR_COLS.find(c=>!taken.has(c));       // 車の色が重なったら空いている色に
    c.slot=i;NET.slots[i]={kind:'human',name:String(m.name||'ゲスト').slice(0,8),av,ready:false,relay:!!c.conn.relay};
    c.conn.send({t:'welcome',slot:i});lobbyUpdate();return;
  }
  if(m.t==='ready'&&!NET.started&&c.slot&&NET.slots[c.slot]){NET.slots[c.slot].ready=!!m.v;lobbyUpdate();return}
  if(m.t==='avatar'&&!NET.started&&c.slot&&NET.slots[c.slot]){const sl=NET.slots[c.slot];sl.name=String(m.name||sl.name).slice(0,8);sl.av=uniqueAv(cleanAv(m.av,c.slot),c.slot);lobbyUpdate();return}
  if(m.t==='rejoin'){if(NET.started&&c.pid===undefined&&!hostRejoin(c,m.cid,m.name))c.conn.send({t:'full',why:hostSeatMsg()});return}
  if(!NET.started||c.pid===undefined)return;
  if(m.t==='weddingSkip'){if(c.pid===Wed.owner)V.weddingSkip();return}
  if(m.t==='test'){if(TestMode.on&&c.pid!==undefined&&!G.over&&m&&typeof m.op==='string')testExec(m.op,m.a,c.pid);return}
  if(m.t==='pause'){doPause(G.players[c.pid]?G.players[c.pid].name:'だれか');return}
  if(m.t==='chat'){const x=String(m.x||'').trim().slice(0,30);if(x){bc({t:'chat',pid:c.pid,x});showChat(c.pid,x)}return}
  if(m.t==='cardAns'){const q=NET.pend[m.rid];if(q&&q.pid===c.pid&&q.kind==='card')resolvePend(m.rid,+m.i||0)}
  else if(m.t==='spinGo'){const q=NET.pend[m.rid];if(q&&q.pid===c.pid&&q.kind==='spin')resolvePend(m.rid)}
  else if(m.t==='repay'){const p=G.players[c.pid];if(p&&!p.finished)repayNotes(p,Math.max(1,Math.min(6,+m.n||1)))}
  else if(m.t==='useItem'){
    const p=G.players[c.pid];
    if(p&&G.awaiting===p&&typeof m.c==='string'&&usableItems(p).includes(m.c))useItem(p,m.c);
  }
}
function hostLeft(c){
  if(!NET.started){
    NET.conns=NET.conns.filter(x=>x!==c);
    if(c.slot){NET.slots[c.slot]={kind:'open',name:''};c.slot=0}      // 席を空ける（あとから同じ切断の通知が来ても、もう一度は空けない）
    lobbyUpdate();return;
  }
  if(c.pid===undefined)return;
  const pid=c.pid;c.pid=undefined;NET.conns=NET.conns.filter(x=>x!==c);
  if(connOf(pid))return;                                     // もう新しい接続でもどっている
  const p=G.players[pid];if(!p||p.left||G.over)return;
  p.away=true;clearTimeout(NET.away[pid]);NET.away[pid]=setTimeout(()=>retirePlayer(pid),AWAY_MS);   // しばらく席を残して、もどってくるのを待つ
  V.toast(`${p.name} の接続が切れました（${AWAY_MS/60000}分以内ならもどれます）`);V.log(`${p.name} の接続が切れた`);
  V.hud();
}
const AWAY_MS=180000;                                        // 切れてから、この時間もどらなければ退出あつかい
function retirePlayer(pid){
  delete NET.away[pid];
  const p=G.players[pid];if(!p||p.left||G.over||connOf(pid))return;
  p.left=true;p.away=false;p.finished=true;
  if(!p.settled){p.settled=true;p.final=assetsOf(p);p.report.push(['退出時の総資産（見込み）',p.final])}
  V.toast(`${p.name} が退出しました`);V.log(`${p.name} が退出`);
  for(const rid in NET.pend){const q=NET.pend[rid];if(q.pid===pid)resolvePend(rid,q.pick)}
  V.hud();
}
function hostSeatMsg(){                                     // 入れる席がないときの案内：どの名前の席があいているか
  const names=G.players.filter(q=>!q.cpu&&!q.left&&q.id!==NET.myPid).map(q=>q.name);
  return G.over?'このゲームはもう終わっています':names.length?`もどれる席が見つかりませんでした。ゲームのはじめと同じ名前で入ってください（席：${names.join('・')}）`:'もどれる席がありません（退出あつかいになったか、CPUだけの席です）'}
function hostRejoin(c,cid,name){                             // 切れた人が、同じ席にもどってくる
  cid=typeof cid==='string'?cid.slice(0,40):'';
  let pid=cid?NET.cids.indexOf(cid):-1;
  const nm=typeof name==='string'?name.slice(0,8):'';
  const humans=G.players.filter(q=>!q.cpu&&!q.left&&q.id!==NET.myPid);                 // ホスト本人とCPUの席には、番号では入れない
  if(pid<0&&nm)pid=(humans.find(q=>q.away&&!connOf(q.id)&&q.name===nm)||{id:-1}).id;   // 番号や招待リンク・別の端末から入ってきたとき：切れている人と同じ名前なら、その席にもどす
  if(pid<0){const gone=humans.filter(q=>q.away&&!connOf(q.id));if(gone.length===1)pid=gone[0].id}   // 名前がちがっても、切れている席がひとつだけなら、そこにもどす
  if(pid<0&&nm)pid=(humans.find(q=>q.name===nm)||{id:-1}).id;                          // ホストがまだ切れたのに気づいていなくても、同じ名前の人なら、その席に入れかわる
  const p=G.players[pid];
  if(pid<0||!p||p.left||G.over||c.pid!==undefined)return false;
  const stale=NET.conns.filter(x=>x!==c&&x.pid===pid);     // 古い接続が残っていたら外す
  stale.forEach(x=>{x.pid=undefined;try{x.conn.close()}catch(e){}});NET.conns=NET.conns.filter(x=>!stale.includes(x));
  clearTimeout(NET.away[pid]);delete NET.away[pid];p.away=false;
  c.pid=pid;c.cid=cid;NET.cids[pid]=cid;if(!NET.conns.includes(c))NET.conns.push(c);
  sendTo(c,{t:'start',list:NET.startList,you:pid,houseLog,resume:true,rejoin:true,test:!!NET.test});
  sendSnap();
  for(const rid in NET.pend){const q=NET.pend[rid];if(q.pid===pid&&q.msg)sendTo(c,q.msg)}   // 待っていたカードやルーレットを、もう一度送る
  V.toast(`${p.name} がもどってきました`);V.log(`${p.name} がもどった`);V.hud();
  return true;
}

/* ---------- ロビー ---------- */
const $ol=id=>$('#'+id);
function olMsg(t){$ol('olMsg').textContent=t||''}
const avCache={};
const avThumb=av=>{const k=[av.gender,av.cloth,av.car,av.skin,av.hair,av.style,JSON.stringify(av.av3||0)].join('|');return avCache[k]||(avCache[k]=renderAvatar(av))};
function uniqueAv(av,i){                                   // 車の色が他の人と重なったら空いている色に
  const taken=new Set(NET.slots.map((x,k)=>x.kind!=='open'&&k!==i&&x.av?x.av.car:null));
  if(taken.has(av.car))av.car=CAR_COLS.find(c=>!taken.has(c));
  return av;
}
function renderLobby(slots,me,isHost){
  const joined=slots.filter(s=>s.kind!=='open'),ready=joined.filter(s=>s.ready).length;
  const rs=NET.resume?saveMembers(NET.resume):null;
  const need=rs?rs.length:NET.test?1:2,allOk=joined.length>=need&&ready===joined.length&&(!rs||joined.length===need);
  $ol('lbCode').textContent=NET.code;
  $ol('lbTestWrap').classList.toggle('hidden',!isHost);
  $ol('lbMembers').innerHTML=slots.map((s,i)=>s.kind==='open'?'':
    `<div class="mem ${i===me?'me':''}"><img src="${avThumb(s.av)}" width="64" height="45" alt=""><div><b>${esc(s.name)}</b><small>${s.kind==='host'?'ホスト':'参加者'}${i===me?'（あなた）':''}${s.relay?' ・🔁中継':''}</small></div><span class="st ${s.ready?'ok':''}">${s.ready?'OK ✅':'待機中'}</span></div>`).join('');
  const mine=slots[me]||{};
  const rb=$ol('lbReady');rb.textContent=mine.ready?'↩ OKを取り消す':'✅ OK';rb.className=mine.ready?'alt':'green';
  const st=$ol('lbStart');
  if(isHost){
    st.classList.remove('hidden');st.disabled=!allOk;
    st.textContent=rs&&joined.length!==need?`続きから：${need}人そろうと始められます（今 ${joined.length}人）`:joined.length<need?'2人以上で始められます':allOk?(NET.test&&joined.length===1?'🧪 1人でテスト開始':'🚀 スタート！'):`全員がOKになるとスタート（OK ${ready}/${joined.length}）`;
    $ol('lbMsg').textContent=rs?`▶ 続きから：${rs.join('・')} の${need}人で再開します。同じ名前の人が、その続きを引きつぎます。`:`参加者 ${joined.length}人（最大6人）。コードか招待リンクを友だちに送ってください。`;
  }else{
    st.classList.add('hidden');
    $ol('lbMsg').textContent=allOk?'全員OK！ ホストがスタートするのを待っています…':`ホストのスタートを待っています…（OK ${ready}/${joined.length}）`;
  }
}
function lobbyUpdate(){
  if(!NET.isHost)return;
  renderLobby(NET.slots,0,true);
  const lob={t:'lobby',slots:NET.slots};NET.conns.forEach(c=>{if(c.slot)sendTo(c,{...lob,me:c.slot})});
}
function showLobby(){
  $('#homeBox').classList.add('hidden');$('#avIcon').classList.add('hidden');$('#lobbyBox').classList.remove('hidden');
  $ol('lbCode').textContent=NET.code;
}
async function copyText(t,btn,label){
  try{await navigator.clipboard.writeText(t)}catch(e){const ta=document.createElement('textarea');ta.value=t;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy')}catch(_){}ta.remove()}
  const old=btn.textContent;btn.textContent='✅ コピーしました！';setTimeout(()=>btn.textContent=old,1600);
}
const inviteLink=()=>location.href.split(/[?#]/)[0]+'?room='+NET.code;
function openPeer(id){
  return new Promise((res,rej)=>{
    let p;try{p=id?new Peer(id,{config:ICE,debug:0}):new Peer(undefined,{config:ICE,debug:0})}catch(e){rej(e);return}
    p.on('open',()=>res(p));p.on('error',e=>rej(e));
  });
}
async function hostRoom(resume){
  NET.resume=resume||null;
  if(typeof Peer==='undefined'){olMsg('通信ライブラリ(PeerJS)を読み込めませんでした。ネット接続を確認してください。');return}
  NET.name=AV[0].name;
  olMsg('ルームを作っています…');
  let peer=null,code='';
  const old=resume&&resume.code&&!resume.paused&&/^\d{6}$/.test(resume.code||'')?resume.code:'';       // ホストが抜けたあとの再開：前と同じルーム番号を、もう一度とる
  for(let t=0;t<(old?8:6)&&!peer;t++){
    code=old&&t<7?old:String(100000+rnd(900000));
    try{peer=await openPeer('liferoad-'+code)}catch(e){if(e.type!=='unavailable-id'){olMsg('サーバーに接続できませんでした：'+(e.type||e.message));return}if(old&&t<7){olMsg('前のルームの片づけを待っています…');await sleep(3000)}}
  }
  if(!peer){olMsg('ルームを作れませんでした。もう一度お試しください。');return}
  NET.peer=peer;NET.code=code;NET.isHost=true;NET.on=false;NET.started=false;NET.myPid=0;NET.conns=[];
  NET.slots=[{kind:'host',name:NET.name,av:cleanAv(AV[0],0),ready:false}];
  const accept=conn=>{                                       // 直接（P2P）でも中継でも、同じように受け入れる
    const c={conn,slot:0,pid:undefined};NET.conns.push(c);
    conn.on('data',m=>hostRecv(c,m));conn.on('close',()=>hostLeft(c));conn.on('error',e=>console.warn('conn error',e));
  };
  peer.on('connection',accept);
  relayHostStart(code,accept);                               // 直接つながらない人のために、中継でも待ち受ける
  peer.on('error',e=>{if(!NET.started)olMsg('通信エラー：'+(e.type||e.message));else console.warn('peer error',e)});
  peer.on('disconnected',()=>{setTimeout(()=>{try{if(!peer.destroyed&&peer.disconnected)peer.reconnect()}catch(e){}},1000)});   // 合図用サーバーから切れたら、つなぎ直す（もどってくる人を受け入れるため）
  if(resume&&resume.code&&!resume.paused){hostResumeNow();return}          // 途中で抜けたホストのもどり：待ち合わせずに、すぐ続きを始める（ほかの人は、同じルーム番号で自動で／番号を入れて入ってくる）
  showLobby();lobbyUpdate();
}
function hostResumeNow(){
  const sv=NET.resume,pl=sv.state.players,act=pl.filter(p=>!p.left).map(p=>p.id);
  const mine=(pl.find(p=>!p.left&&!p.cpu&&p.name===NET.name)||pl.find(p=>!p.left&&!p.cpu)||pl[act[0]]).id;
  pl.forEach(d=>{if(d.id!==mine&&!d.left&&!d.cpu){d.away=true;clearTimeout(NET.away[d.id]);NET.away[d.id]=setTimeout(()=>retirePlayer(d.id),AWAY_MS)}else d.away=false});   // ほかの人の席は、もどってくるまで残す
  TestMode.on=!!NET.test;NET.started=true;NET.on=true;NET.startList=sv.list;NET.myPid=mine;NET.conns=[];NET.cids=[];
  startGame(sv.list,sv);
}
function hostStart(){
  const humans=NET.slots.map((s,i)=>({s,i})).filter(o=>o.s.kind!=='open');
  if(NET.resume){                                            // 続きから：セーブのプレイヤーに、同じ名前の人（いなければ空いている順）を割り当てる
    const sv=NET.resume,act=sv.state.players.filter(p=>!p.left).map(p=>p.id);
    if(humans.length!==act.length||!humans.every(o=>o.s.ready))return;
    const map={},used=new Set();
    humans.forEach(o=>{const id=act.find(i=>!used.has(i)&&sv.state.players[i].name===o.s.name);if(id!==undefined){map[o.i]=id;used.add(id)}});
    humans.forEach(o=>{if(map[o.i]===undefined){const id=act.find(i=>!used.has(i));map[o.i]=id;used.add(id)}});
    TestMode.on=!!NET.test;NET.started=true;NET.on=true;NET.startList=sv.list;NET.myPid=map[0];
    NET.conns.forEach(c=>{if(map[c.slot]!==undefined&&c.slot){c.pid=map[c.slot];sendTo(c,{t:'start',list:sv.list,you:c.pid,houseLog:sv.houseLog,resume:true,test:!!NET.test})}else{c.conn.close()}});
    NET.conns=NET.conns.filter(c=>c.pid!==undefined);NET.cids=[];NET.conns.forEach(c=>NET.cids[c.pid]=c.cid||'');
    startGame(sv.list,sv);return;
  }
  if(humans.length<(NET.test?1:2)||!humans.every(o=>o.s.ready))return;
  TestMode.on=!!NET.test;
  NET.started=true;NET.on=true;
  const list=humans.map(o=>({name:o.s.name,cpu:false,color:o.s.av.car,cloth:o.s.av.cloth,gender:o.s.av.gender,skin:o.s.av.skin,hair:o.s.av.hair,style:o.s.av.style,av3:o.s.av.av3}));
  const byslot={};humans.forEach((o,k)=>byslot[o.i]=k);
  NET.conns.forEach(c=>{if(byslot[c.slot]!==undefined&&c.slot){c.pid=byslot[c.slot];sendTo(c,{t:'start',list,you:c.pid,test:!!NET.test})}else{c.conn.close()}});
  NET.conns=NET.conns.filter(c=>c.pid!==undefined);NET.cids=[];NET.conns.forEach(c=>NET.cids[c.pid]=c.cid||'');
  NET.startList=list;clearSave();
  startGame(list);
}

/* ---------- 参加者 ---------- */
const CLIENT_ID=Math.random().toString(36).slice(2,12)+Date.now().toString(36);   // この画面（タブ）の目印。ホストが同じ人の二重参加を見分けるのに使う
async function joinRoom(){
  if(NET.joining)return;                                     // 接続中にもう一度押されても、二重に参加しない（同じ人が増えるのを防ぐ）
  if(typeof Peer==='undefined'){olMsg('通信ライブラリ(PeerJS)を読み込めませんでした。ネット接続を確認してください。');return}
  const code=$ol('olCode').value.replace(/\D/g,'');
  if(code.length!==6){olMsg('6桁のルームコードを入れてください');return}
  NET.name=AV[0].name;NET.code=code;
  NET.joining=true;$ol('olJoin').disabled=true;
  olMsg('ルームに接続しています…');
  let peer=null,mine=null,settled=false,exists=true,dead=false,giveUp=0,relayT=0;
  const stop=msg=>{                                          // この参加をやめて後片づけし、もう一度「参加」を押せるようにする
    if(dead)return;dead=true;clearTimeout(giveUp);clearTimeout(relayT);
    try{if(mine)mine.close()}catch(e){}if(NET.hostConn===mine)NET.hostConn=null;
    try{if(peer)peer.destroy()}catch(e){}
    if(NET.joinStop===stop){NET.joining=false;NET.joinStop=null;$ol('olJoin').disabled=false;if(msg)olMsg(msg)}
  };
  NET.joinStop=stop;
  const NG='つながりませんでした。ホストの画面が開いているか、ネットワーク（会社のWi-Fi・VPNなど）を確認してください';
  try{peer=await openPeer()}catch(e){stop('サーバーに接続できませんでした：'+(e.type||e.message));return}
  NET.peer=peer;NET.isHost=false;
  const use=(conn,viaRelay)=>{                               // 先につながった経路を使う（直接 or 中継）
    if(settled||dead){try{conn.close()}catch(e){}return}
    settled=true;mine=NET.hostConn=conn;NET.viaRelay=viaRelay;clearTimeout(giveUp);
    conn.on('data',clientRecv);
    conn.on('close',()=>{if(NET.hostConn!==conn)return;if(NET.started&&!G.over)reconnect();else if(!NET.started)stop('ホストとの接続が切れました')});
    conn.send({t:'join',name:NET.name,av:cleanAv(AV[0],0),cid:CLIENT_ID});
  };
  const tryRelay=async()=>{                                  // 直接つながらないとき：中継サーバー経由でつなぐ
    if(settled||dead||!exists)return;
    olMsg('直接つながらないため、中継サーバー経由でつないでいます…');
    try{const rc=await relayJoin(code);if(settled||dead){rc.close();return}rc.on('open',()=>use(rc,true));rc.ready(rc._key)}
    catch(e){if(!settled)stop(NG)}
  };
  giveUp=setTimeout(()=>{if(!settled)stop(NG)},45000);
  peer.on('error',e=>{if(settled)return;if(e.type==='peer-unavailable'){exists=false;stop('そのコードのルームはありません')}else stop('通信エラー：'+(e.type||e.message))});
  if(FORCE_RELAY){tryRelay();return}
  const conn=peer.connect('liferoad-'+code,{reliable:true});   // まず直接（P2P）。既定のbinary方式：大きなメッセージも自動で分割して送れる
  conn.on('open',()=>use(conn,false));
  relayT=setTimeout(tryRelay,5000);                          // 5秒たっても直接つながらなければ、中継も試す（先につながったほうを使う）
}
/* ---------- 参加者：切れたときに、もどってくる ---------- */
const REJOIN_KEY='liferoad_rejoin';
function saveRejoin(){try{localStorage.setItem(REJOIN_KEY,JSON.stringify({code:NET.code,cid:NET.cid||CLIENT_ID,at:Date.now()}))}catch(e){}}
function readRejoin(){try{const r=JSON.parse(localStorage.getItem(REJOIN_KEY)||'null');return r&&/^\d{6}$/.test(r.code)&&typeof r.cid==='string'&&Date.now()-r.at<12*3600e3?r:null}catch(e){return null}}
function clearRejoin(){try{localStorage.removeItem(REJOIN_KEY)}catch(e){}}
function connectOnce(code,cid){                              // 1回つないでみる：'ok' / 'ng:理由' / 'gone'（ルームがない） / 'fail'
  return new Promise(async done=>{
    let peer=null,fin=false,relayT=0,giveUp=0,goneT=0;
    const end=(r,conn)=>{if(fin){if(conn)try{conn.close()}catch(e){}return}fin=true;clearTimeout(relayT);clearTimeout(giveUp);clearTimeout(goneT);NET.rejoinOk=NET.rejoinNg=null;
      if(r!=='ok'){try{if(conn)conn.close()}catch(e){}try{if(peer)peer.destroy()}catch(e){}}done(r)};
    try{if(NET.peer)NET.peer.destroy()}catch(e){}
    try{peer=await openPeer()}catch(e){end('fail');return}
    const use=(conn,viaRelay)=>{
      if(fin){try{conn.close()}catch(e){}return}
      NET.peer=peer;NET.hostConn=conn;NET.viaRelay=viaRelay;clearTimeout(relayT);
      NET.rejoinOk=()=>end('ok');NET.rejoinNg=why=>end('ng:'+why,conn);
      conn.on('data',clientRecv);
      conn.on('close',()=>{if(NET.hostConn!==conn)return;if(!fin)end('fail');else if(NET.started&&!G.over)reconnect()});
      conn.send({t:'rejoin',cid,name:AV[0].name});
    };
    const tryRelay=async()=>{if(fin)return;try{const rc=await relayJoin(code);if(fin){rc.close();return}rc.on('open',()=>use(rc,true));rc.ready(rc._key)}catch(e){}};
    giveUp=setTimeout(()=>end('fail'),20000);
    peer.on('error',e=>{if(fin)return;if(e.type==='peer-unavailable'&&!goneT)goneT=setTimeout(()=>end('gone'),8000)});   // 直接は見つからなくても、中継でつながるかもしれない
    if(FORCE_RELAY){tryRelay();return}
    const conn=peer.connect('liferoad-'+code,{reliable:true});conn.on('open',()=>use(conn,false));
    relayT=setTimeout(tryRelay,5000);
  });
}
async function rejoinRoom(r,inGame){                         // もどれるまで、しばらくくり返す
  if(NET.rejoining)return;NET.rejoining=true;
  NET.code=r.code;NET.cid=r.cid;NET.isHost=false;NET.name=AV[0].name;
  const say=t=>inGame?reconnectBox(t):olMsg(t),until=Date.now()+(inGame?AWAY_MS:30000);
  let res='fail',n=0;
  while(Date.now()<until){
    n++;say(n===1?'ホストにつなぎ直しています…':`ホストにつなぎ直しています…（${n}回目）`);
    res=await connectOnce(r.code,r.cid);
    if(res==='ok'||res.startsWith('ng:'))break;
    await sleep(3000);
  }
  NET.rejoining=false;
  if(res==='ok'){reconnectBox(null);if(!inGame)olMsg('');return}
  const why=res.startsWith('ng:')?res.slice(3):'ホストが見つかりませんでした。ホストの画面が閉じられたか、ネットワークが切れています。';
  if(res.startsWith('ng:')||!inGame)clearRejoin();
  reconnectBox(null);
  if(inGame){G.over=true;cardLocal({head:'接続エラー',color:'#e8454c',title:'ゲームにもどれませんでした',text:esc(why),btns:['最初に戻る']},null).then(()=>location.reload())}
  else{olMsg(why);refreshRejoinBtn()}
}
function reconnect(){if(!NET.rejoining)rejoinRoom({code:NET.code,cid:NET.cid||CLIENT_ID},true)}
function reconnectBox(t){                                    // ゲーム中の「つなぎ直しています」表示
  let b=$('#rcBox');
  if(t===null){if(b)b.remove();return}
  if(!b){b=document.createElement('div');b.id='rcBox';b.innerHTML='<div class="rcIn"><b>🔌 接続が切れました</b><div id="rcMsg"></div><small>もどると、同じ席から続けられます</small><button id="rcQuit" class="alt">やめて最初に戻る</button></div>';document.body.appendChild(b);
    $('#rcQuit').onclick=()=>{clearRejoin();location.reload()}}
  $('#rcMsg').textContent=t;
}
function refreshRejoinBtn(){
  const r=readRejoin(),box=$ol('olRejoinBox');if(!box)return;
  box.classList.toggle('hidden',!r);if(r)$ol('olRejoinInfo').textContent=`ルーム ${r.code} のゲーム`;
}
function applySnap(m){
  G.cur=m.cur;G.turnNo=m.turn;
  m.p.forEach((d,i)=>{if(G.players[i])Object.assign(G.players[i],d)});
  G.awaiting=m.aw>=0?G.players[m.aw]:null;
  layoutAll();V.hud();
}
function clientRecv(m){
  if(!m||typeof m!=='object')return;
  switch(m.t){
    case 'full':{const why=m.why||'参加できませんでした';if(NET.rejoinNg){NET.rejoinNg(why);break}if(NET.joinStop)NET.joinStop(why);else{olMsg(why);try{NET.peer.destroy()}catch(e){}}break}
    case 'welcome':showLobby();break;
    case 'lobby':NET.lobby={slots:m.slots,me:m.me};renderLobby(m.slots,m.me,false);break;
    case 'start':{
      if(NET.rejoinOk)NET.rejoinOk();
      saveRejoin();
      if(m.rejoin&&NET.inGame){                              // その場でつなぎ直せた：画面はそのまま、建った家だけ足す
        NET.myPid=m.you;const add=(m.houseLog||[]).slice(houseLog.length);if(add.length)rebuildHouses(add);
        V.toast('ゲームにもどりました');
      }else{
        NET.on=true;NET.started=true;NET.myPid=m.you;TestMode.on=!!m.test;Sound.resume();
        G.players=m.list.map((o,i)=>newPlayer(i,o.name,o.cpu,o.color,o.cloth,o.gender,o));G.cur=0;G.over=false;
        enterGameUI();NET.inGame=true;if(m.houseLog)rebuildHouses(m.houseLog);V.hud();V.banner(m.rejoin?'🔌 ゲームにもどりました！':m.resume?'▶ 続きから再開！':'LIFE ROAD スタート！');
      }
      const ob=NET.outbox.splice(0);ob.forEach(x=>NET.send(x));   // 切れている間に押した答えを送る
      break}
    case 'snap':applySnap(m);break;
    case 'ev':{
      const a=m.a||[];
      switch(m.n){
        case 'step':{const p=G.players[a[0]];if(p){p.pos=a[1];V.step(p,a[1]);V.hud()}break}
        case 'bills':V.bills(unPid(a[0]),unPid(a[1]),a[2]);break;
        case 'buildHouse':V.buildHouse(G.players[a[0]],a[1]);break;
        case 'weddingScene':V.weddingScene(G.players[a[0]],a[1],a[2]);break;
        case 'upgradeCar':V.upgradeCar(G.players[a[0]]);break;
        case 'finishCar':V.finishCar(G.players[a[0]]);break;
        case 'turnIntro':V.turnIntro(G.players[a[0]],a[1]);break;
        case 'garagara':V.garagara(G.players[a[0]],a[1],a[2],a[3],a[4]);break;
        case 'policeDispatch':V.policeDispatch(G.players[a[0]],a[1]);break;
        case 'policeLeave':V.policeLeave(G.players[a[0]],a[1]);break;
        case 'policeTake':V.policeTake(G.players[a[0]],a[1]);break;
        case 'release':V.release(G.players[a[0]]);break;
        case 'thugsArrive':V.thugsArrive(G.players[a[0]]);break;
        case 'thugsLeave':V.thugsLeave(G.players[a[0]]);break;
        case 'confetti':if(a[0])V.confetti(a[0]);break;
        default:if(V[m.n])V[m.n](...a);
      }
      break}
    case 'snd':if(Sound[m.n])Sound[m.n]();break;
    case 'chat':showChat(m.pid,m.x);break;
    case 'card':{
      if(m.rid){if(NET.shown.has(m.rid))break;NET.shown.add(m.rid)}   // もどったときに同じカードが届いても、二重に出さない
      const p=G.players[m.pid]||null;
      if(m.rid){cardLocal(m.o,p).then(i=>NET.send({t:'cardAns',rid:m.rid,i}))}
      else cardLocal(m.o,p);
      break}
    case 'cardClose':if(cardCloseFn)cardCloseFn();break;
    case 'spinWait':{
      if(NET.shown.has('s'+m.rid))break;NET.shown.add('s'+m.rid);
      const p=G.players[NET.myPid];V.waitSpin(p,m.pur,m.phase).then(()=>NET.send({t:'spinGo',rid:m.rid}));break}
    case 'results':clearRejoin();G.hist=m.hist||{};V.results();break;
    case 'paused':clearRejoin();G.over=true;cardLocal({head:'💾 中断',color:'#3f8cff',title:`${m.by||'ホスト'} がゲームを中断しました`,text:'ホストがセーブしました。続きは、ホストが最初の画面の「続きから」でルームを作ると再開できます。<br><small>同じ名前で入ると、自分の続きを引きつげます</small>',btns:['最初に戻る']},null).then(()=>location.reload());break;
  }
}

/* ---------- タイトル画面のつなぎこみ ---------- */
window.addEventListener('load',()=>{
  $ol('olHost').onclick=()=>{Sound.resume();hostRoom()};
  $ol('olResume').onclick=()=>{const sv=readSave();if(!sv)return;Sound.resume();hostRoom(sv)};
  $ol('olResumeDel').onclick=()=>{if(confirm('セーブを消しますか？'))clearSave();refreshResumeBtn()};
  refreshResumeBtn();refreshRejoinBtn();
  $ol('olRejoin').onclick=()=>{const r=readRejoin();if(!r)return;Sound.resume();$ol('olRejoin').disabled=true;rejoinRoom(r,false).then(()=>{$ol('olRejoin').disabled=false})};
  $ol('olRejoinDel').onclick=()=>{clearRejoin();refreshRejoinBtn()};
  $ol('olJoin').onclick=()=>{Sound.resume();joinRoom()};
  $ol('olCode').addEventListener('input',e=>{e.target.value=e.target.value.replace(/\D/g,'').slice(0,6)});
  $ol('lbLeave').onclick=()=>location.reload();
  $ol('lbCopyCode').onclick=e=>copyText(NET.code,e.target);
  $ol('lbCopyLink').onclick=e=>copyText(inviteLink(),e.target);
  $ol('lbStart').onclick=hostStart;
  $ol('lbTest').onchange=e=>{NET.test=e.target.checked;lobbyUpdate()};
  if(/[?&]test=1/.test(location.search)){NET.test=true;$ol('lbTest').checked=true}
  $ol('lbReady').onclick=()=>{
    if(NET.isHost){const s=NET.slots[0];s.ready=!s.ready;lobbyUpdate()}
    else if(NET.lobby){NET.send({t:'ready',v:!(NET.lobby.slots[NET.lobby.me]||{}).ready})}
  };
  $ol('lbAvatar').onclick=()=>openAvatar(()=>{                // 待機ルームでもアバター変更できる
    if(NET.isHost){const s=NET.slots[0];s.name=AV[0].name;s.av=uniqueAv(cleanAv(AV[0],0),0);AV[0].car=s.av.car;lobbyUpdate()}
    else NET.send({t:'avatar',name:AV[0].name,av:cleanAv(AV[0],0)});
  });
  const m=location.search.match(/[?&]room=(\d{6})/);      // 招待リンク：コードを入力済みにする
  if(m){$ol('olCode').value=m[1];olMsg('招待リンクから、待機ルームに入っています…');Sound.resume();setTimeout(joinRoom,300)}   // 招待リンク：そのまま待機ルームへ（アバターは待機ルームで変えられる）
});
