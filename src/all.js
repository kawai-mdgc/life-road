// ===== 共通ユーティリティ & 効果音（Web Audio API で合成） =====
const $=s=>document.querySelector(s);
const AUTO=/[?&]auto=1/.test(location.search);       // テスト用：全員CPUで高速に通しプレイ
let SPD=AUTO?60:1;                                     // 演出スピード倍率
const sleep=ms=>new Promise(r=>setTimeout(r,Math.max(0,ms/SPD)));
const fmt=n=>(n<0?'−':'')+Math.abs(Math.round(n)).toLocaleString('en-US');
const TestMode={on:false,roll:0};                  // テストモード（ホストが待機ルームでオンにしたときだけ有効）
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const yen=s=>String(s).replace(/(\d{1,3}(?:,\d{3})+)(?![\d,]|円)/g,'$1円');   // 文章中の金額に「円」を付ける
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const Sound=(()=>{
  let ctx=null,master=null,on=true;
  function init(){
    if(ctx||AUTO)return;
    try{ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=.5;master.connect(ctx.destination)}catch(e){ctx=null}
  }
  function resume(){init();if(ctx&&ctx.state==='suspended')ctx.resume()}
  function tone(f,t0,dur,type='sine',vol=.25,f2=null){
    if(!ctx||!on)return;
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.type=type;o.frequency.setValueAtTime(f,ctx.currentTime+t0);
    if(f2)o.frequency.exponentialRampToValueAtTime(f2,ctx.currentTime+t0+dur);
    g.gain.setValueAtTime(0.0001,ctx.currentTime+t0);
    g.gain.exponentialRampToValueAtTime(vol,ctx.currentTime+t0+.01);
    g.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+t0+dur);
    o.connect(g);g.connect(master);o.start(ctx.currentTime+t0);o.stop(ctx.currentTime+t0+dur+.05);
  }
  function noise(t0,dur,vol=.15,hp=2000){
    if(!ctx||!on)return;
    const n=Math.floor(ctx.sampleRate*dur),buf=ctx.createBuffer(1,n,ctx.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
    const s=ctx.createBufferSource();s.buffer=buf;
    const f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=hp;
    const g=ctx.createGain();g.gain.value=vol;
    s.connect(f);f.connect(g);g.connect(master);s.start(ctx.currentTime+t0);
  }
  return{
    resume,
    get on(){return on},
    toggle(){on=!on;return on},
    tick(){tone(1400,0,.04,'square',.12)},                 // ルーレットのカチカチ
    step(){tone(220,0,.05,'triangle',.12,160)},            // 車の走行
    coin(){tone(1320,0,.08,'square',.12);tone(1760,.07,.18,'square',.12)},   // チャリン
    bill(){noise(0,.18,.12,3000)},                          // お札のひらひら
    good(){[523,659,784,1046].forEach((f,i)=>tone(f,i*.08,.18,'triangle',.2))},
    bad(){tone(220,0,.25,'sawtooth',.18,110);tone(165,.2,.3,'sawtooth',.18,82)},
    pop(){tone(300,0,.15,'sine',.25,900)},
    stamp(){tone(110,0,.12,'square',.3,55);noise(0,.08,.2,500)},
    stopSq(){tone(660,0,.1,'triangle',.2);tone(880,.1,.18,'triangle',.2)},
    click(){tone(900,0,.05,'sine',.15)},
    fanfare(){[523,523,523,659,784,1046].forEach((f,i)=>tone(f,i*.13,.22,'square',.15));tone(1318,.9,.6,'triangle',.2)},
    rumble(){tone(70,0,.5,'sawtooth',.16,50);tone(95,.35,.5,'sawtooth',.14,60)},      // 取り立て屋のエンジン音
    boom(){tone(95,0,.4,'sine',.5,38);tone(60,.05,.5,'triangle',.35,30);noise(0,.45,.22,250)},     // 家が立つ「ボン！！」
    siren(){[0,.3,.6,.9].forEach((t,i)=>tone(i%2?720:980,t,.28,'square',.1))},      // パトカーのサイレン
    spinStop(){tone(880,0,.12,'triangle',.25);tone(1175,.1,.3,'triangle',.25)}
  };
})();
// ===== 自動生成: 設定書の表をそのままデータ化（省略なし） =====
const SQDATA=[
{"id": "1", "r": "main", "n": 1, "c": "gold", "k": "", "t": "スタート：誕生！名前と車の色を決める", "m": "30,000", "a": 30000, "x": null},
{"id": "2", "r": "main", "n": 2, "c": "green", "k": "", "t": "お年玉をもらう", "m": "+3,000", "a": 3000, "x": null},
{"id": "3", "r": "main", "n": 3, "c": "blue", "k": "event", "t": "初めての自転車。次の番は出た数＋1マス進む", "m": "0", "a": 0, "x": null},
{"id": "4", "r": "main", "n": 4, "c": "red", "k": "", "t": "ボール遊びで窓ガラスを割る", "m": "−2,000", "a": -2000, "x": null},
{"id": "5", "r": "main", "n": 5, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "6", "r": "main", "n": 6, "c": "green", "k": "", "t": "読書感想文コンクールで入賞", "m": "+5,000", "a": 5000, "x": null},
{"id": "7", "r": "main", "n": 7, "c": "blue", "k": "event", "t": "引っ越し。隣の人とルーレット勝負、大きい方がもらう", "m": "+3,000", "a": 3000, "x": null},
{"id": "8", "r": "main", "n": 8, "c": "red", "k": "", "t": "木登りで骨折して入院（健康保険で無効）", "m": "−5,000", "a": -5000, "x": null},
{"id": "9", "r": "main", "n": 9, "c": "blue", "k": "duel", "t": "運動会リレー：偶数なら1位", "m": "+5,000", "a": 5000, "x": null},
{"id": "10", "r": "main", "n": 10, "c": "green", "k": "", "t": "自由研究が新聞に載る", "m": "+4,000", "a": 4000, "x": null},
{"id": "11", "r": "main", "n": 11, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "12", "r": "main", "n": 12, "c": "blue", "k": "event", "t": "修学旅行。全員に1,000ずつお土産を配る", "m": "−1,000×人数", "a": -1000, "x": "others"},
{"id": "13", "r": "main", "n": 13, "c": "red", "k": "", "t": "スマホを落として画面が割れる", "m": "−3,000", "a": -3000, "x": null},
{"id": "14", "r": "main", "n": 14, "c": "green", "k": "", "t": "アルバイトの初給料", "m": "+8,000", "a": 8000, "x": null},
{"id": "15", "r": "main", "n": 15, "c": "blue", "k": "family", "t": "子犬を拾う。ペットピンを車に乗せる", "m": "0", "a": 0, "x": null},
{"id": "16", "r": "main", "n": 16, "c": "blue", "k": "duel", "t": "部活の県大会：8以上で優勝", "m": "+10,000", "a": 10000, "x": null},
{"id": "17", "r": "main", "n": 17, "c": "red", "k": "", "t": "運転免許を取る", "m": "−10,000", "a": -10000, "x": null},
{"id": "18", "r": "main", "n": 18, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "19", "r": "main", "n": 19, "c": "blue", "k": "event", "t": "文化祭でバンドが大ウケ。もう一度ルーレットを回す", "m": "0", "a": 0, "x": null},
{"id": "20", "r": "main", "n": 20, "c": "gold", "k": "", "t": "進路決定：大学ルートか就職ルートを選ぶ", "m": "0", "a": 0, "x": null},
{"id": "U1", "r": "U", "n": 1, "c": "gold", "k": "", "t": "大学入学。入学金（足りなければ約束手形）", "m": "−20,000", "a": -20000, "x": null},
{"id": "U2", "r": "U", "n": 2, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "U3", "r": "U", "n": 3, "c": "red", "k": "", "t": "教科書代", "m": "−3,000", "a": -3000, "x": null},
{"id": "U4", "r": "U", "n": 4, "c": "green", "k": "", "t": "奨学金がもらえる", "m": "+10,000", "a": 10000, "x": null},
{"id": "U5", "r": "U", "n": 5, "c": "blue", "k": "event", "t": "留学チャンス：1〜3が出たら留学し、職業選択で1枚多く引ける", "m": "0", "a": 0, "x": null},
{"id": "U6", "r": "U", "n": 6, "c": "blue", "k": "duel", "t": "期末テスト：4以下は再試験で1回休み", "m": "0", "a": 0, "x": null},
{"id": "U7", "r": "U", "n": 7, "c": "red", "k": "", "t": "一人暮らしの家賃", "m": "−5,000", "a": -5000, "x": null},
{"id": "U8", "r": "U", "n": 8, "c": "blue", "k": "job", "t": "資格試験に合格。資格マーカーを1つ得る", "m": "0", "a": 0, "x": null},
{"id": "U9", "r": "U", "n": 9, "c": "green", "k": "", "t": "ゼミの研究が表彰される", "m": "+8,000", "a": 8000, "x": null},
{"id": "U10", "r": "U", "n": 10, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "U11", "r": "U", "n": 11, "c": "red", "k": "", "t": "就活スーツを買う", "m": "−4,000", "a": -4000, "x": null},
{"id": "U12", "r": "U", "n": 12, "c": "blue", "k": "job", "t": "卒業！専門職の山から3枚引いて1枚選ぶ", "m": "0", "a": 0, "x": null},
{"id": "W1", "r": "W", "n": 1, "c": "blue", "k": "job", "t": "就職！一般職の山から2枚引いて1枚選ぶ", "m": "0", "a": 0, "x": null},
{"id": "W2", "r": "W", "n": 2, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "W3", "r": "W", "n": 3, "c": "green", "k": "", "t": "先輩にごちそうしてもらう", "m": "+2,000", "a": 2000, "x": null},
{"id": "W4", "r": "W", "n": 4, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "W5", "r": "W", "n": 5, "c": "red", "k": "", "t": "社員寮の家賃", "m": "−3,000", "a": -3000, "x": null},
{"id": "W6", "r": "W", "n": 6, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "W7", "r": "W", "n": 7, "c": "green", "k": "", "t": "皆勤賞", "m": "+5,000", "a": 5000, "x": null},
{"id": "W8", "r": "W", "n": 8, "c": "blue", "k": "job", "t": "夜間学校：7以上なら専門職の山から1枚引いて転職できる", "m": "0", "a": 0, "x": null},
{"id": "21", "r": "main", "n": 21, "c": "gold", "k": "", "t": "合流：社会人スタート。最初の給料をもらう", "m": "給料", "a": null, "x": null},
{"id": "22", "r": "main", "n": 22, "c": "green", "k": "", "t": "初ボーナス", "m": "+10,000", "a": 10000, "x": null},
{"id": "23", "r": "main", "n": 23, "c": "red", "k": "", "t": "歓迎会の帰りにタクシー", "m": "−2,000", "a": -2000, "x": null},
{"id": "24", "r": "main", "n": 24, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "25", "r": "main", "n": 25, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "26", "r": "main", "n": 26, "c": "blue", "k": "duel", "t": "宝くじを買う：7が出たら当選", "m": "+50,000", "a": 50000, "x": null},
{"id": "27", "r": "main", "n": 27, "c": "red", "k": "", "t": "交通事故（自動車保険で無効）", "m": "−15,000", "a": -15000, "x": null},
{"id": "28", "r": "main", "n": 28, "c": "green", "k": "", "t": "社内コンテストで優勝", "m": "+12,000", "a": 12000, "x": null},
{"id": "29", "r": "main", "n": 29, "c": "blue", "k": "job", "t": "昇進：職業カードに昇進マーカー（給料＋5,000）", "m": "0", "a": 0, "x": null},
{"id": "30", "r": "main", "n": 30, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "31", "r": "main", "n": 31, "c": "blue", "k": "family", "t": "恋人ができる。恋人ピンを助手席に乗せる（結婚時に祝い金＋10,000）", "m": "0", "a": 0, "x": null},
{"id": "32", "r": "main", "n": 32, "c": "red", "k": "", "t": "引っ越し費用", "m": "−8,000", "a": -8000, "x": null},
{"id": "33", "r": "main", "n": 33, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "34", "r": "main", "n": 34, "c": "blue", "k": "duel", "t": "株主デビュー：出た数字の株券を1枚もらう", "m": "0", "a": 0, "x": null},
{"id": "35", "r": "main", "n": 35, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "36", "r": "main", "n": 36, "c": "green", "k": "", "t": "副業のネットショップがヒット", "m": "+15,000", "a": 15000, "x": null},
{"id": "37", "r": "main", "n": 37, "c": "red", "k": "", "t": "歯の治療（健康保険で無効）", "m": "−4,000", "a": -4000, "x": null},
{"id": "38", "r": "main", "n": 38, "c": "blue", "k": "event", "t": "同窓会：所持金が一番少ない人に5,000渡す", "m": "−5,000", "a": -5000, "x": null},
{"id": "39", "r": "main", "n": 39, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "40", "r": "main", "n": 40, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "41", "r": "main", "n": 41, "c": "blue", "k": "job", "t": "転職フェア：希望すれば職業カードを引き直す", "m": "0", "a": 0, "x": null},
{"id": "42", "r": "main", "n": 42, "c": "green", "k": "", "t": "社長賞", "m": "+20,000", "a": 20000, "x": null},
{"id": "43", "r": "main", "n": 43, "c": "red", "k": "", "t": "詐欺メールにひっかかる（セキュリティソフトで無効）", "m": "−10,000", "a": -10000, "x": null},
{"id": "44", "r": "main", "n": 44, "c": "blue", "k": "duel", "t": "市民マラソン：6以上で完走", "m": "+8,000", "a": 8000, "x": null},
{"id": "45", "r": "main", "n": 45, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "46", "r": "main", "n": 46, "c": "blue", "k": "event", "t": "海外出張：次の番はルーレットを2回回して合計進む", "m": "0", "a": 0, "x": null},
{"id": "47", "r": "main", "n": 47, "c": "red", "k": "", "t": "車の車検", "m": "−6,000", "a": -6000, "x": null},
{"id": "48", "r": "main", "n": 48, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "49", "r": "main", "n": 49, "c": "green", "k": "", "t": "ふるさとの土地を相続", "m": "+10,000", "a": 10000, "x": null},
{"id": "50", "r": "main", "n": 50, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "51", "r": "main", "n": 51, "c": "gold", "k": "", "t": "結婚！パートナーのピンを追加。全員からお祝い金", "m": "+5,000×人数", "a": 5000, "x": "others"},
{"id": "52", "r": "main", "n": 52, "c": "red", "k": "", "t": "新婚旅行", "m": "−10,000", "a": -10000, "x": null},
{"id": "53", "r": "main", "n": 53, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "54", "r": "main", "n": 54, "c": "blue", "k": "family", "t": "子ども誕生！全員からお祝い", "m": "+2,000×人数", "a": 2000, "x": "others"},
{"id": "55", "r": "main", "n": 55, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "56", "r": "main", "n": 56, "c": "red", "k": "", "t": "ベビー用品をそろえる", "m": "−5,000", "a": -5000, "x": null},
{"id": "57", "r": "main", "n": 57, "c": "green", "k": "", "t": "会社から出産祝い", "m": "+5,000", "a": 5000, "x": null},
{"id": "58", "r": "main", "n": 58, "c": "blue", "k": "event", "t": "家族で動物園。ペットがいれば＋3,000", "m": "0 / +3,000", "a": null, "x": null},
{"id": "59", "r": "main", "n": 59, "c": "red", "k": "", "t": "自転車を盗まれる", "m": "−3,000", "a": -3000, "x": null},
{"id": "60", "r": "main", "n": 60, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "61", "r": "main", "n": 61, "c": "blue", "k": "family", "t": "双子誕生！ピン2本追加。全員からお祝い", "m": "+2,000×人数", "a": 2000, "x": "others"},
{"id": "62", "r": "main", "n": 62, "c": "blue", "k": "duel", "t": "ペットコンテスト：ペットがいて5以上なら優勝", "m": "+10,000", "a": 10000, "x": null},
{"id": "63", "r": "main", "n": 63, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "64", "r": "main", "n": 64, "c": "red", "k": "", "t": "保育園の費用", "m": "−6,000", "a": -6000, "x": null},
{"id": "65", "r": "main", "n": 65, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "66", "r": "main", "n": 66, "c": "green", "k": "", "t": "家計簿アプリで節約に成功", "m": "+6,000", "a": 6000, "x": null},
{"id": "67", "r": "main", "n": 67, "c": "red", "k": "", "t": "アパートの水漏れを弁償（火災保険で無効）", "m": "−12,000", "a": -12000, "x": null},
{"id": "68", "r": "main", "n": 68, "c": "blue", "k": "job", "t": "昇進：昇進マーカー（給料＋5,000）", "m": "0", "a": 0, "x": null},
{"id": "69", "r": "main", "n": 69, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "70", "r": "main", "n": 70, "c": "gold", "k": "", "t": "家を買う：家カードから1軒選んで購入（買わなくてもよい）", "m": "家の値段", "a": null, "x": null},
{"id": "71", "r": "main", "n": 71, "c": "red", "k": "", "t": "引っ越し業者", "m": "−5,000", "a": -5000, "x": null},
{"id": "72", "r": "main", "n": 72, "c": "green", "k": "", "t": "新居祝い：全員から", "m": "+3,000×人数", "a": 3000, "x": "others"},
{"id": "73", "r": "main", "n": 73, "c": "blue", "k": "family", "t": "子ども誕生！全員からお祝い", "m": "+2,000×人数", "a": 2000, "x": "others"},
{"id": "74", "r": "main", "n": 74, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "75", "r": "main", "n": 75, "c": "red", "k": "", "t": "庭の手入れ", "m": "−3,000", "a": -3000, "x": null},
{"id": "76", "r": "main", "n": 76, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "77", "r": "main", "n": 77, "c": "blue", "k": "duel", "t": "町内会くじ：1が出たら大当たり", "m": "+30,000", "a": 30000, "x": null},
{"id": "78", "r": "main", "n": 78, "c": "green", "k": "", "t": "子どもが作文コンクールで入賞", "m": "+5,000", "a": 5000, "x": null},
{"id": "79", "r": "main", "n": 79, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "80", "r": "main", "n": 80, "c": "gold", "k": "", "t": "生き方の分岐：安定ルートか挑戦ルートを選ぶ", "m": "0", "a": 0, "x": null},
{"id": "S1", "r": "S", "n": 1, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "S2", "r": "S", "n": 2, "c": "green", "k": "", "t": "定期預金の利息", "m": "+5,000", "a": 5000, "x": null},
{"id": "S3", "r": "S", "n": 3, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "S4", "r": "S", "n": 4, "c": "red", "k": "", "t": "固定資産税（家がなければ0）", "m": "−5,000", "a": -5000, "x": null},
{"id": "S5", "r": "S", "n": 5, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "S6", "r": "S", "n": 6, "c": "green", "k": "", "t": "勤続10年の表彰", "m": "+10,000", "a": 10000, "x": null},
{"id": "S7", "r": "S", "n": 7, "c": "blue", "k": "event", "t": "家族旅行：子ども1人につき2,000", "m": "−2,000×子ども", "a": -2000, "x": "kids"},
{"id": "S8", "r": "S", "n": 8, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "S9", "r": "S", "n": 9, "c": "green", "k": "", "t": "積立投資の配当", "m": "+8,000", "a": 8000, "x": null},
{"id": "S10", "r": "S", "n": 10, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "R1", "r": "R", "n": 1, "c": "gold", "k": "", "t": "起業！社長マーカーを得る。開業資金（手形可）", "m": "−30,000", "a": -30000, "x": null},
{"id": "R2", "r": "R", "n": 2, "c": "blue", "k": "duel", "t": "新商品を発表：出た数×5,000", "m": "+5,000〜50,000", "a": null, "x": null},
{"id": "R3", "r": "R", "n": 3, "c": "red", "k": "", "t": "資金繰りのピンチ", "m": "−15,000", "a": -15000, "x": null},
{"id": "R4", "r": "R", "n": 4, "c": "blue", "k": "item", "t": "アイテムカードを2枚引く", "m": "0", "a": 0, "x": null},
{"id": "R5", "r": "R", "n": 5, "c": "blue", "k": "duel", "t": "投資勝負：最大50,000を賭け、6以上で2倍、5以下で没収", "m": "±賭け金", "a": null, "x": null},
{"id": "R6", "r": "R", "n": 6, "c": "green", "k": "", "t": "テレビ番組で紹介される", "m": "+25,000", "a": 25000, "x": null},
{"id": "R7", "r": "R", "n": 7, "c": "red", "k": "", "t": "ライバル企業が参入", "m": "−20,000", "a": -20000, "x": null},
{"id": "R8", "r": "R", "n": 8, "c": "blue", "k": "duel", "t": "上場チャンス：9か10で上場成功", "m": "+100,000", "a": 100000, "x": null},
{"id": "R9", "r": "R", "n": 9, "c": "green", "k": "", "t": "事業の一部を売却", "m": "+30,000", "a": 30000, "x": null},
{"id": "R10", "r": "R", "n": 10, "c": "yellow", "k": "", "t": "給料日（社長マーカーがあれば2倍）", "m": "給料×2", "a": null, "x": null},
{"id": "81", "r": "main", "n": 81, "c": "gold", "k": "", "t": "合流。人生の後半戦スタート", "m": "0", "a": 0, "x": null},
{"id": "82", "r": "main", "n": 82, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "83", "r": "main", "n": 83, "c": "red", "k": "", "t": "健康診断で再検査（健康保険で無効）", "m": "−4,000", "a": -4000, "x": null},
{"id": "84", "r": "main", "n": 84, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "85", "r": "main", "n": 85, "c": "green", "k": "", "t": "釣りで大物を釣り、地元紙に載る", "m": "+6,000", "a": 6000, "x": null},
{"id": "86", "r": "main", "n": 86, "c": "red", "k": "", "t": "子どもの塾代：子ども1人につき", "m": "−3,000×子ども", "a": -3000, "x": "kids"},
{"id": "87", "r": "main", "n": 87, "c": "blue", "k": "event", "t": "町内会長に選ばれる。1回休み", "m": "+10,000", "a": 10000, "x": null},
{"id": "88", "r": "main", "n": 88, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "89", "r": "main", "n": 89, "c": "blue", "k": "duel", "t": "ゴルフコンペ：全員で回し、最大の人が全員から3,000", "m": "±3,000", "a": null, "x": null},
{"id": "90", "r": "main", "n": 90, "c": "red", "k": "", "t": "家のリフォーム（家がなければ0）", "m": "−15,000", "a": -15000, "x": null},
{"id": "91", "r": "main", "n": 91, "c": "blue", "k": "job", "t": "管理職に昇進：昇進マーカー2つ分（給料＋10,000）", "m": "0", "a": 0, "x": null},
{"id": "92", "r": "main", "n": 92, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "93", "r": "main", "n": 93, "c": "green", "k": "", "t": "株価が上昇：株券1枚につき", "m": "+10,000×株券", "a": 10000, "x": "stocks"},
{"id": "94", "r": "main", "n": 94, "c": "red", "k": "", "t": "車を買い替える（車のモデルが1ランク上がる）", "m": "−20,000", "a": -20000, "x": null},
{"id": "95", "r": "main", "n": 95, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "96", "r": "main", "n": 96, "c": "blue", "k": "event", "t": "人間ドック：次に止まる赤マスを1回無効にする", "m": "0", "a": 0, "x": null},
{"id": "97", "r": "main", "n": 97, "c": "green", "k": "", "t": "クイズ番組で優勝", "m": "+30,000", "a": 30000, "x": null},
{"id": "98", "r": "main", "n": 98, "c": "red", "k": "", "t": "腰痛で整体に通う", "m": "−5,000", "a": -5000, "x": null},
{"id": "99", "r": "main", "n": 99, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "100", "r": "main", "n": 100, "c": "blue", "k": "event", "t": "人生の折り返し記念：全員で回し、最大の人がもらう", "m": "+20,000", "a": 20000, "x": null},
{"id": "101", "r": "main", "n": 101, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "102", "r": "main", "n": 102, "c": "blue", "k": "family", "t": "ペットに赤ちゃんが生まれる。ペットピン追加", "m": "0", "a": 0, "x": null},
{"id": "103", "r": "main", "n": 103, "c": "red", "k": "", "t": "親の介護費用", "m": "−10,000", "a": -10000, "x": null},
{"id": "104", "r": "main", "n": 104, "c": "green", "k": "", "t": "SNSの投稿がバズる", "m": "+12,000", "a": 12000, "x": null},
{"id": "105", "r": "main", "n": 105, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "106", "r": "main", "n": 106, "c": "blue", "k": "duel", "t": "リゾート旅行で運試し：奇数で勝ち、偶数で負け", "m": "±20,000", "a": null, "x": null},
{"id": "107", "r": "main", "n": 107, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "108", "r": "main", "n": 108, "c": "red", "k": "", "t": "子どもの大学入学金：子ども1人につき", "m": "−10,000×子ども", "a": -10000, "x": "kids"},
{"id": "109", "r": "main", "n": 109, "c": "green", "k": "", "t": "発明が特許になる", "m": "+25,000", "a": 25000, "x": null},
{"id": "110", "r": "main", "n": 110, "c": "blue", "k": "job", "t": "早期退職の誘い：受けるなら＋50,000、以降の給料は半分", "m": "0 / +50,000", "a": null, "x": null},
{"id": "111", "r": "main", "n": 111, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "112", "r": "main", "n": 112, "c": "green", "k": "", "t": "子どもが就職。子ども1人につき仕送りが届く", "m": "+5,000×子ども", "a": 5000, "x": "kids"},
{"id": "113", "r": "main", "n": 113, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "114", "r": "main", "n": 114, "c": "red", "k": "", "t": "屋根の雨漏り（火災保険で無効）", "m": "−8,000", "a": -8000, "x": null},
{"id": "115", "r": "main", "n": 115, "c": "blue", "k": "event", "t": "子どもの結婚式（子どもがいなければ0）", "m": "−10,000", "a": -10000, "x": null},
{"id": "116", "r": "main", "n": 116, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "117", "r": "main", "n": 117, "c": "blue", "k": "family", "t": "孫が誕生！孫ピンを追加", "m": "+5,000", "a": 5000, "x": null},
{"id": "118", "r": "main", "n": 118, "c": "green", "k": "", "t": "趣味の陶芸作品が売れる", "m": "+8,000", "a": 8000, "x": null},
{"id": "119", "r": "main", "n": 119, "c": "blue", "k": "duel", "t": "骨董品の鑑定：出た数×3,000", "m": "+3,000〜30,000", "a": null, "x": null},
{"id": "120", "r": "main", "n": 120, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "121", "r": "main", "n": 121, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "122", "r": "main", "n": 122, "c": "red", "k": "", "t": "ぎっくり腰", "m": "−6,000", "a": -6000, "x": null},
{"id": "123", "r": "main", "n": 123, "c": "blue", "k": "event", "t": "世界一周旅行：行くなら−30,000、ゴール時に思い出ボーナス＋50,000", "m": "−30,000", "a": -30000, "x": null},
{"id": "124", "r": "main", "n": 124, "c": "green", "k": "", "t": "株の配当：株券1枚につき", "m": "+5,000×株券", "a": 5000, "x": "stocks"},
{"id": "125", "r": "main", "n": 125, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "126", "r": "main", "n": 126, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "127", "r": "main", "n": 127, "c": "red", "k": "", "t": "詐欺電話（セキュリティソフトで無効）", "m": "−15,000", "a": -15000, "x": null},
{"id": "128", "r": "main", "n": 128, "c": "blue", "k": "job", "t": "講演会の講師に招かれる：給料1回分", "m": "給料", "a": null, "x": null},
{"id": "129", "r": "main", "n": 129, "c": "blue", "k": "family", "t": "孫が誕生！孫ピンを追加", "m": "+5,000", "a": 5000, "x": null},
{"id": "130", "r": "main", "n": 130, "c": "green", "k": "", "t": "町の功労賞", "m": "+10,000", "a": 10000, "x": null},
{"id": "131", "r": "main", "n": 131, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "132", "r": "main", "n": 132, "c": "blue", "k": "duel", "t": "宝くじ最後の挑戦：10が出たら1等", "m": "+100,000", "a": 100000, "x": null},
{"id": "133", "r": "main", "n": 133, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "134", "r": "main", "n": 134, "c": "red", "k": "", "t": "家の耐震工事（家がなければ0）", "m": "−10,000", "a": -10000, "x": null},
{"id": "135", "r": "main", "n": 135, "c": "yellow", "k": "", "t": "給料日", "m": "給料", "a": null, "x": null},
{"id": "136", "r": "main", "n": 136, "c": "gold", "k": "", "t": "退職：退職金＝給料×3。職業カードを返し、以降の黄マスは年金10,000", "m": "+給料×3", "a": null, "x": null},
{"id": "137", "r": "main", "n": 137, "c": "green", "k": "", "t": "退職祝いのパーティー", "m": "+5,000", "a": 5000, "x": null},
{"id": "138", "r": "main", "n": 138, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "139", "r": "main", "n": 139, "c": "blue", "k": "event", "t": "自分史を出版：今払い、ゴール時に＋15,000", "m": "−5,000", "a": -5000, "x": null},
{"id": "140", "r": "main", "n": 140, "c": "red", "k": "", "t": "老眼鏡と補聴器", "m": "−4,000", "a": -4000, "x": null},
{"id": "141", "r": "main", "n": 141, "c": "yellow", "k": "", "t": "年金日", "m": "+10,000", "a": 10000, "x": null},
{"id": "142", "r": "main", "n": 142, "c": "red", "k": "", "t": "孫の運動会でお小遣い：孫1人につき", "m": "−2,000×孫", "a": -2000, "x": "grand"},
{"id": "143", "r": "main", "n": 143, "c": "green", "k": "", "t": "家庭菜園の野菜が品評会で金賞", "m": "+5,000", "a": 5000, "x": null},
{"id": "144", "r": "main", "n": 144, "c": "blue", "k": "item", "t": "アイテムカードを1枚引く", "m": "0", "a": 0, "x": null},
{"id": "145", "r": "main", "n": 145, "c": "blue", "k": "duel", "t": "最後の大勝負：好きな額を賭け、6以上で2倍、5以下で没収", "m": "±賭け金", "a": null, "x": null},
{"id": "146", "r": "main", "n": 146, "c": "red", "k": "", "t": "家のバリアフリー工事（家がなければ0）", "m": "−8,000", "a": -8000, "x": null},
{"id": "147", "r": "main", "n": 147, "c": "yellow", "k": "", "t": "年金日", "m": "+10,000", "a": 10000, "x": null},
{"id": "148", "r": "main", "n": 148, "c": "green", "k": "", "t": "ボランティア活動で感謝状", "m": "+5,000", "a": 5000, "x": null},
{"id": "149", "r": "main", "n": 149, "c": "blue", "k": "event", "t": "家族そろって記念写真：車に乗っているピン1本につき", "m": "+3,000×ピン", "a": 3000, "x": "pins"},
{"id": "150", "r": "main", "n": 150, "c": "gold", "k": "", "t": "ゴール：最終決算。家を売却、アイテムを換金、手形を返済。到着順ボーナス 1位＋50,000／2位＋30,000／3位＋20,000／4位以降＋10,000", "m": "ボーナス", "a": null, "x": null}
];
const JOBS=[
{"n": "会社員", "sal": 20000, "ab": "promo2", "abt": "昇進マスで昇進マーカーを2つもらう", "look": "紺のスーツ、ネクタイ、カバン", "deck": "g"},
{"n": "販売員", "sal": 18000, "ab": "half_item", "abt": "アイテムを買うマスで代金半額", "look": "エプロン、名札", "deck": "g"},
{"n": "コック", "sal": 20000, "ab": "family3", "abt": "家族イベントのマスで＋3,000", "look": "白いコック帽、コックコート", "deck": "g"},
{"n": "美容師", "sal": 19000, "ab": "wed5", "abt": "結婚マス（51）で＋5,000", "look": "黒い服、腰にハサミのポーチ", "deck": "g"},
{"n": "大工", "sal": 22000, "ab": "carp", "abt": "家の購入・リフォーム代が20%引き", "look": "ヘルメット、作業着、工具ベルト", "deck": "g"},
{"n": "バス運転手", "sal": 20000, "ab": "void_car", "abt": "交通事故マスが無効", "look": "制帽、制服、白い手袋", "deck": "g"},
{"n": "農家", "sal": 18000, "ab": "farm", "abt": "給料日に偶数を出すと＋3,000", "look": "麦わら帽子、オーバーオール", "deck": "g"},
{"n": "警察官", "sal": 23000, "ab": "void_scam", "abt": "詐欺マスが無効", "look": "警察帽、青い制服", "deck": "g"},
{"n": "消防士", "sal": 23000, "ab": "void_fire", "abt": "家の被害マス（雨漏り・水漏れ）が無効", "look": "防火服、ヘルメット", "deck": "g"},
{"n": "保育士", "sal": 19000, "ab": "baby3", "abt": "子ども誕生マスで＋3,000", "look": "ピンクのエプロン", "deck": "g"},
{"n": "動画配信者", "sal": 15000, "ab": "stream", "abt": "給料日に9か10を出すと給料3倍", "look": "パーカー、ヘッドホン", "deck": "g"},
{"n": "医者", "sal": 50000, "ab": "doc", "abt": "他の人が健康系の赤マスに止まると5,000受け取る", "look": "白衣、聴診器", "deck": "s"},
{"n": "弁護士", "sal": 45000, "ab": "law", "abt": "他の人が事故・詐欺マスに止まると5,000受け取る", "look": "スーツ、バッジ、書類カバン", "deck": "s"},
{"n": "パイロット", "sal": 48000, "ab": "travel", "abt": "旅行・出張マスで＋10,000", "look": "機長の帽子、金の肩章", "deck": "s"},
{"n": "エンジニア", "sal": 38000, "ab": "patent", "abt": "特許マス（109）の金額が2倍", "look": "ノートPC、チェックシャツ", "deck": "s"},
{"n": "教師", "sal": 30000, "ab": "teach", "abt": "子どもにかかる費用が半額", "look": "カーディガン、指し棒", "deck": "s"},
{"n": "研究者", "sal": 32000, "ab": "research", "abt": "アイテムを2枚引いて1枚選べる", "look": "白衣、眼鏡、フラスコ", "deck": "s"},
{"n": "建築家", "sal": 40000, "ab": "arch", "abt": "家カードの値段が20%引き", "look": "タートルネック、図面ロール", "deck": "s"},
{"n": "獣医", "sal": 36000, "ab": "vet", "abt": "ペット関連マスで＋5,000", "look": "緑の白衣、動物のバッジ", "deck": "s"},
{"n": "ゲームクリエイター", "sal": 35000, "ab": "gamer", "abt": "ルーレット勝負マスの出目に＋1できる", "look": "Tシャツ、コントローラー", "deck": "s"},
{"n": "プロスポーツ選手", "sal": 60000, "ab": "athlete", "abt": "給料日に1を出すとケガで給料0", "look": "ユニフォーム、ボール", "deck": "s"},
{"n": "宇宙飛行士", "sal": 55000, "ab": "astro", "abt": "資格マーカーが必要。1回だけ宇宙旅行ボーナス＋50,000", "look": "白い宇宙服、ヘルメット", "deck": "s"}
];
const ITEMS=[
{"n": "健康保険", "ty": "ins", "c": "health", "eff": "病気・ケガの赤マスが無効", "v": "購入3,000", "val": 3000},
{"n": "自動車保険", "ty": "ins", "c": "car", "eff": "交通事故マスが無効", "v": "購入3,000", "val": 3000},
{"n": "火災保険", "ty": "ins", "c": "fire", "eff": "家の被害マスが無効", "v": "購入4,000", "val": 4000},
{"n": "セキュリティソフト", "ty": "ins", "c": "sec", "eff": "詐欺マスが無効", "v": "購入2,000", "val": 2000},
{"n": "ターボチケット", "ty": "use", "c": "turbo", "eff": "もう一度ルーレットを回せる", "v": "0", "val": 0},
{"n": "ラッキーコイン", "ty": "use", "c": "coin", "eff": "出た数を＋1か−1できる", "v": "0", "val": 0},
{"n": "バックギア", "ty": "use", "c": "back", "eff": "好きな人を3マス戻す（STOPマスは越えない）", "v": "0", "val": 0},
{"n": "おやすみ免除券", "ty": "use", "c": "nap", "eff": "1回休みを無効にする", "v": "0", "val": 0},
{"n": "割引クーポン", "ty": "use", "c": "coupon", "eff": "次の支払いが半額", "v": "0", "val": 0},
{"n": "お祝いブースター", "ty": "use", "c": "boost", "eff": "次にもらうお祝い金が2倍", "v": "0", "val": 0},
{"n": "職業交換チケット", "ty": "use", "c": "swap", "eff": "好きな人と職業カードを交換", "v": "0", "val": 0},
{"n": "宝の地図", "ty": "use", "c": "map", "eff": "回して10が出たら宝を発見", "v": "+50,000", "val": 50000},
{"n": "銀行の金庫カギ", "ty": "use", "c": "key", "eff": "約束手形1枚を利息なしで返せる", "v": "0", "val": 0},
{"n": "金の腕時計", "ty": "col", "c": "watch", "eff": "ゴールで換金", "v": "20,000", "val": 20000},
{"n": "宝石のネックレス", "ty": "col", "c": "neck", "eff": "ゴールで換金", "v": "25,000", "val": 25000},
{"n": "ヴィンテージカー", "ty": "col", "c": "vcar", "eff": "ゴールで換金。コマの車も見た目が変わる", "v": "30,000", "val": 30000},
{"n": "名画", "ty": "col", "c": "paint", "eff": "ゴールで回し、出た数×5,000", "v": "5,000〜50,000", "val": 5000},
{"n": "古いつぼ", "ty": "col", "c": "vase", "eff": "ゴールで回し、1なら0、それ以外は15,000", "v": "0 / 15,000", "val": 0},
{"n": "サイン入りボール", "ty": "col", "c": "ball", "eff": "ゴールで換金", "v": "8,000", "val": 8000},
{"n": "盆栽", "ty": "col", "c": "bonsai", "eff": "ゴールで換金", "v": "12,000", "val": 12000}
];
const HOUSES=[
{"n": "ワンルームマンション", "price": 40000, "sell": 50000, "sellt": "50,000", "look": "小さな3階建てマンションの1室"},
{"n": "平屋", "price": 60000, "sell": 75000, "sellt": "75,000", "look": "赤い瓦屋根、縁側"},
{"n": "ログハウス", "price": 80000, "sell": 100000, "sellt": "100,000", "look": "丸太の壁、煙突"},
{"n": "2階建てファミリーハウス", "price": 90000, "sell": 120000, "sellt": "120,000", "look": "白い壁、青い屋根、庭とブランコ"},
{"n": "タワーマンション", "price": 150000, "sell": "roll25", "sellt": "回して出た数×25,000", "look": "ガラス張りの高層ビル"},
{"n": "海辺の豪邸", "price": 200000, "sell": 280000, "sellt": "280,000", "look": "ヤシの木、プール付き"},
{"n": "お城風の家", "price": 300000, "sell": 400000, "sellt": "400,000", "look": "とんがり屋根の塔、旗"}
];
const STOCKS=[1,2,3,4,5,6,7,8,9,10].map(n=>({n,face:10000,div:5000}));
// ===== ルールエンジン：マスの効果・職業能力・お金・手形・株・ゴール精算 =====
const V={};                         // 表示層（world.js / ui.js が中身を差し込む）
// 追加コース：ドリームトレジャー(D)・キャリアアップ(C)・ギャンブルエリア(G)。中身はあとで setSq で決める
[['看護師',21000,'nurse','病気・ケガの赤マスが無効','ナース服、ナースキャップ','g'],['漁師',19000,'farm','給料日に偶数を出すと＋3,000','ねじりはちまき、長ぐつ','g'],
 ['配達ドライバー',20000,'void_car','交通事故マスが無効','キャップ、作業ベスト','g'],['バリスタ',17000,'half_item','アイテムを買うマスで代金半額','茶色のエプロン','g'],
 ['薬剤師',34000,'nurse','病気・ケガの赤マスが無効','白衣、薬のバッジ','s'],['声優',30000,'stream','給料日に9か10を出すと給料3倍','ヘッドホン','s'],
 ['公認会計士',42000,'void_scam','詐欺マスが無効','スーツ、書類カバン','s'],['漫画家',28000,'stream','給料日に9か10を出すと給料3倍（大ヒット）','ベレー帽、Gペン','s']]
 .forEach(([n,sal,ab,abt,look,deck])=>JOBS.push({n,sal,ab,abt,look,deck}));
[['デザイナー',24000,'patent','特許マス（109）の金額が2倍','黒い服、メガネ、ベレー帽','g'],['花屋',18000,'wed5','結婚マス（51）で＋5,000','緑のエプロン、花束','g'],
 ['パティシエ',21000,'family3','家族イベントのマスで＋3,000','白いコック帽、ピンクのエプロン','g'],['カメラマン',22000,'travel','旅行・出張マスで＋10,000','カメラ、カーキの上着','g'],
 ['介護士',20000,'nurse','病気・ケガの赤マスが無効','水色の制服、白いエプロン','g'],['郵便配達員',19000,'void_car','交通事故マスが無効','赤い制服、配達かばん','g'],
 ['飼育員',19000,'vet','ペット関連マスで＋5,000','緑の作業着、帽子','g'],['電気工事士',23000,'carp','家の購入・リフォーム代が20%引き','黄色いヘルメット、工具ベルト','g'],
 ['ミュージシャン',26000,'stream','給料日に9か10を出すと給料3倍（大ヒット）','黒い服、ギター','s'],['作家',29000,'research','アイテムを2枚引いて1枚選べる','メガネ、ベレー帽、ペン','s'],
 ['税理士',40000,'void_scam','詐欺マスが無効','スーツ、メガネ、電卓','s'],['映画監督',36000,'gamer','ルーレット勝負マスの出目に＋1できる','黒い服、メガホン','s'],
 ['通訳',33000,'travel','旅行・出張マスで＋10,000','白いシャツ、ヘッドセット','s']]
 .forEach(([n,sal,ab,abt,look,deck])=>JOBS.push({n,sal,ab,abt,look,deck}));
const BR={U:[12,'20','21'],W:[8,'20','21'],S:[10,'80','81'],R:[10,'80','81'],D:[8,'86','90'],C:[8,'86','90'],G:[8,'120','124']};
['D','C','G'].forEach(r=>{for(let n=1;n<=BR[r][0];n++)SQDATA.push({id:r+n,r,n,c:'blue',k:'event',t:'',m:'0',a:null,x:null})});
const SQ={};SQDATA.forEach(s=>{s.t=yen(s.t);s.m=yen(s.m);SQ[s.id]=s});
SQ['15'].t='ペットをむかえる。犬か猫を選べる（ペットピンが車に乗る）';SQ['102'].t='ペットに赤ちゃんが生まれる。犬か猫を選んでペットピン追加';
JOBS.forEach(j=>j.abt=yen(j.abt));ITEMS.forEach(i=>{i.eff=yen(i.eff);i.v=yen(i.v)});HOUSES.forEach(h=>h.sellt=yen(h.sellt));   // 通貨は円
const NUM_JOB={};JOBS.forEach(j=>NUM_JOB[j.n]=j);
// お宝カード（コレクション）を7種→15種に：追加8種（ゴールで換金）
[['fossil','恐竜の化石',40000],['meteor','隕石',28000],['ukiyoe','浮世絵',24000],['katana','骨董の刀',36000],
 ['wine','ビンテージワイン',15000],['goldcoin','純金のコイン',30000],['oldmap','古地図',18000],['figure','限定フィギュア',10000]]
 .forEach(([c,n,v])=>ITEMS.push({n,ty:'col',c,eff:'ゴールで換金',v:v.toLocaleString('en-US'),val:v}));
const ITEM_BY_CODE={};ITEMS.forEach(i=>ITEM_BY_CODE[i.c]=i);
const COLOR_NAME={yellow:'給料日',green:'ラッキー',red:'ピンチ',blue:'イベント',gold:'STOP'};
const HEAD_COLOR={yellow:'#e6a800',green:'#2fb36f',red:'#e8454c',blue:'#3f8cff',gold:'#c98a00'};
const TUITION=50000,NEWLIFE=20000;                        // 大学の学費／社会人の新生活の準備費
const NOTE_INT=2000;                                      // 手形1枚につき、給料日ごとの利息
const NOTE_LOAN=20000,NOTE_BACK=25000,PIN_MAX=6;

const G={players:[],cur:0,order:[],stockOwner:Array(11).fill(null),deckG:[],deckS:[],deckI:[],discI:[],
  houseTaken:Array(HOUSES.length).fill(false),turnNo:0,over:false,awaiting:null,logs:[]};

/* ---------- 位置・経路 ---------- */
const STOP_EXTRA=new Set(['W1','U12','41','C4']);const PASS_PROMO=new Set(['29','68','91','C2','C6']);   // 昇進マスは一時停止（通過でも昇進して、そのまま進む）
//          // 就職・卒業・昇進（ランクアップ）・転職のマスも必ず止まる
const isStop=s=>s.c==='gold'||STOP_EXTRA.has(s.id);   // STOPマス（就職マスW1・卒業U12も必ず止まる）
function chapterOf(key){
  const s=SQ[key]; if(s.r!=='main')return {U:0,W:0,S:2,R:2,D:3,C:3,G:4}[s.r];
  const n=s.n; return n<=20?0:n<=50?1:n<=80?2:n<=110?3:n<=135?4:5;
}
const chapterLabel=key=>{const s=SQ[key];return s&&(s.r==='S'||s.r==='R')?3:chapterOf(key)};   // 表示用：安定・挑戦ルート（42〜45歳）は第4章
const CHAPTER_NAME=['第1章 青春編','第2章 社会人編','第3章 家族編','第4章 中年・挑戦編','第5章 成熟編','第6章 ゴール編'];
function nextKey(p,key=p.pos){
  const s=SQ[key];
  if(s.r==='main'){
    if(s.n===150)return null;
    if(s.n===20)return p.route==='W'?'W1':'U1';
    if(s.n===80)return p.route2==='R'?'R1':'S1';
    if(s.n===86&&(p.route3==='D'||p.route3==='C'))return p.route3+'1';
    if(s.n===120&&p.route4==='G')return 'G1';
    return String(s.n+1);
  }
  const b=BR[s.r];return s.n<b[0]?s.r+(s.n+1):b[2];
}
function prevKey(p,key){
  const s=SQ[key];
  if(s.r==='main'){
    if(s.n===1)return null;
    if(s.n===21)return p.route==='W'?'W8':'U12';
    if(s.n===81)return p.route2==='R'?'R10':'S10';
    if(s.n===90&&(p.route3==='D'||p.route3==='C'))return p.route3+'8';
    if(s.n===124&&p.route4==='G')return 'G8';
    return String(s.n-1);
  }
  return s.n===1?BR[s.r][1]:s.r+(s.n-1);
}

/* ---------- 年齢（盤上の位置から決める） ---------- */
const AGE20=[0,3,5,6,7,8,9,10,10,11,12,13,14,15,15,16,18,18,18,18];   // マス1〜20の年齢（17=18歳で免許）
const AGE_A=[[1,0],[20,18],[21,22],[50,30],[80,42],[81,45],[110,55],[135,64],[136,65],[150,100]];   // ゴールは100歳
function ageOfKey(key){
  const s=SQ[key];let n;
  if(s.r==='main'&&s.n<=20)return AGE20[s.n-1];
  if(s.r==='main')n=s.n;
  else{const b=BR[s.r],a=+b[1],e=+b[2];n=a+(e-a)*s.n/(b[0]+1)}
  for(let i=1;i<AGE_A.length;i++){
    if(n<=AGE_A[i][0]){const[a0,g0]=AGE_A[i-1],[a1,g1]=AGE_A[i];return Math.floor(g0+(g1-g0)*(n-a0)/(a1-a0))}
  }
  return 100;
}

/* ---------- 幸福度と履歴（最後にグラフで見られる） ---------- */
function happinessOf(p){return Math.round(clamp(p.happy===undefined?100:p.happy,0,100))}   // 幸せレベル：100から始まり、出来事で上下する
function recordHist(p){
  if(!G.hist)G.hist={};
  (G.hist[p.id]||(G.hist[p.id]=[])).push({a:ageOfKey(p.pos),w:assetsOf(p),h:happinessOf(p)});
}

/* ---------- 乗り物：ベビーカー → 自転車 → 車（免許）→ 車椅子（免許返納） ---------- */
const VORDER={stroller:0,bike:1,car:2,chair:3,echair:3,scooter:3};
const OLD_VEH=[['chair','手動車椅子',0],['echair','電動車椅子',80000],['scooter','シニアカー',200000]];   // 80歳で選ぶ（足りない分は約束手形）
const vehicleOfAge=(a,p)=>a<5?'stroller':a<18?'bike':a<80?'car':(p.oldVeh||'chair');
const VEH_MSG={bike:['🚲 自転車デビュー！','ベビーカーを卒業して、自転車に乗れるように！'],car:['🚗 免許を取って車に！','18歳！ 免許を取って、車に乗りかえ！'],
  chair:['🧓 免許返納… 手動車椅子に','80歳。免許を返納して、手動車椅子に'],
  echair:['🧓 免許返納… 電動車椅子に','80歳。免許を返納して、電動車椅子に'],
  scooter:['🧓 免許返納… シニアカーに！','80歳。免許を返納して、シニアカーに']};
const vGroup=v=>VORDER[v]===3?'old':v;
const vehicleStop=p=>{const a=ageOfKey(p.pos);return (a<5?'stroller':a<18?'bike':a<80?'car':'old')!==vGroup(p.vstage)};   // 乗り物が変わる年齢のマス（通過するときは一時停止して乗りかえる）
async function checkVehicle(p){
  const age=ageOfKey(p.pos);
  if(age>=80&&!p.oldVeh){                                    // 80歳：免許返納。乗り物は自分で選ぶ
    const a=assetsOf(p),d=a<600000?0:a<1200000?1:2,diff=i=>OLD_VEH[i][2]-OLD_VEH[d][2];   // 総資産で「標準」が決まる
    const i=await ask(p,{head:'🧓 80歳：免許返納',color:'#8a6a4a',title:'これからの乗り物を選ぼう',text:`あなたの総資産だと、標準は<b>${OLD_VEH[d][1]}</b>です。<br><small>グレードを上げると差額を払い、下げると差額がもらえます（足りない分は約束手形）</small>`,
      btns:OLD_VEH.map((v,k)=>`${v[1]}（${k===d?'標準・0円':diff(k)>0?'グレードアップ −'+fmt(diff(k))+'円':'グレードダウン +'+fmt(-diff(k))+'円'}）`),pick:p.risk>.8?Math.min(2,d+1):p.risk<.15?Math.max(0,d-1):d,col:true});
    p.oldVeh=OLD_VEH[i][0];const c=diff(i);if(c>0)await pay(p,c,{discount:false});else if(c<0)await income(p,-c);
  }
  const v=vehicleOfAge(age,p);
  if(v===p.vstage)return;
  const up=VORDER[v]>VORDER[p.vstage];p.vstage=v;
  if(up&&VEH_MSG[v]){V.banner(VEH_MSG[v][0]);say(p,`${p.name}：${VEH_MSG[v][1]}`);Sound.good();await sleep(900)}
  V.pins(p);
}

/* ---------- プレイヤー ---------- */
function newPlayer(id,name,cpu,color,cloth,gender,look){
  look=look||{};
  return{id,name,cpu,color,skin:look.skin,hair:look.hair,style:look.style,risk:Math.random(),newCar:false,wedding:0,cloth:cloth??color,gender:gender||'n',pos:'1',route:null,route2:null,cash:30000,notes:0,job:null,promo:0,qual:0,items:[],houses:[],stocks:[],
    spouse:false,lover:false,kids:0,pets:0,grand:0,skip:0,again:false,bonus:0,doubleNext:false,redShield:0,retired:false,
    president:false,abroad:false,memory:false,book:false,carLevel:0,coupon:false,booster:false,halfPay:false,astroUsed:false,
    finished:false,rank:0,lastRoll:0,report:[],spouseInfo:null,petList:[],loverInfo:null,affairInfo:null,kidList:[],jobless:0,spouseJobless:0,weddingCar:0,vstage:'stroller',oldVeh:null,route3:null,route4:null,joy:0,happy:100,bizTitle:'',settled:false,inJail:false,bonusTotal:0,chased:false,jobRank:0,tickets:[]};
}
const active=()=>G.players.filter(q=>!q.finished);
const others=p=>G.players.filter(q=>q!==p&&!q.finished);
const jobAb=p=>p.job&&!p.retired?p.job.ab:null;
const has=(p,c)=>p.items.some(i=>i.c===c);
function takeItem(p,c){const i=p.items.findIndex(x=>x.c===c);if(i<0)return null;return p.items.splice(i,1)[0]}
function pinsOf(p){return Math.min(PIN_MAX,1+((p.spouse||p.lover)?1:0)+p.kids+p.pets+p.grand)}
function mulCount(p,x){
  switch(x){case 'others':return others(p).length;case 'kids':return p.kids;case 'grand':return p.grand;
    case 'pins':return pinsOf(p);case 'stocks':return p.stocks.length;default:return 1}
}
const SAL_MULT=.75;                                        // 難易度：給料を少し下げる
const RANK_UP={'看護師':['看護師長',1.3],'漁師':['船団の網元',1.35],'配達ドライバー':['配送センター長',1.25],'バリスタ':['カフェオーナー',1.4],'薬剤師':['薬局長',1.3],'声優':['人気声優',1.5],'公認会計士':['監査法人のパートナー',1.35],'漫画家':['大ヒット漫画家',1.5],'会社員':['課長',1.3],'販売員':['店長',1.3],'コック':['料理長',1.35],'美容師':['人気スタイリスト',1.35],'大工':['棟梁',1.3],'バス運転手':['運行主任',1.25],
 '農家':['大地主',1.3],'警察官':['警部',1.3],'消防士':['消防隊長',1.3],'保育士':['園長先生',1.3],'動画配信者':['登録者100万人の配信者',1.5],
 '医者':['院長',1.35],'弁護士':['敏腕パートナー弁護士',1.35],'パイロット':['機長',1.3],'エンジニア':['CTO',1.4],'教師':['校長先生',1.3],'研究者':['教授',1.3],
 '建築家':['巨匠建築家',1.4],'獣医':['動物病院の院長',1.35],'ゲームクリエイター':['ゲームディレクター',1.4],'プロスポーツ選手':['日本代表のスター選手',1.4],'宇宙飛行士':['船長（コマンダー）',1.3]};
Object.assign(RANK_UP,{'デザイナー':['アートディレクター',1.4],'花屋':['フラワーショップ店長',1.3],'パティシエ':['シェフ・パティシエ',1.4],'カメラマン':['人気フォトグラファー',1.4],'介護士':['介護施設の施設長',1.3],'郵便配達員':['郵便局長',1.3],
 '飼育員':['動物園の園長',1.3],'電気工事士':['電気工事会社の社長',1.35],'ミュージシャン':['ヒットメーカー',1.5],'作家':['ベストセラー作家',1.5],'税理士':['税理士法人の代表',1.35],'映画監督':['巨匠監督',1.45],'通訳':['国際会議の同時通訳',1.3]});
const rankMult=p=>p.jobRank&&p.job&&RANK_UP[p.job.n]?RANK_UP[p.job.n][1]:1;
const rankName=p=>p.job?(p.jobRank&&RANK_UP[p.job.n]?RANK_UP[p.job.n][0]:p.job.n):'';
JOBS.forEach(j=>j.sal=Math.round(j.sal*SAL_MULT/500)*500);                     // 難易度：職業カードの給料そのものを下げる（表示と実際が一致）
const salaryOf=p=>p.retired?10000:Math.round(((p.job?p.job.sal*rankMult(p):10000)+p.promo*5000)*(p.halfPay?.5:1));
function assetsOf(p){   // 現在の総資産（見込み）
  let v=p.cash-p.notes*NOTE_BACK+p.stocks.length*10000+(p.memory?50000:0)+(p.book?15000:0);
  p.houses.forEach(h=>v+=h.sell==='roll25'?137500:h.sell);
  p.items.forEach(i=>{if(i.ty==='col')v+=i.c==='paint'?27500:i.c==='vase'?12000:i.val});
  return v;
}
function say(p,msg){V.toast(msg);V.log(msg)}

/* ---------- お金 ---------- */
const CHASE_ON=3,CHASE_OFF=2;                          // 手形が3枚以上で取り立て屋が来て、2枚以下に返済すると引き上げる
async function checkChase(p){
  if(p.finished){if(p.chased){p.chased=false;await V.thugsLeave(p)}return}
  if(!p.chased&&p.notes>=CHASE_ON){
    p.chased=true;joy(p,-6);V.banner('🕶 取り立て屋が現れた！');
    say(p,`${p.name}：約束手形が${p.notes}枚… 黒い車の取り立て屋が付きまといます（${CHASE_OFF}枚以下に返済するまで）`);
    await V.thugsArrive(p);
  }else if(p.chased&&p.notes<=CHASE_OFF){
    p.chased=false;joy(p,4);say(p,`${p.name}：手形を返して、取り立て屋は引き上げていった`);
    await V.thugsLeave(p);
  }
}
async function ensureCash(p,amt){          // 足りなければ約束手形を自動発行
  while(p.cash<amt){
    p.notes++;p.cash+=NOTE_LOAN;joy(p,-2);
    say(p,`${p.name}：約束手形を発行（+${fmt(NOTE_LOAN)}円／返済${fmt(NOTE_BACK)}）`);
    Sound.stamp();await V.noteStamp(p);V.hud();
    await checkChase(p);
  }
}
async function income(p,amt,o={}){          // 銀行 or 他プレイヤーからもらう
  if(amt<=0)return 0;
  if(o.celebrate&&p.booster){amt*=2;p.booster=false;say(p,'お祝いブースターで2倍！')}
  p.cash+=amt;await V.bills(o.from||'bank',p,amt,'up');V.hud();return amt;
}
async function pay(p,amt,o={}){             // 銀行 or 他プレイヤーへ払う
  if(amt<=0)return 0;
  if(o.discount!==false&&p.coupon){amt=Math.ceil(amt/2);p.coupon=false;say(p,'割引クーポンで半額！')}
  await ensureCash(p,amt);p.cash-=amt;
  if(o.to)o.to.cash+=amt;
  await V.bills(p,o.to||'bank',amt,'down');V.hud();return amt;
}
async function gifts(p,per,label){          // 全員からお祝い金（人数ぶん）
  let dbl=false;if(p.booster){dbl=true;p.booster=false;say(p,'お祝いブースターで2倍！')}
  for(const q of others(p))await pay(q,per*(dbl?2:1),{to:p,discount:false});
  V.log(`${p.name}：${label} 全員からお祝い`);
}
async function payday(p,key,passing){
  if(!p.spouse)joy(p,.3);                                  // 独身は、自由な時間と趣味でじわっと幸せ（既婚・子持ちと並べるように）
  let s=salaryOf(p),note='';
  const a=jobAb(p),r=p.lastRoll;
  if(!p.retired&&p.job){
    if(a==='stream'&&(r===9||r===10)){s*=3;note='（バズって給料3倍！）'}
    if(a==='athlete'&&r===1){s=0;note='（ケガで給料0…）'}
    if(a==='farm'&&r%2===0){s+=3000;note='（偶数ボーナス+3,000）'}
  }
  if(key==='R10'&&p.president){s*=2;note='（社長マーカーで2倍）'}
  if(G.econ&&G.turnNo<=G.econ.until&&!p.retired){s=Math.round(s*G.econ.mult);note+=`（${G.econ.name}：給料×${G.econ.mult}）`}
  if(p.jobless>0&&!p.retired){p.jobless--;s=Math.round(s*.3);note+='（失業中：失業手当は30%）'}
  if(p.spouseInfo&&!p.retired&&p.spouseInfo.bonus){
    if(p.spouseJobless>0){p.spouseJobless--;note+=`（${p.spouseInfo.name}さんが失業中で共働きなし）`}
    else{s+=p.spouseInfo.bonus;note+=`（${p.spouseInfo.name}さんの共働き+${fmt(p.spouseInfo.bonus)}円）`}
  }
  if(a==='astro'&&!p.astroUsed){p.astroUsed=true;s+=50000;note='（宇宙旅行ボーナス+50,000）'}
  if(s>0){say(p,`${passing?'給料日を通過！':'給料日！'}${p.retired?'年金':'給料'} +${fmt(s)}円 ${note}`);await income(p,s);Sound.good()}
  else say(p,`給料日… ${note}`);
  if(p.affairInfo){say(p,`愛人（${p.affairInfo.name}）への出費 −3,000円`);await pay(p,3000,{discount:false});
    if(p.spouse&&p.spouseInfo&&Math.random()<.12){await LIFE.exposed.run(p);joy(p,LIFE_JOY.exposed||0);V.hud()}}      // 給料日ごとに、ばれるかも（不倫発覚）
  if(p.notes>0){                                            // 借金の重み：給料日ごとに利息、取り立て屋がいれば強制返済
    const it=NOTE_INT*p.notes;say(p,`約束手形${p.notes}枚の利息 −${fmt(it)}円`);await pay(p,it,{discount:false});
    if(p.chased&&p.cash>=NOTE_BACK+5000){say(p,'🕶 取り立て屋に、手形1枚ぶんを取り立てられた！');await repayNotes(p,1)}
  }
}

async function repayNotes(p,n){            // 財布から、いつでも約束手形を返済（1枚25,000円）
  n=Math.min(n,p.notes,Math.floor(p.cash/NOTE_BACK));
  if(n<=0||p.finished)return false;
  p.notes-=n;p.cash-=n*NOTE_BACK;
  say(p,`${p.name}：約束手形を${n}枚 返済（${fmt(n*NOTE_BACK)}円）`);Sound.stamp();
  await V.bills(p,'bank',n*NOTE_BACK);V.hud();await checkChase(p);return true;
}

/* ---------- 選択肢 / カード ---------- */
const plain=t=>String(t||'').replace(/<[^>]*>/g,'').slice(0,34);
function ask(p,o){if(o.title)G.ctx=plain(o.title);return V.card(Object.assign({cpu:p.cpu,pick:0},o),p)}
function joy(p,n){p.happy=clamp((p.happy===undefined?100:p.happy)+n,0,100)}        // 人生の出来事で上下する「気持ち」
async function showSq(p,sq,note=''){
  const kindTxt={item:'アイテム',duel:'勝負',family:'家族',job:'職業',event:'イベント',lottery:'宝くじ'}[sq.k]||'';
  const head=`${sq.id.match(/^\d/)?'マス '+sq.id:'ルート '+sq.id}（${ageOfKey(sq.id)}歳）　${COLOR_NAME[sq.c]}${kindTxt?'・'+kindTxt:''}`;
  let amt='';
  if(sq.a!==null&&sq.a!==0){amt=(sq.a>0?'+':'−')+fmt(Math.abs(sq.a))+'円'+(sq.x?'×'+{others:'人数',kids:'子ども',grand:'孫',pins:'ピン',stocks:'株券'}[sq.x]:'')}
  else if(sq.m!=='0')amt=sq.m;
  if(note)amt='';
  await ask(p,{head,color:HEAD_COLOR[sq.c],title:sq.t,text:note?`<small>（${note}）</small>`:'',amt,amtCls:sq.a>0?'plus':sq.a<0?'minus':'',btns:['OK'],sq});
}
async function spin(p,purpose='duel',label){                 // 何のためのルーレットかを、画面に出す
  const lb=label||(purpose==='move'?`${p.name} の移動（出た数だけ進む）`:purpose==='bonus'?'ボーナスルーレット（10,000円 × 出た数）':G.ctx||'運だめし');
  return V.roulette(p,purpose,lb);
}   // 回す→止める（結果は止めた瞬間に決まる）
async function duelRoll(p,win){             // ルーレット勝負（ゲームクリエイターは+1できる）
  let r=await spin(p,'duel');
  if(jobAb(p)==='gamer'&&r<10&&(!win||(!win(r)&&win(r+1)))){r++;say(p,'ゲームクリエイターの能力で出目+1！')}
  say(p,`${p.name} の出目：${r}`);return r;
}

/* ---------- アイテム ---------- */
function buildItemDeck(){G.deckI=shuffle(ITEMS.map(i=>({...i})))}
function takeItemCard(){
  if(!G.deckI.length&&G.discI.length){G.deckI=shuffle(G.discI);G.discI=[]}
  return G.deckI.shift()||null;
}
function itemProfileHtml(it){                            // アイテム／お宝カード（結婚相手のプロフィールカードと同じ形式）
  const tyName={ins:'保険',use:'使い切り',col:'お宝'}[it.ty],bg={ins:'#cfe0ff',use:'#e4dbff',col:'#ffe9a8'}[it.ty];
  return `<div class="pimg emo" style="background:${bg}">${ITEM_ICON[it.c]||'🎁'}</div><div class="pi"><span class="ptag">${tyName}</span> <b>${esc(it.n)}</b><br>${esc(it.eff)}${it.ty==='col'?`<br><small class="plus">💰 ゴールでの価値：${esc(it.v)}</small>`:''}</div>`;
}
async function handleItem(p,it){
  if(it.ty==='ins'){
    let price=it.val;if(jobAb(p)==='half_item')price=Math.ceil(price/2);
    const dup=has(p,it.c);
    const buyPick=(!dup&&p.cash>=price*3)?0:1;
    const i=await ask(p,{head:'アイテムカード（保険）',color:'#3f8cff',title:'保険カードが出た！',text:`<div class="prof zoomprof">${itemProfileHtml(it)}</div>購入代金 <b>${fmt(price)}円</b>${jobAb(p)==='half_item'?'（販売員で半額）':''}${dup?'<br>※すでに持っています':''}`,btns:['買う','やめる'],pick:buyPick});
    if(i===0){await pay(p,price);p.items.push(it);say(p,`${p.name}：${it.n}を購入`)}
    else G.discI.push(it);
  }else{
    await ask(p,{head:it.ty==='col'?'💎 お宝カード':'アイテムカード（使い切り）',color:it.ty==='use'?'#8e6bff':'#e6a800',title:it.ty==='col'?'お宝を手に入れた！':'アイテムカードが出た！',text:'<small>タップして受け取る</small>',btns:[itemProfileHtml(it)],profile:true,wide:true,col:true,pick:0});
    p.items.push(it);say(p,`${p.name}：${it.n}を手に入れた`);
  }
  V.hud();
}
function itemWorth(it){return it.ty==='col'?(it.c==='paint'?27500:it.c==='vase'?12000:it.val):it.ty==='ins'?it.val:1500}
async function drawItem(p,count=1){
  for(let n=0;n<count;n++){
    let it;
    if(jobAb(p)==='research'){
      const a=takeItemCard(),b=takeItemCard();
      if(a&&b){
        const i=await ask(p,{head:'研究者の能力：2枚から1枚選ぶ',color:'#8e6bff',title:'どちらにする？',text:'<small>タップして決定</small>',btns:[itemProfileHtml(a),itemProfileHtml(b)],profile:true,wide:true,col:true,pick:itemWorth(a)>=itemWorth(b)?0:1});
        it=i===0?a:b;G.deckI.push(i===0?b:a);
      }else it=a||b;
    }else it=takeItemCard();
    if(!it){say(p,'アイテムの山札が空です');continue}
    await handleItem(p,it);
  }
}

/* ---------- 職業 ---------- */
function buildJobDecks(){G.deckG=shuffle(JOBS.filter(j=>j.deck==='g').map(j=>({...j})));G.deckS=shuffle(JOBS.filter(j=>j.deck==='s').map(j=>({...j})))}
function drawJob(p,deck){
  const d=deck==='g'?G.deckG:G.deckS;
  for(let t=0;t<d.length;t++){const j=d.shift();
    if(j.ab==='astro'&&p.qual<1){d.push(j);continue}   // 宇宙飛行士は資格マーカーが必要
    return j}
  return null;
}
function returnJob(j){if(!j)return;(j.deck==='g'?G.deckG:G.deckS).push(j)}
function jobCardHtml(j){const r=RANK_UP[j.n];return `<b>${j.n}</b>（給料 ${fmt(j.sal)}円）<br>${j.abt}${r?`<br><small>✨ランクアップ後：${r[0]}（給料×${r[1]}）</small>`:''}`}
function jobProfileHtml(j,p){                           // 職業カード（結婚相手のプロフィールカードと同じ形式）
  const r=RANK_UP[j.n];
  return `<img class="pimg" src="${portrait(j,p,0)}" alt=""><div class="pi"><span class="ptag">${j.deck==='s'?'専門職':'一般職'}</span> <b>${esc(j.n)}</b><br>💴 給料 ${fmt(j.sal)}円<br>💬 ${esc(j.abt)}${r?`<br><small class="plus">✨ランクアップ後：${esc(r[0])}（給料×${r[1]}）</small>`:''}</div>`;
}
async function chooseJob(p,deck,count,title,mayKeep=false){
  const n=count+(p.abroad&&deck==='s'?1:0);if(p.abroad&&deck==='s'){say(p,'留学経験で1枚多く引けます')}
  const cur=mayKeep&&p.job?Math.round(p.job.sal*rankMult(p)):0;      // 転職・ヘッドハンティング：いまの給料（ランクアップ後ならその給料）より高い求人だけが来る
  const pool=[],rej=[];
  for(const dk of (cur?(deck==='g'?['g','s']:['s','g']):[deck])){
    if(pool.length)break;                                       // 同じ山で見つかれば、そのまま。なければ、もう一方の山からも探す
    for(let t=0;t<80&&pool.length<n;t++){const j=drawJob(p,dk);if(!j)break;if(!cur||j.sal>cur)pool.push(j);else rej.push(j)}
  }
  rej.forEach(returnJob);
  if(!pool.length){
    if(cur){say(p,`いまの給料（${fmt(cur)}円）より高い求人はなかった`);await ask(p,{head:title,color:'#8e6bff',title:'いい求人は来なかった…',text:`いまの給料 <b>${fmt(cur)}円</b>${p.jobRank?'（ランクアップ後）':''}より高い求人がありませんでした。今の仕事を続けます`,btns:['OK'],pick:0})}
    else say(p,'職業カードの山札が空です');
    return;
  }
  const val=j=>j.sal+(j.ab==='athlete'?-8000:0)+(j.ab==='stream'?4000:0);
  let best=0;pool.forEach((j,i)=>{if(val(j)>val(pool[best]))best=i});
  const btns=pool.map(j=>jobProfileHtml(j,p));
  if(mayKeep)btns.push('↩ 転職するのをやめる');
  const i=await ask(p,{head:title,color:'#8e6bff',title:'職業カードから選ぼう',text:cur?`<small>いまの給料 ${fmt(cur)}円${p.jobRank?'（ランクアップ後）':''}より高い求人だけが届きます。タップして決定</small>`:'<small>タップして決定</small>',btns,profile:true,profileN:pool.length,wide:true,
    pick:best,col:true});
  if(i>=pool.length){pool.forEach(returnJob);return}
  const chosen=pool[i];pool.forEach((j,k)=>{if(k!==i)returnJob(j)});
  returnJob(p.job);p.job=chosen;p.jobRank=0;V.hud();V.pins(p);
  say(p,`${p.name} は「${chosen.n}」になった！`);Sound.good();
  await photoCard(p,'💼 新しい職業','#3f8cff',`${esc(p.name)} は「${esc(chosen.n)}」になった！`,photoOf('jobPhoto',p,chosen.n),`${p.name}、${chosen.n}になりました！`);
}

/* ---------- 赤マス（保険・特殊能力・健康／事故／詐欺） ---------- */
const INS_FOR={'8':'health','37':'health','83':'health','27':'car','43':'sec','127':'sec','67':'fire','114':'fire'};
const ABIL_VOID={'27':'void_car','43':'void_scam','127':'void_scam','67':'void_fire','114':'void_fire'};
const HEALTH_CAT=new Set(['8','37','83','98','122','140']);
const LAW_CAT=new Set(['27','43','127']);
const HOUSE_REQ=new Set(['S4','90','134','146']);
const KID_COST=new Set(['56','64','86','108','S7','115']);
const PET_SQ=new Set(['15','58','62','102']);
const TRAVEL_SQ=new Set(['46','S7','106','123']);
async function redSq(p,sq){
  let amt=Math.abs(sq.a||0)*(sq.x?mulCount(p,sq.x):1);
  if(HOUSE_REQ.has(sq.id)&&!p.houses.length){say(p,'家を持っていないので0円');return}
  if(amt===0){say(p,'0円（対象なし）');return}
  if(p.redShield>0){p.redShield--;say(p,'人間ドックの効果で無効！');Sound.good();return}
  const ins=INS_FOR[sq.id];
  if(ins&&has(p,ins)){say(p,`${ITEM_BY_CODE[ins].n}で無効！`);Sound.good();return}
  if(ins==='health'&&jobAb(p)==='nurse'){say(p,`${p.job.n}の特殊能力で無効！`);Sound.good();return}
  const ab=ABIL_VOID[sq.id];
  if(ab&&jobAb(p)===ab){say(p,`${p.job.n}の特殊能力で無効！`);Sound.good();return}
  if(KID_COST.has(sq.id)&&jobAb(p)==='teach'){amt=Math.ceil(amt/2);say(p,'教師の特殊能力で半額！')}
  if(sq.id==='90'&&jobAb(p)==='carp'){amt=Math.round(amt*.8);say(p,'大工の特殊能力で20%引き！')}
  Sound.bad();joy(p,-2);await pay(p,amt);
  for(const q of others(p)){     // 医者・弁護士の特殊能力（銀行から受け取る）
    if(jobAb(q)==='doc'&&HEALTH_CAT.has(sq.id)){say(q,`${q.name}（医者）が5,000円受け取る`);await income(q,5000)}
    if(jobAb(q)==='law'&&LAW_CAT.has(sq.id)){say(q,`${q.name}（弁護士）が5,000円受け取る`);await income(q,5000)}
  }
}

/* ---------- 家 ---------- */
function housePrice(p,h){let x=h.price;const a=jobAb(p);if(a==='carp'||a==='arch')x=Math.round(x*.8);return x}
async function buyHouse(p){
  const avail=HOUSES.map((h,i)=>({h,i})).filter(o=>!G.houseTaken[o.i]);
  const btns=avail.map(o=>`${o.h.n}　${fmt(housePrice(p,o.h))}`);btns.push('買わない');
  const jd=jobAb(p)==='carp'||jobAb(p)==='arch';
  // CPU：現金に余裕がある範囲で最も高い家（売却益が大きい）
  let pick=btns.length-1;
  const loan=p.risk>.6?60000:p.risk>.3?0:-12000;           // CPU：性格によっては、ローン（約束手形）を組んででも買う
  avail.forEach((o,k)=>{const pr=housePrice(p,o.h);if(p.cash+loan>=pr&&(pick===btns.length-1||pr>housePrice(p,avail[pick].h)))pick=k});
  const i=await ask(p,{head:'マス70　家を買う',color:'#c98a00',title:'家カードから1軒選ぼう',text:`ゴールで売却額を受け取れます。<b>お金が足りない分は、約束手形（住宅ローン）で買えます</b>${jd?'<br>（特殊能力で20%引き）':''}<br><small>${avail.map(o=>`${o.h.n}：売却 ${o.h.sellt}`).join('<br>')}</small>`,btns,pick,col:true});
  if(i>=avail.length)return;
  const o=avail[i];await pay(p,housePrice(p,o.h),{discount:true});
  G.houseTaken[o.i]=true;p.houses.push(o.h);joy(p,6);V.hud();
  say(p,`${p.name}：${o.h.n}を購入！`);
  await V.buildHouse(p,o.h);                       // 家にズーム → ボン！！と立つ → 約5秒しっかり見せる
  {                                                           // 家の写真と家族写真を、いちどに2枚。それぞれの下の「保存」で選んで保存できる
    const u1=photoOf('housePhoto',p,o.h,false),u2=(p.spouse||p.lover||p.kidList.length||p.pets)?photoOf('housePhoto',p,o.h,true):'';
    if(u1)await ask(p,{head:'🏠 マイホーム！',color:'#c98a00',title:`わ〜い！ ${esc(p.name)} の ${esc(o.h.n)} が建ったよ！`,
      text:`<div class="keeprow">${keepsake(u1,`${p.name} の ${o.h.n} が建ちました！`).replace('画像を保存','家の写真を保存')}${u2?keepsake(u2,`${p.name} 一家、新しい家の前で`).replace('画像を保存','家族写真を保存'):''}</div>${/マンション/.test(o.h.n)?'<small>買った部屋に、明かりがともりました</small>':''}`,btns:['OK'],pick:0,wide:true});
  }
}

/* ---------- 勝負・賭け ---------- */
async function rankSpin(players,title){      // 全員で回して最大の人（同点は再勝負）
  let cand=players.slice();
  for(let round=0;round<4;round++){
    const res=[];for(const q of cand){res.push([q,await duelRoll(q)])}
    const mx=Math.max(...res.map(x=>x[1]));cand=res.filter(x=>x[1]===mx).map(x=>x[0]);
    if(cand.length===1)return cand[0];say(cand[0],'同点！ 再勝負');
  }
  return cand[0];
}
async function betSquare(p,max,winMsg){
  const opts=[0,10000,30000,50000].filter(v=>v<=max);
  const leader=G.players.every(q=>q===p||assetsOf(q)<=assetsOf(p));
  const pick=leader?1:opts.length-1;
  const i=await ask(p,{head:'賭けの勝負',color:'#3f8cff',title:'いくら賭ける？',text:`6以上で2倍、5以下で没収<br>現金 ${fmt(p.cash)}円`,btns:opts.map(v=>v?fmt(v)+'円':'賭けない'),pick,col:true});
  const bet=opts[i];if(!bet)return;
  const r=await duelRoll(p,x=>x>=6);
  if(r>=6){say(p,`大当たり！ +${fmt(bet)}円`);await income(p,bet);Sound.good()}
  else{say(p,`はずれ… −${fmt(bet)}円`);Sound.bad();await pay(p,bet,{discount:false})}
}

/* ---------- マスごとの特殊効果（青マス・STOPなど） ---------- */
/* ---------- 結婚相手・ペットのプロフィールカード ---------- */
const pickOf=a=>a[rnd(a.length)];
const GN={m:'男性',f:'女性',n:'どちらでも'};
const SP_NAMES={m:['ハルト','ソウタ','レン','ユウキ','タクミ','カイト','リョウ','ダイスケ','ケンタ','ショウ','ナオト','アツシ','マサキ','シュン','トモヤ','ハヤト','コウキ','ユウマ'],f:['ミサキ','ユイ','サクラ','アヤカ','ナナ','ヒナタ','リコ','マイ','ユキ','アオイ','ミホ','チカ','エミ','カナ','レイ','モモカ','サヤカ','ノゾミ'],n:['アキ','ユウ','ミナト','ハル','カイ','ナギ','ヒカル','アサヒ','ルイ','ツバサ']};
const SP_JOBS=['看護師','パン職人','デザイナー','保育士','会社員','先生','農家','カメラマン','消防士','薬剤師','公務員','美容師','エンジニア','パティシエ'];
const SP_HOBBY=['料理','キャンプ','映画','ゲーム','ガーデニング','ランニング','読書','旅行','カフェ巡り','釣り'];
const SP_TRAIT=['やさしい','しっかり者','おもしろい','マイペース','努力家','ロマンチスト','しずか','明るい'];
const NAT_HAIR=[0x2a2018,0x4a3426,0x8a5a2b,0xd9a441],NAT_SKIN=[0xffe0c2,0xffd9b3,0xf2c29a,0xd9a06e],STYLE_BY={m:['short','spiky','buzz'],f:['long','bob','pony','bun','twin'],n:['short','bob','tuft']};
const pic2=(p,c,kind)=>typeof portraitTogether==='function'?portraitTogether(p,c,kind):'';     // 記念の絵（自分と相手がならぶ）
const keepsake=(u,cap)=>u?`<div class="keep"><img class="keepsake" src="${u}" data-cap="${esc(cap||'')}" alt=""><a class="savepic">⬇ 画像を保存</a></div>`:'';   // 保存できる記念の絵
const picHtml=(p,c,kind,cap)=>keepsake(pic2(p,c,kind),cap);
const photoOf=(n,...a)=>{try{const f=globalThis[n];return typeof f==='function'?f(...a):''}catch(e){console.warn(e);return ''}};      // 写真づくり（画面側にしかない関数は、なければ何もしない）
async function photoCard(p,head,color,title,url,cap,more=''){if(!url)return;await ask(p,{head,color,title,text:keepsake(url,cap)+more,btns:['OK'],pick:0,wide:true})}
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
function usedNames(p){                                        // すでに使われている名前（プレイヤー・配偶者・恋人・愛人・子ども）
  const s=new Set(G.players.map(q=>q.name));[p.spouseInfo,p.loverInfo,p.affairInfo].forEach(c=>c&&s.add(c.name));(p.kidList||[]).forEach(k=>s.add(k.name));return s;
}
function genPerson(g,p,role='spouse',avoid){
  const inc=1+rnd(3),base=ageOfKey(p.pos),pool=SP_NAMES[g].filter(n=>!(avoid&&avoid.has(n))),nm=pickOf(pool.length?pool:SP_NAMES[g]);if(avoid)avoid.add(nm);
  return{gender:g,name:nm,age:clamp(base+rnd(9)-4,18,90),job:pickOf(SP_JOBS),hobby:pickOf(SP_HOBBY),trait:pickOf(SP_TRAIT),
    inc,hk:1+rnd(3),lv:1+rnd(3),cloth:CLOTH_COLS[rnd(CLOTH_COLS.length)],hair:pickOf(NAT_HAIR),skin:pickOf(NAT_SKIN),style:pickOf(STYLE_BY[g]||STYLE_BY.n),role,bonus:role==='spouse'?[0,1000,3000,5000][inc]:0};
}
const genSpouse=(g,p)=>genPerson(g,p,'spouse');
function spouseHtml(c,tag=''){
  const line=c.role==='affair'?'<small class="minus">愛人：給料日ごとに−3,000円</small>':c.role==='lover'&&!tag?'<small>恋人</small>':`<small class="plus">共働き：給料日ごとに+${fmt([0,1000,3000,5000][c.inc])}円</small>`;
  return `<img class="pimg" src="${portraitBust(c)}" alt=""><div class="pi">${tag?`<span class="ptag">${tag}</span> `:''}<b>${esc(c.name)}</b> ${c.age}歳・${GN[c.gender]}<br>💼${esc(c.job)} 🎯${esc(c.hobby)}<br>💬${esc(c.trait)}<br><span class="stars">収入${stars(c.inc)} 家事${stars(c.hk)} 愛情${stars(c.lv)}</span><br>${line}</div>`;
}
// 性別 → 3人のプロフィールカードから選ぶ（include=すでにいる人を候補に入れる／gender固定も可）
async function choosePerson(p,o){
  let g=o.gender;
  if(!g){
    const gi=await ask(p,{head:o.head,color:o.color,title:o.q,text:'まず、相手の性別を選んでください',btns:['👨 男性','👩 女性','🧑 どちらでもない'],pick:rnd(3),col:true});
    g=['m','f','n'][gi];
  }
  const cand=[];if(o.include)cand.push(o.include);
  const avoid=usedNames(p);if(o.include)avoid.add(o.include.name);
  while(cand.length<3)cand.push(genPerson(g,p,o.role,avoid));         // 3人の名前は、ほかの人や家族と被らない
  let best=o.include?0:rnd(3);if(o.role==='spouse'&&!o.include){best=0;cand.forEach((c,i)=>{if(c.bonus>cand[best].bonus)best=i})}
  const ci=await ask(p,{head:o.head,color:o.color,title:o.title2,text:o.include?'<small>今の恋人＋新しい出会い。タップして決定</small>':'<small>タップして決定</small>',btns:cand.map(c=>spouseHtml(c,c===o.include?'💗 今の恋人':'')),pick:best,col:true,profile:true,wide:true});
  return cand[ci];
}
const PET_DEF={
  dog:{label:'犬',names:['ポチ','コロ','マロン','ムギ','ハチ','レオ','モカ'],breeds:[['柴犬',0xd89a52],['トイプードル',0xf3e6d0],['ゴールデン',0xe8b45a],['ダックス',0x8a4b2a],['ハスキー',0xb9c4d0],['黒ラブ',0x2f2a2a]]},
  cat:{label:'猫',names:['タマ','ミケ','ルナ','ソラ','チャチャ','ココ','ミルク'],breeds:[['三毛猫',0xf0d9b5],['黒猫',0x2b2b33],['白猫',0xfafafa],['トラ猫',0xb98550],['アメショ',0xb7b7bd],['茶トラ',0xe99b4a]]}
};
const PET_TRAIT=['元気いっぱい','おとなしい','食いしん坊','甘えん坊','いたずら好き','かしこい'];
function genPets(species,baby){
  const d=PET_DEF[species],used=new Set(),out=[];
  while(out.length<3){
    const nm=pickOf(d.names);if(used.has(nm))continue;used.add(nm);
    const b=pickOf(d.breeds);out.push({species,name:nm,breed:b[0],col:b[1],age:baby?0:rnd(4),trait:pickOf(PET_TRAIT)});
  }
  return out;
}
function petHtml(pt){
  return `<img class="pimg" src="${portraitPet(pt)}" alt=""><div class="pi"><b>${esc(pt.name)}</b> ${pt.age}歳・${PET_DEF[pt.species].label}<br>🐾${esc(pt.breed)}<br>💬${esc(pt.trait)}</div>`;
}
async function choosePet(p,baby){
  const kinds=baby?[...new Set(p.petList.map(x=>x.species))]:[];           // 赤ちゃんは、いま飼っている種類から生まれる
  let si;if(kinds.length===1)si=kinds[0]==='dog'?0:1;else{
    si=await ask(p,{head:baby?'🐾 ペットに赤ちゃん！':'🐾 ペットをむかえよう',color:'#ff9a3d',title:baby?'生まれたのは、犬？ 猫？':'犬と猫、どっちにする？',text:'まず種類を選んでください',btns:['🐶 犬','🐱 猫'],pick:rnd(2),col:true});
  }
  const cand=genPets(si===0?'dog':'cat',baby);
  const ci=await ask(p,{head:'🐾 ペットのプロフィールカード',color:'#ff9a3d',title:'3匹の中から選ぼう',text:'<small>タップして決定</small>',btns:cand.map(petHtml),pick:rnd(3),col:true,profile:true,wide:true});
  p.petList.push(cand[ci]);p.pets++;joy(p,4);V.pins(p);Sound.good();
  await ask(p,{head:'🐾 家族がふえた！',color:'#ff9a3d',title:`わ〜い！ ${esc(cand[ci].name)} がやってきた！`,text:picHtml(p,cand[ci],'pet',`${p.name} の家に ${cand[ci].name} がやってきた！`)+`${esc(cand[ci].breed)}・${esc(cand[ci].trait)}`,btns:['OK'],pick:0,wide:true});
  say(p,`${p.name} の家に ${cand[ci].name}（${cand[ci].breed}）がやってきた！`);
}
async function stepAndLand(p){                 // 分岐を選んだら、すぐ最初のマスの支払い・収入を実行する
  const nk=nextKey(p);if(!nk)return;
  p.pos=nk;await V.step(p,nk);await land(p);
}

const SP={};
const famBonus=async(p,id)=>{                // 家族イベントの職業能力
  const a=jobAb(p);
  if(a==='family3'){say(p,'コックの能力で+3,000');await income(p,3000)}
  if(a==='vet'&&PET_SQ.has(id)&&(p.pets>0)){say(p,'獣医の能力で+5,000');await income(p,5000)}
};
const travelBonus=async(p,id)=>{if(jobAb(p)==='travel'&&TRAVEL_SQ.has(id)){say(p,'パイロットの能力で+10,000');await income(p,10000)}};
async function rankUp(p){                       // 昇進すると、職業カードがランクアップ前→ランクアップ後に
  if(!p.job||p.jobRank||!RANK_UP[p.job.n])return;
  const r=RANK_UP[p.job.n];p.jobRank=1;joy(p,5);
  V.banner(`✨ ランクアップ！ ${p.job.n} → ${r[0]}`);Sound.fanfare();V.confetti(p.pos);V.hud();V.pins(p);
  say(p,`${p.name}：${p.job.n} → ${r[0]} にランクアップ！ 給料×${r[1]}`);
  if(G.passing){await sleep(1100);return}                    // 通過のときは、カードを出さずに一時停止だけ
  await ask(p,{head:'✨ ランクアップ！',color:'#c98a00',title:`${p.job.n} → ${r[0]}`,text:keepsake(photoOf('jobPhoto',p,r[0]),`${p.name}、${r[0]}にランクアップ！`)+`給料が <b>×${r[1]}</b> になります<br><small>ランクアップ前 ${fmt(p.job.sal)}円 → ランクアップ後 ${fmt(Math.round(p.job.sal*r[1]))}円</small>`,btns:['OK'],pick:0});
}
// 昇進マス：まだならランクアップ。もうランクアップ済み（またはランクアップのない職業）なら、給料日のように昇進ボーナス
const promote=async(p)=>{
  if(!p.job||p.retired)return;
  const dbl=jobAb(p)==='promo2';
  if(!p.jobRank&&RANK_UP[p.job.n]){await rankUp(p);if(!dbl)return}
  const b=salaryOf(p)*(dbl&&p.jobRank?1:1);
  say(p,`昇進ボーナス！ 給料1回分 +${fmt(b)}円${dbl?'（会社員の能力）':''}`);Sound.good();await income(p,b);V.hud();
};
SP['3']=async p=>{p.bonus=1;say(p,'次の番は出た数＋1マス進めます')};
SP['7']=async p=>{
  const q=others(p)[0];if(!q){return}
  const idx=G.players.indexOf(p);let nb=null;
  for(let k=1;k<G.players.length;k++){const c=G.players[(idx+k)%G.players.length];if(!c.finished){nb=c;break}}
  if(!nb)return;
  const a=await duelRoll(p),b=await duelRoll(nb);
  if(a>b){say(p,`${p.name}の勝ち！+3,000`);await income(p,3000)}else if(b>a){say(nb,`${nb.name}の勝ち！+3,000`);await income(nb,3000)}else say(p,'引き分け');
};
SP['9']=async p=>{const r=await duelRoll(p,x=>x%2===0);if(r%2===0){say(p,'1位！ +5,000');await income(p,5000)}else say(p,'残念、1位になれなかった')};
SP['12']=async p=>{for(const q of others(p))await pay(p,1000,{to:q,discount:false})};
SP['15']=async p=>{await choosePet(p,false);await famBonus(p,'15')};
SP['16']=async p=>{const r=await duelRoll(p,x=>x>=8);if(r>=8){say(p,'優勝！ +10,000');await income(p,10000)}else say(p,'惜しくも入賞ならず')};
SP['19']=async p=>{p.again=true;say(p,'もう一度ルーレットを回せます！')};
SP['20']=async p=>{
  const cpuU=p.risk>.45;                                    // CPU：性格で進路を決める（大学＝奨学金を背負って高収入をねらう）
  const i=await ask(p,{head:'マス20　進路決定',color:'#c98a00',title:'どちらの道に進む？',text:'🎓 大学ルート：学費50,000円（足りない分は奨学金＝約束手形）。専門職に就けて給料が高い<br>💼 就職ルート：すぐ働いて稼ぎ始める（一般職）。借金なしで堅実',btns:['🎓 大学ルート','💼 就職ルート'],pick:cpuU?0:1,col:true,branch:'20'});
  p.route=i===0?'U':'W';say(p,`${p.name}は${i===0?'大学':'就職'}ルートへ`);
  await stepAndLand(p);
};
SP['26']=async p=>{const r=await duelRoll(p,x=>x===7);if(r===7){say(p,'当選！ +50,000');await income(p,50000);Sound.good()}else say(p,'はずれ')};
async function newLover(p){                                  // 恋人ができる（マス31・人生のできごと・出会いのマスで共通）
  const c=await choosePerson(p,{role:'lover',head:'💗 恋人ができる',color:'#ff6fa5',q:'どんな人とおつきあいする？',title2:'3人の中から、恋人を選ぼう'});
  p.loverInfo=c;p.lover=true;joy(p,5);V.pins(p);say(p,`${p.name} に恋人 ${c.name} さんができた！`);Sound.good();
  await ask(p,{head:'💗 恋人ができた！',color:'#ff6fa5',title:`わ〜い！ ${esc(c.name)} さんとおつきあい！`,text:picHtml(p,c,'lover',`${p.name} と ${c.name} さん、おつきあいスタート！`)+'<small>恋人がいると、プロポーズが成功しやすくなります</small>',btns:['OK'],pick:0,wide:true});
}
SP['31']=async p=>{await newLover(p);await famBonus(p,'31')};
SP['34']=async p=>{
  const r=await spin(p,'duel');
  if(G.stockOwner[r]===null){G.stockOwner[r]=p;p.stocks.push(r);say(p,`株券「${r}」をもらった！（他人が${r}を出すと配当5,000）`);Sound.good()}
  else say(p,`株券「${r}」はすでに${G.stockOwner[r].name}が持っている`);
  V.hud();
};
SP['38']=async p=>{
  const list=active();const mn=Math.min(...list.map(q=>q.cash));const poor=list.find(q=>q.cash===mn);
  if(poor===p){say(p,'あなたが一番少ないので渡さなくてOK');return}
  await pay(p,5000,{to:poor});
};
SP['41']=async p=>{
  if(!p.job)return;
  const cpuRe=p.job.sal<24000;
  const i=await ask(p,{head:'転職フェア',color:'#3f8cff',title:'転職しますか？',text:`今の職業：${jobCardHtml(p.job)}<br><small>「転職する」を押すと、候補が3つ出ます。見てからやめることもできます</small>`,btns:['転職する','このまま'],pick:cpuRe?0:1});
  if(i===0)await chooseJob(p,p.job.deck,3,'転職フェア：3つの候補から選ぶ',true);
};
SP['44']=async p=>{const r=await duelRoll(p,x=>x>=6);if(r>=6){say(p,'完走！ +8,000');await income(p,8000)}else say(p,'リタイア…')};
SP['46']=async p=>{p.doubleNext=true;say(p,'次の番はルーレットを2回回して合計進みます');await travelBonus(p,'46')};
SP['29']=async p=>promote(p);
SP['68']=async p=>promote(p);
SP['91']=async p=>promote(p);
SQ['U7'].t='学生寮の家賃';SQ['W5'].t='社員寮の家賃';SQ['23'].t='寮を出て一人暮らしスタート：引っ越しと敷金・礼金';
SP['21']=async p=>{                                          // 合流マス：大学ルートは社会人デビュー、就職ルートはもう働いているので準備費なし
  if(p.route==='W'){
    await ask(p,{head:'マス21　合流',color:'#c98a00',title:'大学ルートと合流！',text:'就職ルートの人は、もう社会人。<br>新生活の準備費は、就職したときに<b>支払い済み</b>。給料をもらって先へ進もう',btns:['OK'],pick:0});
    await payday(p,'21',false);return;
  }
  await ask(p,{head:'マス21　社会人スタート',color:'#c98a00',title:'卒業して、社会人デビュー！',text:`最初の給料をもらいます。<br>そのあと、新生活の準備（家具・家電）に <b class="minus">−${fmt(NEWLIFE)}円</b><br><small>就活スーツはもう買っているので、スーツ代はかかりません</small>`,btns:['OK'],pick:0});
  await payday(p,'21',false);say(p,`新生活の準備（家具・家電） −${fmt(NEWLIFE)}円`);await pay(p,NEWLIFE);
};
async function tryMarry(p,again){                           // プロポーズ → 成功したら相手と結婚式を選ぶ
  const need=(p.loverInfo?3:5)-(p.newCar?1:0);             // 新車があると、ドライブデートで成功しやすい                                  // 結婚できるかは、ルーレットの出目しだい
  await ask(p,{head:'💍 プロポーズ！',color:'#ff6fa5',title:'結婚できるかな？',text:`ルーレットで <b>${need}以上</b> が出れば結婚成立！<br><small>${p.loverInfo?'恋人がいるので成功しやすい（3以上）':'恋人がいないので少し難しい（5以上）'}</small>`,btns:['ルーレットへ'],pick:0});
  const r=await duelRoll(p,x=>x>=need);
  if(r<need){
    Sound.bad();p.lover=false;p.loverInfo=null;V.pins(p);
    await ask(p,{head:'💔 結婚できなかった…',color:'#8a8aa0',title:`出目は ${r}。縁がなかったみたい`,text:again?'またの機会に…':'でも、この先も婚活パーティーなどでチャンスがあります。ひとまず自由な暮らしのご褒美に +20,000円',btns:['OK'],pick:0});
    joy(p,-4);if(again){say(p,`${p.name}：今回はご縁がなかった…`);return}
    say(p,`${p.name} は今回は結婚できず。でも婚活パーティーなどでまたチャンスがあります`);await income(p,20000);return;
  }
  const had=p.loverInfo;
  const c=await choosePerson(p,{role:'spouse',head:'💍 結婚！ 相手を選ぼう',color:'#ff6fa5',q:'どんな人と結婚する？',title2:'3人の中から、結婚相手を選ぼう',gender:had&&had.gender,include:had});
  p.spouseInfo={...c,role:'spouse',bonus:[0,1000,3000,5000][c.inc]};
  say(p,`${p.name} は ${c.name} さんと結婚！`);
  p.spouse=true;p.lover=false;p.loverInfo=null;joy(p,8);V.pins(p);Sound.good();V.confetti(p.pos);
  await ask(p,{head:'💒 結婚しました！',color:'#ff6fa5',title:`わ〜い！ ${esc(p.name)} と ${esc(c.name)} さんが結婚したよ〜！`,text:picHtml(p,c,'spouse',`${p.name} と ${c.name} さんが結婚しました！`)+'<small>末ながくお幸せに！</small>',btns:['OK'],pick:0,wide:true});
  const wi=await ask(p,{head:'💒 結婚式',color:'#ff6fa5',title:'どんな結婚式にする？',text:'<small>足りない分は約束手形で用意できます。ご祝儀は全員からもらえます</small>',btns:['✨ 豪華婚（−80,000円／ご祝儀 1人10,000円）','💐 ふつうの式（−40,000円／ご祝儀 1人5,000円）','🏠 地味婚（−10,000円／ご祝儀 1人2,000円）'],pick:p.risk>.65?0:p.risk>.25?1:2,col:true});
  if(V.weddingScene)await V.weddingScene(p,p.spouseInfo,wi);      // 選んだ式の動画（結婚した本人だけスキップできる。押さなければみんなの画面に流れる）
  await photoCard(p,'💒 結婚式の記念写真','#ff6fa5',`わ〜い！ ${esc(p.name)} と ${esc(p.spouseInfo.name)} さんの${['豪華な','ふつうの','地味な'][wi]}結婚式！`,photoOf('weddingPhoto',p,p.spouseInfo,wi),`${p.name} と ${p.spouseInfo.name} さん、${['豪華婚','結婚式','地味婚（役所で）'][wi]}！`);
  p.wedding=3-wi;await pay(p,[80000,40000,10000][wi]);
  if(wi===0){p.weddingCar=5;V.pins(p);V.banner('🚗 ウェディングカーで出発！');say(p,`${p.name}：豪華婚の記念に、白いウェディングカーに乗れる（5ターン）`)}      // 式で見た白い車が、5ターン使える（自動）
  await gifts(p,[10000,5000,2000][wi],'結婚');
  if(had&&c===had){say(p,'恋人からのプロポーズ成功！ 祝い金+10,000円');await income(p,10000,{celebrate:true})}
  if(jobAb(p)==='wed5'){say(p,'美容師の能力で+5,000円');await income(p,5000)}
  V.confetti(p.pos);
};
const BOY_N=['ハルキ','ソウマ','レン','ユウト','アオイ','タイガ','コウタ','リク','ヒビキ'],GIRL_N=['ミオ','サラ','ヒマリ','ユイナ','ココロ','アカリ','リン','ナナミ','ツムギ'];
async function baby(p,n,id){
  if(!p.spouse){say(p,'パートナーがいないので、子どもには恵まれなかった…');await ask(p,{head:'👶 子ども',color:'#8a8aa0',title:'子どもには恵まれなかった',text:'<small>（パートナーがいないので対象外です）</small>',btns:['OK'],pick:0});return}
  if(n===1&&Math.random()<.12){n=2;V.banner('👶👶 なんと双子！');say(p,'なんと、双子が生まれた！')}
  const born=[];
  for(let i=0;i<n;i++){
    const g=Math.random()<.5?'f':'m',pool=shuffle([...(g==='f'?GIRL_N:BOY_N)].filter(n=>!p.kidList.some(k=>k.name===n))).slice(0,3);   // 兄弟で名前がかぶらない
    const ni=await ask(p,{head:`👶 ${n===2?(i+1)+'人目：':''}子ども誕生！`,color:'#ff9a3d',title:g==='f'?'女の子が生まれました！':'男の子が生まれました！',text:'名前をつけてあげよう',btns:pool,pick:rnd(3),col:true});
    p.kidList.push({name:pool[ni],gender:g,bornAge:ageOfKey(p.pos),hair:p.spouseInfo&&Math.random()<.5?p.spouseInfo.hair:(NAT_HAIR.includes(p.hair)?p.hair:NAT_HAIR[1]),skin:p.skin,cloth:KID_COL[p.kidList.length%KID_COL.length]});
    p.kids=p.kidList.length;joy(p,6);
    say(p,`${p.name} に${g==='f'?'女の子':'男の子'}「${pool[ni]}」が誕生！`);born.push(p.kidList[p.kidList.length-1]);
  }
  V.pins(p);Sound.good();
  await photoCard(p,'👶 誕生！','#ff9a3d',`わ〜い！ ${born.map(k=>esc(k.name)).join('・')} が生まれたよ！`,photoOf('birthPhoto',p,born),`${p.name} 家族に ${born.map(k=>k.name).join('・')} が誕生！`);
  await gifts(p,2000,'出産');
  if(jobAb(p)==='baby3'){say(p,'保育士の能力で+3,000円');await income(p,3000)}
  await famBonus(p,id);V.confetti(p.pos);
}
SP['54']=async p=>baby(p,1,'54');
SP['61']=async p=>baby(p,2,'61');
SP['73']=async p=>baby(p,1,'73');
SP['58']=async p=>{
  if(p.pets>0){say(p,'ペットがいるので+3,000');await income(p,3000)}
  if(jobAb(p)==='vet'&&p.pets>0){say(p,'獣医の能力で+5,000');await income(p,5000)}
};
SP['62']=async p=>{
  if(!p.pets){say(p,'ペットがいないので参加できない');return}
  const r=await duelRoll(p,x=>x>=5);if(r>=5){say(p,'優勝！ +10,000');await income(p,10000)}else say(p,'残念…');
  if(jobAb(p)==='vet'){say(p,'獣医の能力で+5,000');await income(p,5000)}
};
SP['70']=async p=>buyHouse(p);
SP['72']=async p=>{await gifts(p,3000,'新居祝い')};
SP['77']=async p=>{const r=await duelRoll(p,x=>x===1);if(r===1){say(p,'大当たり！ +30,000');await income(p,30000);Sound.good()}else say(p,'はずれ')};
SP['80']=async p=>{
  const lead=G.players.every(q=>q===p||assetsOf(q)<=assetsOf(p));
  const i=await ask(p,{head:'マス80　生き方の分岐',color:'#c98a00',title:'どちらの生き方を選ぶ？',text:'安定ルート：リスク小、手堅い収入<br>挑戦ルート：起業・投資。大当たりか大損',btns:['🏠 安定ルート','🚀 挑戦ルート'],pick:lead?0:(Math.random()<.5?1:0),col:true,branch:'80'});
  p.route2=i===0?'S':'R';say(p,`${p.name}は${i===0?'安定':'挑戦'}ルートへ`);
  await stepAndLand(p);
};
SP['81']=async p=>{say(p,'人生の後半戦スタート！')};
SP['87']=async p=>{p.skip=1;say(p,'町内会長に選ばれた。次は1回休み');await income(p,10000)};
SP['89']=async p=>{
  const list=active();if(list.length<2)return;
  const w=await rankSpin(list);say(w,`${w.name}がゴルフコンペで優勝！`);
  for(const q of list)if(q!==w)await pay(q,3000,{to:w,discount:false});
};
setSq('94','blue','event','車を買う／買い替える？（−20,000円。車のモデルが1ランク上がる。選べる）','?');
SP['94']=async p=>{                                          // 車の買い替え：強制をやめ、選べるように（32で買った人は買い替え／買わなかった人は初めての購入）
  const first=!p.carLevel&&!p.newCar;
  const i=await ask(p,{head:'🚗 車',color:'#3f8cff',title:first?'車を買う？':'車を買い替える？',text:first?'車のモデルが1ランク上がります（−20,000円。足りない分は約束手形）':'車のモデルが1ランク上がります（−20,000円。足りない分は約束手形）',btns:[first?'🚙 中古車を買う（−20,000円）':'🔄 買い替える（−20,000円）','このままにする'],pick:p.risk>.5?0:1,col:true});
  if(i===0){await pay(p,20000);p.carLevel++;V.upgradeCar(p);say(p,first?'車を購入！':'車が1ランクアップ！')}else say(p,'車はそのまま')};
SP['96']=async p=>{p.redShield++;say(p,'次に止まる赤マスを1回無効にします')};
SP['100']=async p=>{const list=active();const w=await rankSpin(list);say(w,`${w.name}が折り返し記念で+20,000`);await income(w,20000)};
SP['102']=async p=>{
  if(!p.pets){say(p,'ペットを飼っていないので、このマスは対象外');await ask(p,{head:'🐾 ペットの赤ちゃん',color:'#8a8aa0',title:'ペットを飼っていないので対象外',text:'<small>（ペットがいる人だけのマスです）</small>',btns:['OK'],pick:0});return}
  await choosePet(p,true);await famBonus(p,'102')};
SP['106']=async p=>{
  await travelBonus(p,'106');
  const r=await duelRoll(p,x=>x%2===1);
  if(r%2===1){say(p,'勝ち！ +20,000');await income(p,20000)}else{say(p,'負け… −20,000');await pay(p,20000,{discount:false})}
};
SP['110']=async p=>{
  const cpuYes=salaryOf(p)*.5*7<50000;
  const i=await ask(p,{head:'早期退職の誘い',color:'#3f8cff',title:'早期退職を受ける？',text:'受けると +50,000円。ただし以降の給料は半分になります',btns:['受ける','受けない'],pick:cpuYes?0:1});
  if(i===0){p.halfPay=true;await income(p,50000);say(p,'早期退職を受けた（以降の給料は半分）')}
};
SP['117']=async p=>{p.grand++;V.pins(p);await income(p,5000);say(p,'孫が誕生！ 孫ピンが増えた');await famBonus(p,'117')};
SP['129']=async p=>{p.grand++;V.pins(p);await income(p,5000);say(p,'孫が誕生！ 孫ピンが増えた');await famBonus(p,'129')};
SP['115']=async p=>{
  if(!p.kids){say(p,'子どもがいないので0円');return}
  let a=10000;if(jobAb(p)==='teach'){a=5000;say(p,'教師の能力で半額')}await pay(p,a);
};
SP['108']=async p=>{if(!p.kids){say(p,'子どもがいないので0円');return}await redSq(p,SQ['108'])};
SP['119']=async p=>{const r=await duelRoll(p);say(p,`出た数 ${r} × 3,000`);await income(p,r*3000)};
SP['123']=async p=>{
  const go=p.cash>=60000;
  const i=await ask(p,{head:'世界一周旅行',color:'#3f8cff',title:'世界一周に行く？',text:'行くなら −30,000円。ゴール時に思い出ボーナス +50,000円',btns:['行く','行かない'],pick:go?0:1});
  if(i===0){await pay(p,30000);p.memory=true;say(p,'世界一周へ出発！');await travelBonus(p,'123')}
};
SP['128']=async p=>{if(p.job&&!p.retired){say(p,'講演料：給料1回分');await income(p,salaryOf(p))}else say(p,'給料がないので0')};
SP['132']=async p=>{const r=await duelRoll(p,x=>x===10);if(r===10){say(p,'1等！ +100,000');await income(p,100000);Sound.fanfare()}else say(p,'はずれ')};
SP['136']=async p=>{
  const s=salaryOf(p)*3;say(p,`退職！ 退職金 ${fmt(s)}円`);await income(p,s);
  returnJob(p.job);p.job=null;p.jobRank=0;p.promo=0;p.halfPay=false;p.retired=true;V.hud();V.pins(p);
  const i=await ask(p,{head:'🌴 退職後の暮らし',color:'#8a6a4a',title:'老後の暮らし方を選ぼう',text:'<small>足りない分は約束手形。年金は年金日に10,000円だけです</small>',btns:['🏝 高級シニアレジデンス（−300,000円／幸福度が大きくアップ）','🚢 世界クルーズの旅（−120,000円／幸福度アップ）','🏠 今の家でつつましく（0円）'],pick:p.risk>.65?0:p.risk>.3?1:2,col:true});
  if(i===0){p.seniorRes=true;joy(p,16);say(p,`${p.name}：高級シニアレジデンスへ −300,000円`);await pay(p,300000,{discount:false})}
  else if(i===1){joy(p,9);say(p,`${p.name}：世界クルーズの旅へ −120,000円`);await pay(p,120000,{discount:false})}
  else say(p,`${p.name}：今の家でつつましく暮らす`);
};
SP['139']=async p=>{await pay(p,5000);p.book=true;say(p,'自分史を出版！ ゴールで+15,000')};
SP['141']=async p=>{await income(p,10000)};
SP['147']=async p=>{await income(p,10000)};
SP['145']=async p=>{await betSquare(p,50000)};
SP['149']=async p=>{const n=pinsOf(p);say(p,`車に乗っているピン${n}本 × 3,000`);await income(p,3000*n)};
SP['150']=async p=>{await arriveGoal(p)};
SP['U1']=async p=>{say(p,'大学の入学金と学費。足りない分は奨学金（約束手形）で');await pay(p,TUITION)};
SP['U5']=async p=>{await travelBonus(p,'U5');const r=await duelRoll(p,x=>x<=3);if(r<=3){p.abroad=true;say(p,'留学決定！ 職業選択で1枚多く引ける')}else say(p,'留学は見送り')};
SP['U6']=async p=>{const r=await duelRoll(p,x=>x>=5);if(r<=4){p.skip=1;say(p,'再試験で1回休み')}else say(p,'合格！')};
SP['U8']=async p=>{p.qual++;say(p,'資格マーカーを1つ獲得！（宇宙飛行士に必要）');V.hud()};
SP['U12']=async p=>{await chooseJob(p,'s',3,'卒業！ 専門職の山から3枚引いて1枚選ぶ')};
SP['W1']=async p=>{await chooseJob(p,'g',2,'就職！ 一般職の山から2枚引いて1枚選ぶ');
  await ask(p,{head:'社会人スタート',color:'#c98a00',title:'新生活の準備',text:`スーツ・通勤かばん・身のまわりをそろえます <b class="minus">−${fmt(NEWLIFE)}円</b><br><small>引っ越しは、あとのマス23で（寮を出るとき）</small>`,btns:['OK'],pick:0});
  say(p,`新生活の準備（スーツ・身のまわり） −${fmt(NEWLIFE)}円`);await pay(p,NEWLIFE)};
SP['W8']=async p=>{
  const r=await duelRoll(p,x=>x>=7);
  if(r>=7)await chooseJob(p,'s',1,'夜間学校：専門職に転職できる',true);else say(p,'試験に落ちた…');
};
const BIZ={'医者':'クリニックの院長（開業医）','看護師':'訪問看護ステーションの代表','コック':'オーナーシェフ','美容師':'サロンのオーナー','会社員':'ベンチャー企業の社長','販売員':'セレクトショップのオーナー','大工':'工務店の社長','農家':'農園のオーナー','漁師':'水産会社の社長',
 'バリスタ':'カフェのオーナー','エンジニア':'IT企業の社長','弁護士':'法律事務所の代表','建築家':'設計事務所の代表','獣医':'動物病院の院長','ゲームクリエイター':'ゲーム会社の社長','動画配信者':'配信事務所の社長','教師':'学習塾の経営者','保育士':'保育園の園長',
 '研究者':'研究ベンチャーの社長','薬剤師':'薬局のオーナー','公認会計士':'会計事務所の代表','漫画家':'漫画スタジオの代表','声優':'声優事務所の社長','配達ドライバー':'運送会社の社長','バス運転手':'観光バス会社の社長','プロスポーツ選手':'スポーツジムのオーナー','パイロット':'航空ベンチャーの社長','宇宙飛行士':'宇宙ベンチャーの社長','警察官':'警備会社の社長','消防士':'防災会社の社長'};
SP['R1']=async p=>{                                         // 起業：今の職業に合った形で独立する
  p.bizTitle=p.job?(BIZ[p.job.n]||`${p.job.n}の会社の社長`):'会社の社長';
  await ask(p,{head:'🚀 起業！',color:'#c98a00',title:`${p.job?p.job.n+'として独立！':'独立して起業！'}`,text:`<b>${p.bizTitle}</b> になりました<br><small>開業資金 −30,000円。挑戦ルートの最後の給料日は給料2倍</small>`,btns:['OK'],pick:0});
  await pay(p,30000);p.president=true;joy(p,5);say(p,`${p.name}：起業して「${p.bizTitle}」に！`);V.hud();
};
{const q=SQ['R1'];q.t='起業！ 今の職業に合わせて独立する（開業資金。手形可）'}
SP['R2']=async p=>{const r=await duelRoll(p);say(p,`新商品 出た数 ${r} × 5,000`);await income(p,r*5000)};
SP['R4']=async p=>{await drawItem(p,2)};
SP['R5']=async p=>{await betSquare(p,50000)};
SP['R8']=async p=>{const r=await duelRoll(p,x=>x>=9);if(r>=9){say(p,'上場成功！ +100,000');await income(p,100000);Sound.fanfare()}else say(p,'上場ならず')};
SP['R10']=async p=>{await payday(p,'R10',false)};
SP['S7']=async p=>{await travelBonus(p,'S7');let a=2000*p.kids;if(jobAb(p)==='teach')a=Math.ceil(a/2);if(a>0)await pay(p,a);else say(p,'子どもがいないので0円')};
SP['109']=async p=>{let a=25000;if(jobAb(p)==='patent'){a*=2;say(p,'エンジニアの能力で2倍！')}await income(p,a)};
SP['57']=async p=>{await income(p,5000,{celebrate:true})};

/* ---------- リアルな人生のできごと（失業・浮気・愛人・離婚・子どもがぐれる…） ---------- */
function doDivorce(p){joy(p,-10);p.spouse=false;p.spouseInfo=null;p.spouseJobless=0;V.pins(p)}
const ARRESTS=[
  {why:'飲酒運転',bail:30000,rest:1},{why:'万引き',bail:10000,rest:1},{why:'ネットでの誹謗中傷',bail:40000,rest:1},
  {why:'ケンカで相手にケガをさせた',bail:50000,rest:2},{why:'脱税',bail:100000,rest:2},{why:'詐欺',bail:150000,rest:3}];
const ARREST_ROLL=['無罪','万引き','ネットでの誹謗中傷','飲酒運転','飲酒運転','ケンカで相手にケガをさせた','ケンカで相手にケガをさせた','脱税','脱税','詐欺'];   // 出目1〜10 → 罪状（数字が大きいほど重い）
async function arrest(p,force,dashForce){
  const dash=dashForce!==undefined?dashForce:Math.random()<.04;            // ごくまれに、モッズコートの警察官がダッシュで来る
  let r=force;
  if(!r){                                                    // ① まず罪状が確定する（ルーレットの出目）
    await ask(p,{head:'🚨 罪が発覚！',color:'#e8454c',title:'何をやらかした？',text:'<b>ルーレットの出目で罪状が決まります</b><br><small>1 人違いで無罪 ／ 2 万引き ／ 3 ネットでの誹謗中傷 ／ 4〜5 飲酒運転 ／ 6〜7 ケンカ（ケガ） ／ 8〜9 脱税 ／ 10 詐欺<br>数字が大きいほど重い罪です</small>',btns:['ルーレットを回す'],pick:0});
    const n=await spin(p,'duel');                            // 能力による出目補正はなし
    if(ARREST_ROLL[n-1]==='無罪'){joy(p,2);say(p,`${p.name} の出目は ${n}… 人違いでした！ おわびに +5,000円`);await ask(p,{head:'🚨 警察',color:'#2fb36f',title:'人違いでした！',text:'警察からおわびの品 +5,000円',btns:['OK'],pick:0});await income(p,5000);return}
    r=ARRESTS.find(x=>x.why===ARREST_ROLL[n-1]);
    say(p,`${p.name} の出目は ${n}… 罪状は「${r.why}」で確定！`);
    await sleep(600);
  }
  if(r.why==='飲酒運転'&&ageOfKey(p.pos)>=80)r=ARRESTS.find(x=>x.why==='ネットでの誹謗中傷');   // 免許を返納したあとは、運転の罪はなし
  Sound.bad();
  V.banner(dash?'🏃 モッズコートの警察官がダッシュで来た！':'🚨 警察が来た！');       // ② 罪が確定したあとに、警察官が来る
  await V.policeDispatch(p,dash);                            // 警察署から、警官がそのマスまで来る
  const i=await ask(p,{head:'🚨 逮捕！',color:'#e8454c',title:`「${r.why}」で逮捕されました`,text:`${dash?'モッズコートの警察官に捕まった！ 連れていかれる前に':'パトカーに乗せられる前に'}、どうするか決めよう<br><small>保釈金を払えば、その場で釈放。払わない場合は、${dash?'走って連行され':'パトカーで'}警察署の留置所へ行き<b>${r.rest}回休み</b>です</small>`,btns:[`保釈金 ${fmt(r.bail)}円を払う`,`${r.rest}回休み（留置所へ）`],pick:p.cash>=r.bail*1.5?0:1,col:true});
  if(i===0){
    say(p,`${p.name} は「${r.why}」で逮捕… 保釈金 ${fmt(r.bail)}円を払って釈放`);
    await pay(p,r.bail,{discount:false});await V.policeLeave(p,dash);
  }else{
    say(p,`${p.name} は「${r.why}」で逮捕… ${dash?'走って連行され':'パトカーで'}留置所へ（${r.rest}回休み）`);
    p.skip=Math.max(p.skip,r.rest);p.inJail=true;
    await V.policeTake(p,dash);
    await photoCard(p,'🚔 留置所','#e8454c',`${esc(p.name)} は留置所へ…`,photoOf('jailPhoto',p,r.why),`${p.name}、「${r.why}」で留置所入り…`,'<small>しょんぼり記念写真</small>');
  }
}
const LIFE={
  arrest:{ok:p=>ageOfKey(p.pos)>=18&&!p.inJail,w:4,run:async p=>{await arrest(p)}},
  jobless:{ok:p=>p.job&&!p.retired,w:2,run:async p=>{
    await ask(p,{head:'💼 人生のできごと',color:'#e8454c',title:'会社が倒産…！ 失業しました',text:'次の2回の給料日は、<b>失業手当（給料の30%）</b>だけになります',btns:['OK'],pick:0});
    p.jobless=2;say(p,`${p.name} が失業… 次の2回の給料日は30%`)}},
  mateJobless:{ok:p=>p.spouse&&p.spouseInfo&&p.spouseInfo.bonus>0&&p.spouseJobless===0,w:2,run:async p=>{
    await ask(p,{head:'💼 人生のできごと',color:'#e8454c',title:`${p.spouseInfo.name}さんが失業した！`,text:'次の3回の給料日は、共働き収入がなくなります。励ましに 5,000円',btns:['OK'],pick:0});
    p.spouseJobless=3;say(p,`${p.spouseInfo.name}さんが失業… 共働きが3回おやすみ`);await pay(p,5000)}},
  cheated:{ok:p=>p.spouse&&p.spouseInfo,w:3,run:async p=>{
    Sound.bad();
    const i=await ask(p,{head:'💔 人生のできごと',color:'#e8454c',title:`${p.spouseInfo.name}さんの浮気が発覚！`,text:'許してやり直す？ それとも離婚する？<br><small>離婚すると慰謝料 +30,000円がもらえます</small>',btns:['許してやり直す','離婚する'],pick:p.spouseInfo.bonus>=3000?0:1,col:true});
    if(i===0){p.spouseInfo.bonus=Math.floor(p.spouseInfo.bonus/2);say(p,'許したけれど、信頼がゆらいで共働きの助けが減った…')}
    else{say(p,`${p.name} は離婚。慰謝料 +30,000円`);doDivorce(p);await income(p,30000)}}},
  affair:{ok:p=>(p.spouse||p.lover)&&!p.affairInfo&&ageOfKey(p.pos)>=24,w:4,run:async p=>{
    const i=await ask(p,{head:'🖤 人生のできごと',color:'#6a4fd0',title:'魅力的な人に出会ってしまった…',text:'愛人をつくる？ それとも断る？<br><small>愛人は給料日ごとに −3,000円。バレると大変なことに…</small>',btns:['愛人をつくる','きっぱり断る（+3,000円）'],pick:Math.random()<.3?0:1,col:true});
    if(i===0){
      const c=await choosePerson(p,{role:'affair',head:'🖤 愛人のプロフィール',color:'#6a4fd0',q:'どんな人？',title2:'3人の中から、愛人を選ぼう'});
      p.affairInfo=c;say(p,`${p.name} に愛人 ${c.name} さんができた…（秘密）`);
    }else{say(p,'きっぱり断った。誠実さが評価されて +3,000円');await income(p,3000)}}},
  exposed:{ok:p=>p.spouse&&p.affairInfo,w:6,run:async p=>{
    Sound.bad();
    await ask(p,{head:'🔥 修羅場！',color:'#e8454c',title:'愛人のことがバレた！',text:`${p.spouseInfo.name}さんが激怒…離婚、そして慰謝料 <b>50,000円</b> を支払います`,btns:['OK'],pick:0});
    say(p,`${p.name} は愛人がバレて離婚… 慰謝料 −50,000円`);doDivorce(p);p.affairInfo=null;await pay(p,50000,{discount:false})}},
  divorce:{ok:p=>p.spouse&&p.spouseInfo,w:1,run:async p=>{
    const i=await ask(p,{head:'💔 人生のできごと',color:'#e8454c',title:'すれ違いが続いて、離婚の危機…',text:'やり直す？（ルーレットで<b>5以上</b>なら関係修復）<br><small>失敗か離婚を選ぶと、慰謝料 −20,000円</small>',btns:['やり直す','離婚する'],pick:0,col:true});
    let split=i===1;
    if(!split){const r=await duelRoll(p,x=>x>=5);if(r>=5){say(p,'話し合って、関係を修復できた！');Sound.good()}else split=true}
    if(split){say(p,`${p.name} は離婚… 慰謝料 −20,000円`);doDivorce(p);await pay(p,20000,{discount:false})}}},
  delinquent:{ok:p=>p.kids>0,w:2,run:async p=>{
    const k=pickOf(p.kidList);
    const i=await ask(p,{head:'😠 人生のできごと',color:'#e8454c',title:`${k.name}がグレた！`,text:'夜遊びに、ケンカ…どうする？<br><small>向き合う＝ルーレット<b>6以上</b>で立ち直る（失敗は −15,000円）／見守る＝器物破損の弁償 −8,000円</small>',btns:['しっかり向き合う','そっと見守る'],pick:0,col:true});
    if(i===0){const r=await duelRoll(p,x=>x>=6);if(r>=6){say(p,`${k.name}が立ち直った！ 親子の絆がふかまった`);Sound.good()}else{say(p,`${k.name}と衝突… 病院代など −15,000円`);await pay(p,15000)}}
    else{say(p,`${k.name}の起こしたトラブルの弁償 −8,000円`);await pay(p,8000)}}},
  quake:{ok:p=>p.houses.length>0,w:2,run:async p=>{
    if(has(p,'fire')){await ask(p,{head:'🌋 人生のできごと',color:'#e8454c',title:'大地震！ でも火災保険で無事',text:'修繕費は火災保険でカバーされました',btns:['OK'],pick:0});say(p,'大地震… 火災保険で被害はゼロ');return}
    Sound.bad();await ask(p,{head:'🌋 人生のできごと',color:'#e8454c',title:'大地震で家が被害に…',text:'修繕費 <b>60,000円</b>（火災保険があれば無効でした）',btns:['OK'],pick:0});say(p,'大地震で家が被害… 修繕費 −60,000円');await pay(p,60000)}},
  illness:{ok:()=>true,w:2,run:async p=>{
    if(has(p,'health')){say(p,'大病で入院… 健康保険でお金はかからなかった');await ask(p,{head:'🏥 人生のできごと',color:'#e8454c',title:'大病で入院',text:'健康保険のおかげで、費用はかかりませんでした',btns:['OK'],pick:0});return}
    Sound.bad();await ask(p,{head:'🏥 人生のできごと',color:'#e8454c',title:'大病で入院…',text:'入院・手術費用 <b>50,000円</b>（健康保険があれば無効でした）',btns:['OK'],pick:0});say(p,'大病で入院… 費用 −50,000円');await pay(p,50000)}},
  scam:{ok:()=>true,w:2,run:async p=>{
    if(has(p,'sec')||jobAb(p)==='void_scam'){say(p,'詐欺の電話… 対策のおかげで無事だった');await ask(p,{head:'📞 人生のできごと',color:'#e8454c',title:'詐欺にあいかけた！',text:'対策のおかげで、被害はありませんでした',btns:['OK'],pick:0});return}
    Sound.bad();await ask(p,{head:'📞 人生のできごと',color:'#e8454c',title:'詐欺にだまされた…',text:'被害額 <b>40,000円</b>（セキュリティソフトがあれば無効でした）',btns:['OK'],pick:0});say(p,'詐欺被害… −40,000円');await pay(p,40000)}},
  inherit:{ok:()=>true,w:1,run:async p=>{
    await ask(p,{head:'🍀 人生のできごと',color:'#2fb36f',title:'遠い親戚から遺産が！',text:'思いがけず <b>+100,000円</b>',btns:['OK'],pick:0});Sound.good();say(p,'遺産が転がりこんだ！ +100,000円');await income(p,100000)}},
  cold:{ok:()=>true,w:0,run:async p=>{say(p,'風邪をひいて寝込んだ… −3,000円');await pay(p,3000)}}
};
async function lifeEvent(p,force){
  await ask(p,{head:'🎴 人生のできごと',color:'#6a4fd0',title:'何かが起こる予感…',text:'人生にはいろいろあります。今のあなたに起こるできごとは？',btns:['めくる'],pick:0});
  const pool=[];for(const[k,d]of Object.entries(LIFE)){if(d.ok(p))for(let i=0;i<d.w;i++)pool.push(k)}
  if(!pool.length)pool.push('cold');
  const k=force&&LIFE[force]?force:pickOf(pool);
  if(!force&&!LIFE[k].ok(p))return;                              // 条件に合わない出来事は起きない（子どもがいなければ「グレた」は出ない）
  await LIFE[k].run(p);joy(p,LIFE_JOY[k]||0);V.hud();
}
// アイテムマスの一部を「人生のできごと」マスに置き換え（リアルな出来事）
['24','33','39','53','63','69','84','92','99','105','113','120','125'].forEach(id=>{const q=SQ[id];q.k='event';q.t='人生のできごと（何が起こるかはお楽しみ）';q.m='?';q.a=null;SP[id]=async p=>lifeEvent(p)});

/* ---------- 宝くじ（売り場で最大4枚まで購入／抽選会のルーレットで番号が一致すれば当せん） ---------- */
const LOT_PRICE=10000,LOT_MAX=4,LOT_FIRST=1000000,LOT_SECOND=100000,LOT_THIRD=30000,LOT_SIDE=10000;
async function lotteryShop(p,passing=false){
  const room=LOT_MAX-p.tickets.length;
  if(room<=0&&passing)return;                                  // 通過のときは、もう4枚持っていたら何も起きない
  if(room<=0){await ask(p,{head:'🎟 宝くじ売り場',color:'#e6a800',title:`もう${LOT_MAX}枚持っています`,text:'次の抽選会まで大事に持っておこう',btns:['OK'],pick:0});return}
  const opts=[0];for(let n=1;n<=room;n++)opts.push(n);
  const want=p.cash<30000?0:p.risk>.75?4:p.risk>.4?2:p.risk>.15?1:0;
  const i=await ask(p,{head:'🎟 宝くじ売り場',color:'#e6a800',title:passing?'売り場の前を通りかかった… 宝くじを買う？':'宝くじを買う？',text:`1枚 ${fmt(LOT_PRICE)}円（最大${LOT_MAX}枚まで）<br><small>抽選会のルーレットで番号が一致すれば当せん！<br>番号が当たると等級の抽選へ（1等 ${fmt(LOT_FIRST)}円・2等 ${fmt(LOT_SECOND)}円・3等 ${fmt(LOT_THIRD)}円）／前後賞 ${fmt(LOT_SIDE)}円</small><br>いま持っている枚数：${p.tickets.length}枚`,
    btns:opts.map(n=>n?`${n}枚買う（${fmt(n*LOT_PRICE)}円）`:'買わない'),pick:Math.min(opts.length-1,want),col:true});
  const n=opts[i];if(!n)return;
  await pay(p,n*LOT_PRICE,{discount:false});
  const nums=shuffle([1,2,3,4,5,6,7,8,9,10].filter(x=>!p.tickets.includes(x))).slice(0,n);
  p.tickets.push(...nums);p.tickets.sort((a,b)=>a-b);
  say(p,`${p.name}：宝くじを${n}枚購入（番号 ${nums.join('・')}）`);Sound.coin();V.hud();
}
async function garagara(p,sqId,want,grade){                 // ガラガラを回す → 出た玉で決まる（ほしい玉のときは確定演出）
  await V.waitSpin(p,'gara','start');
  const r=TestMode.on&&TestMode.roll&&(TestMode.rollPid===undefined||TestMode.rollPid===p.id)?TestMode.roll:1+rnd(10);TestMode.roll=0;
  await V.garagara(p,sqId,r,!!want(r),!!grade);
  return r;
}
async function lotteryDraw(p,auto=false,sqId=p.pos){
  if(!p.tickets.length){say(p,'宝くじを持っていないので、抽選には参加しません');return}      // 持っていない人は何も起きない
  if(auto){V.banner('🎊 宝くじ抽選会が始まる！');say(p,`${p.name}：抽選会を通過… 宝くじ ${p.tickets.join('・')} で自動参加`);await sleep(900)}
  else await ask(p,{head:'🎊 宝くじ抽選会',color:'#e6a800',title:'抽選会！ ガラガラで当せん番号を決める',text:`あなたの宝くじ：<b>${p.tickets.join('・')}</b><br><small>数字が一致で当たり → 等級の抽選（1等 ${fmt(LOT_FIRST)}円）／となり合う数字（前後賞）は ${fmt(LOT_SIDE)}円</small>`,btns:['ガラガラを回す'],pick:0});
  G.ctx='宝くじ抽選会：当せん番号';
  const r=await garagara(p,sqId,()=>false,false);            // 番号の抽選では確定演出なし（確定演出は1等のときだけ）
  let total=0,first=false;const lines=[];
  const hit=p.tickets.includes(r);
  for(const t of p.tickets){
    const side=Math.abs(t-r)===1||(t===1&&r===10)||(t===10&&r===1);
    if(t===r)lines.push(`${t}番 … <b class="plus">🎯 当たり！</b>`);
    else if(side){total+=LOT_SIDE;lines.push(`${t}番 … <b class="plus">前後賞 +${fmt(LOT_SIDE)}円</b>`)}
    else lines.push(`${t}番 … はずれ`);
  }
  if(hit){                                                    // 番号が一致したら、もう一度回して等級が決まる（9〜10なら1等）
    await ask(p,{head:'🎊 当たり！ 等級の抽選',color:'#e6a800',title:`${r}番が当たり！ もう一度回して等級を決める`,text:`<b>9〜10：1等 ${fmt(LOT_FIRST)}円</b>／6〜8：2等 ${fmt(LOT_SECOND)}円／1〜5：3等 ${fmt(LOT_THIRD)}円`,btns:['ガラガラを回す'],pick:0});
    const r2=await garagara(p,sqId,x=>x>=9,true),g=r2>=9?LOT_FIRST:r2>=6?LOT_SECOND:LOT_THIRD,nm=r2>=9?'1等':r2>=6?'2等':'3等';
    total+=g;lines.push(`等級の抽選：出目 ${r2} → <b class="plus">${nm} +${fmt(g)}円</b>`);

    if(r2>=9){V.banner('🎉 宝くじ1等！ 一攫千金！');V.confetti(p.pos);first=true}
  }
  p.tickets=[];
  await ask(p,{head:'🎊 抽選結果',color:total?'#2fb36f':'#8a8aa0',title:`当せん番号は ${r}！`,text:lines.join('<br>')+(total?`<br><br>合計 <b class="plus">+${fmt(total)}円</b>`:'<br><br>残念…またチャレンジ！'),btns:['OK'],pick:0});
  if(first)await photoCard(p,'🎉 宝くじ1等！','#e6a800',`${esc(p.name)} が1等を当てた！`,photoOf('lottoPhoto',p,LOT_FIRST),`${p.name}、宝くじ1等 ${fmt(LOT_FIRST)}円！`);
  if(total)joy(p,Math.min(60,4+total/20000));                // 当せん金額が大きいほど、幸せレベルが爆発的に上がる
  if(total){say(p,`${p.name}：宝くじ当せん！ +${fmt(total)}円`);Sound.fanfare();await income(p,total)}else say(p,`${p.name}：宝くじははずれ…`);
  V.hud();
}
// 宝くじ売り場・抽選会のマス（止まっても、通過しても利用できる：売り場は「買いますか？」、持っている人は抽選が自動で始まる）
const LOT_SHOP=new Set(['26','77','118']);
[['26','shop'],['77','shop'],['118','shop'],['44','draw'],['97','draw'],['132','draw']].forEach(([id,k])=>{
  const q=SQ[id];q.c='blue';q.k='lottery';q.a=null;q.m='?';
  q.t=k==='shop'?'宝くじ売り場：最大4枚まで買える（1枚10,000円）':'宝くじ抽選会：ルーレットの数字が一致すれば当せん！';
  SP[id]=async p=>k==='shop'?lotteryShop(p):lotteryDraw(p);
});

/* ---------- 難易度：景気の変動・株価の変動・出費アップ ---------- */
async function econNews(p){
  await ask(p,{head:'📰 経済ニュース',color:'#3f8cff',title:'景気がゆれる…！',text:'ルーレットで景気が決まります（全員に影響）<br><small>1〜3 不況（給料×0.7）／4〜7 横ばい／8〜10 好況（給料×1.3）。しばらく続きます</small>',btns:['ルーレットへ'],pick:0});
  const r=await spin(p,'duel'),n=active().length;
  if(r<=3){G.econ={mult:.7,until:G.turnNo+3*n,name:'不況'};V.banner('📉 不況！ 全員の給料ダウン');Sound.bad();say(p,'不況… しばらく全員の給料が3割ダウン')}
  else if(r>=8){G.econ={mult:1.3,until:G.turnNo+3*n,name:'好況'};V.banner('📈 好況！ 全員の給料アップ');Sound.good();say(p,'好況！ しばらく全員の給料が3割アップ')}
  else{G.econ=null;say(p,'景気は横ばい…')}
}
['36','85','104','130'].forEach(id=>{const q=SQ[id];q.c='blue';q.k='event';q.a=null;q.m='?';q.t='経済ニュース：景気がゆれる（ルーレットで不況・好況が決まる）';SP[id]=async p=>econNews(p)});
{const q=SQ['93'];q.c='blue';q.k='event';q.a=null;q.m='?';q.t='株価の変動：ルーレットで暴落・横ばい・急騰（株券1枚につき）';
 SP['93']=async p=>{
  if(!p.stocks.length){say(p,'株券がないので影響なし');return}
  const r=await spin(p,'duel'),n=p.stocks.length;
  if(r<=3){const a=8000*n;Sound.bad();say(p,`株価が暴落… 株券${n}枚で −${fmt(a)}円`);await pay(p,a,{discount:false})}
  else if(r>=8){const a=20000*n;Sound.good();say(p,`株価が急騰！ 株券${n}枚で +${fmt(a)}円`);await income(p,a)}
  else say(p,'株価は横ばい')}}
function applyDifficulty(){                  // ピンチは重く、ラッキーは少し小さく
  SQDATA.forEach(q=>{
    if(SP[q.id]||q.a===null||q.a===0)return;
    if(q.c==='red'&&q.a<0)q.a=Math.round(q.a*1.7/500)*500;
    else if(q.c==='green'&&q.a>0)q.a=Math.round(q.a*.7/500)*500;
  });
}
applyDifficulty();

/* ---------- 山あり谷あり：自分で選ぶ大きな買い物・勝負（借金するか、順調にいくか、一攫千金か） ---------- */
function setSq(id,c,k,t,m,a=null){const q=SQ[id];q.c=c;q.k=k;q.t=t;q.m=m;q.a=a;q.x=null}
const riskPick=(p,n)=>Math.min(n-1,p.risk<.3?0:p.risk<.6?1:p.risk<.82?2:3);      // CPUの性格（堅実〜勝負師）
async function venture(p,o){                                  // 賭け・投資：金額を選ぶ → ルーレットで倍率が決まる
  const i=await ask(p,{head:o.head,color:o.color||'#6a4fd0',title:o.title,text:`${o.desc}<br><small>お金が足りない分は約束手形で用意できます（現金 ${fmt(p.cash)}円）</small>`,
    btns:o.stakes.map(v=>v?`${fmt(v)}円を出す`:o.no||'やめておく'),pick:riskPick(p,o.stakes.length),col:true});
  const st=o.stakes[i];if(!st){say(p,`${p.name}：${o.no||'やめておいた'}`);return}
  await pay(p,st,{discount:false});
  const r=await duelRoll(p,x=>o.table[x-1]>=1),m=o.table[r-1],g=Math.round(st*m);
  joy(p,m>=5?12:m>1?4:m<1?-5:0);
  if(m>=5){V.banner(`💰 一攫千金！ ×${m}`);Sound.fanfare();V.confetti(p.pos)}else if(m>1)Sound.good();else Sound.bad();
  await ask(p,{head:o.head,color:m>1?'#2fb36f':m===1?'#8a8aa0':'#e8454c',title:`出目は ${r}！ ${m>=5?'大当たり！！':m>1?'成功！':m===1?'元本だけ戻った':m>0?'半分だけ戻った…':'失敗… 全部なくなった'}`,
    text:m>0?`${fmt(st)}円 → <b class="${m>1?'plus':''}">${fmt(g)}円</b>（×${m}）`:`${fmt(st)}円を失いました`,btns:['OK'],pick:0});
  say(p,`${p.name}：${o.head} 出目${r} → ${m>0?'+'+fmt(g)+'円':'−'+fmt(st)+'円'}`);
  if(g>0)await income(p,g);
}
setSq('17','red','','運転免許を取る（18歳：ここから車に乗りかえ）','−10,000円',-10000);
setSq('23','red','','一人暮らしスタート：敷金・礼金を払う','−25,000円',-25000);
{const q=SQ['U1'];q.t='大学入学。入学金と学費（足りなければ奨学金＝約束手形）';q.m='−50,000円';q.a=-TUITION}
SQ['W1'].t+='／新生活の準備（スーツ・身のまわり）−20,000円';SQ['41'].t='転職フェア：転職するなら、候補3つから選べる（見てからやめてもOK）';
['29','68','91'].forEach(id=>SQ[id].t='昇進：ランクアップ！ ランクアップ済みなら昇進ボーナス（給料1回分）。通過でもOK');
JOBS.forEach(j=>{if(j.ab==='promo2')j.abt='昇進マスで、ランクアップに加えて昇進ボーナスももらえる'});
SQ['102'].t='ペットを飼っていたら：赤ちゃんが生まれる。犬か猫を選んでペットピン追加';
{const q=SQ['21'];q.t='合流。大学ルート：社会人デビュー（最初の給料をもらい、家具・家電をそろえる）／就職ルート：給料だけもらう';q.m='給料（大学ルートは −20,000円）'}
setSq('103','red','','親の介護費用','−35,000円',-35000);
setSq('140','red','','入院と手術（健康保険で無効）','−30,000円',-30000);INS_FOR['140']='health';
setSq('32','blue','event','マイカーを買う？ 新車・中古車・買わないから選ぶ','?');
SP['32']=async p=>{
  const i=await ask(p,{head:'🚗 マイカー',color:'#3f8cff',title:'車を買う？',text:'<small>新車があると、プロポーズが成功しやすくなります（必要な出目−1）。足りない分は約束手形（ローン）</small>',btns:['✨ 新車（−60,000円）','🚙 中古車（−20,000円）','買わない'],pick:p.risk>.7?0:p.risk>.3?1:2,col:true});
  if(i===0){await pay(p,60000);p.newCar=true;p.carLevel++;V.upgradeCar(p);say(p,`${p.name}：ピカピカの新車を購入！`);await photoCard(p,'🚗 新車！','#3f8cff','わ〜い！ ピカピカの新車がきた！',photoOf('carPhoto',p,'新車、買いました！'),`${p.name}、新車を買いました！`)}
  else if(i===1){await pay(p,20000);say(p,`${p.name}：中古車を購入`)}
  else say(p,`${p.name}：車は買わなかった`);
};
setSq('47','blue','event','友人に「連帯保証人になって」と頼まれた…','?');
SP['47']=async p=>{
  const i=await ask(p,{head:'🤝 連帯保証人',color:'#e8454c',title:'友人の借金の、連帯保証人になる？',text:'引き受けると、ルーレットで運命が決まります<br><small>1〜3：友人が夜逃げ… <b class="minus">−80,000円</b>／4〜10：友人が成功してお礼 <b class="plus">+15,000円</b></small>',btns:['引き受ける','断る'],pick:p.risk>.6?0:1,col:true});
  if(i===1){say(p,`${p.name}：連帯保証人は断った`);return}
  const r=await duelRoll(p,x=>x>=4);
  if(r<=3){Sound.bad();say(p,'友人が夜逃げ… 借金を肩代わり −80,000円');await ask(p,{head:'🤝 連帯保証人',color:'#e8454c',title:'友人が夜逃げした…',text:'借金 <b class="minus">80,000円</b> を肩代わりすることに',btns:['OK'],pick:0});await pay(p,80000,{discount:false})}
  else{Sound.good();say(p,'友人の事業が成功！ お礼 +15,000円');await income(p,15000)}
};
setSq('49','blue','duel','「必ずもうかる」という投資話：出す金額を選んでルーレット','?');
SP['49']=async p=>venture(p,{head:'📈 あやしい投資話',title:'「必ずもうかります」と言われた…',desc:'1〜6：だまされて全損／7〜8：×1.5／9：×3／<b>10：×6</b>',stakes:[0,30000,60000,100000],table:[0,0,0,0,0,0,1.5,1.5,3,6]});
setSq('59','blue','duel','カジノでひと勝負：賭け金を選んでルーレット','?');
SP['59']=async p=>venture(p,{head:'🎰 カジノ',color:'#c98a00',title:'カジノでひと勝負！',desc:'1〜6：没収／7〜9：×2／<b>10：ジャックポット ×5</b>',stakes:[0,20000,50000,100000],table:[0,0,0,0,0,0,2,2,2,5],no:'見るだけにする'});
setSq('75','blue','event','高級ブランド店の前を通りかかった…（お宝カードが買える）','?');
SP['75']=async p=>{
  const i=await ask(p,{head:'👜 高級ブランドの誘惑',color:'#c98a00',title:'衝動買いする？',text:'30,000円で、<b>お宝カードを1枚</b>手に入れます（ゴールで換金。何が出るかはお楽しみ）',btns:['買う（−30,000円）','がまんする'],pick:p.risk>.5?0:1,col:true});
  if(i===1){say(p,`${p.name}：がまんした`);return}
  await pay(p,30000);const pool=ITEMS.filter(x=>x.ty==='col');await handleItem(p,{...pickOf(pool)});
};
setSq('98','blue','duel','ベンチャー企業に出資しないか？ 大化けするか、紙くずか','?');
SP['98']=async p=>venture(p,{head:'🚀 ベンチャー出資',title:'友人の会社に出資する？',desc:'1〜5：倒産して全損／6：元本だけ戻る／7：×1.5／8：×2／9：×3／<b>10：上場して ×6</b>',stakes:[0,50000,100000,200000],table:[0,0,0,0,0,1,1.5,2,3,6]});
setSq('122','blue','duel','老後資金を増やしたい：暗号資産に手を出す？','?');
SP['122']=async p=>venture(p,{head:'🪙 暗号資産',title:'老後資金を、暗号資産で増やす？',desc:'1〜4：暴落して全損／5：半分に／6：元本／7：×1.5／8：×2／9：×3／<b>10：×5</b>',stakes:[0,50000,100000,200000],table:[0,0,0,0,.5,1,1.5,2,3,5]});

/* ---------- 結婚のチャンスは何回かある ---------- */
SP['51']=async p=>p.spouse?anniversary(p):tryMarry(p,false);
async function anniversary(p){                             // すでに結婚していたら：結婚記念日でお祝い金
  joy(p,5);Sound.good();say(p,`${p.name}：結婚記念日！ お祝い金 +10,000円`);
  await ask(p,{head:'💐 結婚記念日',color:'#ff6fa5',title:`${p.spouseInfo?p.spouseInfo.name+'さんと':'夫婦で'}結婚記念日！`,text:(p.spouseInfo?picHtml(p,p.spouseInfo,'spouse',`${p.name} と ${p.spouseInfo.name} さんの結婚記念日`):'')+'みんなからお祝い金 <b class="plus">+10,000円</b>（幸せレベルもアップ）',btns:['OK'],pick:0});
  await income(p,10000);
}
async function partyOrAnniv(p){
  if(p.spouse)return anniversary(p);
  await ask(p,{head:'💘 婚活パーティー',color:'#ff6fa5',title:'すてきな出会いがあった！',text:'プロポーズのチャンスです',btns:['OK'],pick:0});
  await tryMarry(p,true);
}
['66','89'].forEach(id=>{setSq(id,'blue','family','婚活パーティー：独身ならプロポーズのチャンス／結婚していたら結婚記念日でお祝い金','?');SP[id]=partyOrAnniv});

/* ---------- ハプニング（人生のできごと）を増やす。後半は大きな出費も ---------- */
['28','112','137','138','143','144','148','S9','W7'].forEach(id=>{setSq(id,'blue','event','人生のできごと（何が起こるかはお楽しみ）','?');SP[id]=async p=>lifeEvent(p)});
const pct=(p,rate,min)=>Math.max(min,Math.round(Math.max(0,p.cash)*rate/1000)*1000);
Object.assign(LIFE,{
  meet:{ok:p=>!p.spouse&&ageOfKey(p.pos)>=22,w:4,run:async p=>{await ask(p,{head:'💘 人生のできごと',color:'#ff6fa5',title:'運命の出会い！',text:'プロポーズのチャンスです',btns:['OK'],pick:0});await tryMarry(p,true)}},
  nursing:{ok:p=>ageOfKey(p.pos)>=66&&!p.seniorRes,w:4,run:async p=>{const a=pct(p,.45,250000);Sound.bad();
    await ask(p,{head:'🏥 人生のできごと',color:'#e8454c',title:'老人ホームに入ることに',text:`入居一時金 <b class="minus">${fmt(a)}円</b><br><small>現金の45%（最低250,000円）。足りない分は約束手形</small>`,btns:['OK'],pick:0});say(p,`老人ホームの入居一時金 −${fmt(a)}円`);await pay(p,a,{discount:false})}},
  bigscam:{ok:p=>ageOfKey(p.pos)>=60,w:3,run:async p=>{
    if(has(p,'sec')||jobAb(p)==='void_scam'){await ask(p,{head:'📞 人生のできごと',color:'#2fb36f',title:'「オレだよオレ」… あやしい電話',text:'対策のおかげで、だまされませんでした',btns:['OK'],pick:0});say(p,'振り込め詐欺… 対策のおかげで無事');return}
    const a=pct(p,.3,150000);Sound.bad();await ask(p,{head:'📞 人生のできごと',color:'#e8454c',title:'振り込め詐欺にだまされた…',text:`被害額 <b class="minus">${fmt(a)}円</b><br><small>現金の30%（最低150,000円）。セキュリティソフトがあれば無効でした</small>`,btns:['OK'],pick:0});say(p,`振り込め詐欺の被害 −${fmt(a)}円`);await pay(p,a,{discount:false})}},
  crash:{ok:p=>ageOfKey(p.pos)>=55,w:2,run:async p=>{const a=pct(p,.2,60000);Sound.bad();
    await ask(p,{head:'📉 人生のできごと',color:'#e8454c',title:'老後のための投資信託が暴落…',text:`損失 <b class="minus">${fmt(a)}円</b><br><small>現金の20%（最低60,000円）</small>`,btns:['OK'],pick:0});say(p,`投資信託が暴落 −${fmt(a)}円`);await pay(p,a,{discount:false})}},
  care:{ok:p=>ageOfKey(p.pos)>=60,w:3,run:async p=>{const ins=has(p,'health'),a=ins?90000:180000;Sound.bad();
    await ask(p,{head:'🩺 人生のできごと',color:'#e8454c',title:'大きな手術と、長いリハビリ',text:`医療・介護費 <b class="minus">${fmt(a)}円</b>${ins?'（健康保険で半額）':'<br><small>健康保険があれば半額でした</small>'}`,btns:['OK'],pick:0});say(p,`医療・介護費 −${fmt(a)}円`);await pay(p,a,{discount:false})}},
  gift:{ok:p=>p.kidList.some(k=>ageOfKey(p.pos)-k.bornAge>=25),w:2,run:async p=>{const k=pickOf(p.kidList.filter(k=>ageOfKey(p.pos)-k.bornAge>=25));
    const i=await ask(p,{head:'🏠 人生のできごと',color:'#3f8cff',title:`${k.name}が「家を買いたい」と相談に来た`,text:'頭金 100,000円を援助する？<br><small>援助すると幸福度アップ。足りない分は約束手形</small>',btns:['援助する（−100,000円）','ことわる'],pick:p.risk>.4?0:1,col:true});
    if(i===0){joy(p,8);say(p,`${k.name}の家の頭金を援助 −100,000円`);await pay(p,100000,{discount:false})}else{joy(p,-3);say(p,'援助はことわった…')}}}
});
['71','114','134'].forEach(id=>{setSq(id,'red','','警察に呼び止められた！（ルーレットで罪状が決まる。1なら人違い）','?');SP[id]=async p=>arrest(p)});
Object.assign(LIFE,{
  solo:{ok:p=>!p.spouse&&ageOfKey(p.pos)>=20,w:2,run:async p=>{await ask(p,{head:'🌏 人生のできごと',color:'#2fb36f',title:'ひとり旅で、一生の思い出ができた！',text:'自由な時間を満喫。幸せレベルが大きくアップ',btns:['OK'],pick:0});say(p,`${p.name}：ひとり旅で最高の思い出`)}},
  hobby:{ok:p=>!p.spouse,w:2,run:async p=>{await ask(p,{head:'🎸 人生のできごと',color:'#2fb36f',title:'趣味の仲間ができた！',text:'好きなことに夢中になれる毎日。幸せレベルがアップ',btns:['OK'],pick:0});say(p,`${p.name}：趣味の仲間ができた`)}},
  friend:{ok:()=>true,w:1,run:async p=>{await ask(p,{head:'🍻 人生のできごと',color:'#2fb36f',title:'なつかしい友だちと再会！',text:'昔話に花が咲いた。幸せレベルがアップ',btns:['OK'],pick:0});say(p,`${p.name}：旧友と再会`)}}
});
Object.assign(LIFE,{
  loverChance:{ok:p=>!p.spouse&&!p.lover&&ageOfKey(p.pos)>=18,w:4,run:async p=>{
    await ask(p,{head:'💗 人生のできごと',color:'#ff6fa5',title:'すてきな出会いがあった！',text:'おつきあいするなら、3人の中から選べます<br><small>断ることもできます</small>',btns:['出会いを大切にする','今は仕事がたのしい'],pick:p.risk>.3?0:1,col:true}).then(async i=>{if(i===0)await newLover(p);else say(p,'今は仕事に集中！')})}},
  lateLove:{ok:p=>!p.spouse&&ageOfKey(p.pos)>=45,w:4,run:async p=>{
    const first=!p.lover;
    await ask(p,{head:'🌸 人生のできごと',color:'#ff6fa5',title:'同窓会で、なつかしい人と再会！',text:first?'あの頃のときめきが、よみがえる…<br>おつきあいが始まります':'おつきあいしている人と、ゆっくりと将来を考えるように…<br>プロポーズのチャンスです',btns:['OK'],pick:0});
    if(first)await newLover(p);else await tryMarry(p,true)}},
  suspicion:{ok:p=>p.spouse&&p.spouseInfo&&!p.affairInfo,w:2,run:async p=>{
    Sound.bad();
    const i=await ask(p,{head:'🕵 人生のできごと',color:'#6a4fd0',title:`${p.spouseInfo.name}さんの帰りが、最近おそい…`,text:'探偵に調べてもらう？（−10,000円）<br><small>調べると、ルーレットで<b>5以下</b>なら「浮気が発覚」、6以上なら「ただの誤解」でした</small>',btns:['調べる（−10,000円）','信じて、何もしない'],pick:p.risk>.5?0:1,col:true});
    if(i===0){await pay(p,10000,{discount:false});const r=await duelRoll(p,x=>x<=5);
      if(r<=5){say(p,'探偵の調査で、浮気が発覚…');await LIFE.cheated.run(p);joy(p,LIFE_JOY.cheated||0)}
      else{say(p,'ただの残業と同窓会でした。誤解でごめんなさい');joy(p,2)}}
    else{say(p,'相手を信じることにした');joy(p,2)}}}
});
const LIFE_JOY={loverChance:3,lateLove:4,suspicion:0,solo:12,hobby:9,friend:6,jobless:-8,mateJobless:-3,cheated:-8,exposed:-6,divorce:-3,delinquent:-4,arrest:-8,quake:-6,illness:-6,scam:-5,inherit:8,cold:-1,nursing:-5,bigscam:-8,care:-6,crash:-5};

/* ---------- 追加コース（分かれ道で選ぶ） ---------- */
async function treasure(p,n){const pool=ITEMS.filter(x=>x.ty==='col');for(let i=0;i<n;i++)await handleItem(p,{...pickOf(pool)})}
setSq('86','gold','','コースの分かれ道：ドリームトレジャー／キャリアアップ／まっすぐ','0');
SP['86']=async p=>{
  const i=await ask(p,{head:'マス86　コースの分かれ道',color:'#c98a00',title:'どのコースに進む？',text:'💎 <b>ドリームトレジャー</b>：お宝をねらう冒険コース<br>📈 <b>キャリアアップ</b>：昇進・転職で給料を上げるコース<br>➡ <b>まっすぐ</b>：いつもの道',btns:['💎 ドリームトレジャー','📈 キャリアアップ','➡ まっすぐ進む'],pick:p.risk>.6?0:p.risk>.25?1:2,col:true,branch:'86'});
  p.route3=['D','C','M'][i];say(p,`${p.name}は「${['ドリームトレジャー','キャリアアップ','まっすぐ'][i]}」コースへ`);if(i<2)await stepAndLand(p);
};
setSq('120','gold','','ギャンブルエリアの入口：一発逆転をねらう？ まっすぐ進む？','0');
SP['120']=async p=>{
  const i=await ask(p,{head:'マス120　ギャンブルエリアの入口',color:'#c98a00',title:'ギャンブルエリアに入る？',text:'🎰 <b>ギャンブルエリア</b>：一発逆転か、大損か。ハイリスク・ハイリターン<br>➡ <b>まっすぐ</b>：いつもの道',btns:['🎰 ギャンブルエリアに入る','➡ まっすぐ進む'],pick:p.risk>.55?0:1,col:true,branch:'120'});
  p.route4=i===0?'G':'M';say(p,`${p.name}は${i===0?'ギャンブルエリアへ！':'まっすぐ進む'}`);if(i===0)await stepAndLand(p);
};
// 💎 ドリームトレジャー
setSq('D1','blue','item','お宝発見！ お宝カードを1枚もらう','0');SP['D1']=async p=>treasure(p,1);
setSq('D2','blue','duel','遺跡を発掘：出た数 × 8,000円','+8,000円〜80,000円');SP['D2']=async p=>{const r=await duelRoll(p);say(p,`遺跡から出土品！ ${r} × 8,000円`);await income(p,r*8000)};
setSq('D3','red','','探検の装備をそろえる','−20,000円',-20000);
setSq('D4','blue','item','洞くつの奥でお宝カードを1枚もらう','0');SP['D4']=async p=>treasure(p,1);
setSq('D5','blue','duel','沈没船の宝探し：8以上で財宝 +150,000円／3以下で遭難 −30,000円','?');
SP['D5']=async p=>{const r=await duelRoll(p,x=>x>=8);if(r>=8){joy(p,8);Sound.fanfare();say(p,'財宝を引き上げた！ +150,000円');await income(p,150000)}else if(r<=3){Sound.bad();say(p,'遭難して救助費用 −30,000円');await pay(p,30000)}else say(p,'何も見つからなかった')};
setSq('D6','yellow','','給料日','給料');
setSq('D7','blue','item','伝説の宝箱！ お宝カードを2枚もらう','0');SP['D7']=async p=>treasure(p,2);
setSq('D8','blue','duel','お宝鑑定団：持っているお宝1枚につき 出た数 × 2,000円','?');
SP['D8']=async p=>{const n=p.items.filter(i=>i.ty==='col').length;if(!n){say(p,'お宝を持っていないので鑑定できない');return}const r=await duelRoll(p);say(p,`お宝${n}枚 × 出た数${r} × 2,000円`);await income(p,n*r*2000)};
// 📈 キャリアアップ
setSq('C1','blue','job','資格の勉強：受講料を払って資格マーカーを1つ得る','−15,000円');SP['C1']=async p=>{await pay(p,15000);p.qual++;say(p,'資格マーカーを1つ獲得！');V.hud()};
setSq('C2','blue','job','昇進：ランクアップ！ ランクアップ済みなら昇進ボーナス（給料1回分）','0');SP['C2']=async p=>promote(p);
setSq('C3','yellow','','給料日','給料');
setSq('C4','blue','job','ヘッドハンティング：専門職の山から1枚引いて転職できる','0');SP['C4']=async p=>{await chooseJob(p,'s',1,'ヘッドハンティング！ 専門職に転職できる',true)};
setSq('C5','red','','接待ゴルフの出費','−10,000円',-10000);
setSq('C6','blue','job','昇進：ランクアップ！ ランクアップ済みなら昇進ボーナス（給料1回分）','0');SP['C6']=async p=>promote(p);
setSq('C7','yellow','','給料日','給料');
setSq('C8','blue','duel','役員レース：7以上で役員に（昇進マーカー3つ＝給料＋15,000円）','?');
SP['C8']=async p=>{if(!p.job||p.retired){say(p,'仕事がないので参加できない');return}const r=await duelRoll(p,x=>x>=7);if(r>=7){p.promo+=3;joy(p,6);Sound.fanfare();say(p,'役員に就任！ 給料＋15,000円');V.hud()}else say(p,'役員にはなれなかった…')};
// 🎰 ギャンブルエリア
setSq('G1','blue','duel','競馬：賭け金を選ぶ。8〜9で3倍、10で万馬券10倍','?');
SP['G1']=async p=>venture(p,{head:'🐎 競馬',color:'#c98a00',title:'大穴をねらう？',desc:'1〜7：はずれ／8〜9：×3／<b>10：万馬券 ×10</b>',stakes:[0,20000,50000,100000],table:[0,0,0,0,0,0,0,3,3,10],no:'見るだけにする'});
setSq('G2','red','','入場料と飲み代','−10,000円',-10000);
setSq('G3','blue','duel','カジノ：賭け金を選んでルーレット','?');
SP['G3']=async p=>venture(p,{head:'🎰 カジノ',color:'#c98a00',title:'カジノでひと勝負！',desc:'1〜6：没収／7〜9：×2／<b>10：ジャックポット ×5</b>',stakes:[0,20000,50000,100000],table:[0,0,0,0,0,0,2,2,2,5],no:'見るだけにする'});
setSq('G4','blue','duel','丁半ばくち：現金の半分を賭ける。偶数で勝ち、奇数で負け','?');
SP['G4']=async p=>{const st=Math.floor(Math.max(0,p.cash)/2000)*1000;if(st<1000){say(p,'賭けるお金がない…');return}
  const i=await ask(p,{head:'🎲 丁半ばくち',color:'#c98a00',title:`現金の半分（${fmt(st)}円）を賭ける？`,text:'偶数（丁）なら同じ額をもらう／奇数（半）なら没収',btns:['勝負する','やめておく'],pick:p.risk>.5?0:1,col:true});
  if(i===1){say(p,'やめておいた');return}
  const r=await duelRoll(p,x=>x%2===0);if(r%2===0){joy(p,4);Sound.good();say(p,`丁！ +${fmt(st)}円`);await income(p,st)}else{joy(p,-5);Sound.bad();say(p,`半… −${fmt(st)}円`);await pay(p,st,{discount:false})}};
setSq('G5','yellow','','給料日','給料');
setSq('G6','blue','duel','高レートポーカー：大きく賭けて、大きく勝つか負けるか','?');
SP['G6']=async p=>venture(p,{head:'🃏 高レートポーカー',color:'#c98a00',title:'VIPルームに招かれた',desc:'1〜5：全損／6：元本／7〜8：×2／9：×3／<b>10：×5</b>',stakes:[0,50000,150000,300000],table:[0,0,0,0,0,1,2,2,3,5],no:'ことわる'});
setSq('G7','red','','イカサマにひっかかった','−40,000円',-40000);
setSq('G8','blue','duel','最後の一発：現金すべてを賭ける。9〜10で4倍、7〜8で2倍、6以下で全部失う','?');
SP['G8']=async p=>{const st=Math.floor(Math.max(0,p.cash)/1000)*1000;if(st<1000){say(p,'賭けるお金がない…');return}
  const i=await ask(p,{head:'💥 最後の一発',color:'#e8454c',title:`現金すべて（${fmt(st)}円）を賭ける？`,text:'9〜10：<b>×4</b>／7〜8：×2／1〜6：全部失う',btns:['全部賭ける！','やめておく'],pick:p.risk>.8?0:1,col:true});
  if(i===1){say(p,'やめておいた');return}
  await pay(p,st,{discount:false});const r=await duelRoll(p,x=>x>=7),m=r>=9?4:r>=7?2:0;
  if(m){joy(p,m===4?14:6);if(m===4){V.banner('💰 一攫千金！ ×4');V.confetti(p.pos)}Sound.fanfare();say(p,`大勝ち！ ${fmt(st)}円 → ${fmt(st*m)}円`);await income(p,st*m)}else{joy(p,-10);Sound.bad();say(p,`すべて失った… −${fmt(st)}円`)}};

async function landEffect(p,sq){
  if(SP[sq.id])return SP[sq.id](p,sq);
  switch(sq.c){
    case 'yellow':return payday(p,sq.id,false);
    case 'green':{
      const a=sq.a*(sq.x?mulCount(p,sq.x):1);
      if(a>0){Sound.good();joy(p,3);return income(p,a)}return;
    }
    case 'red':return redSq(p,sq);
    case 'blue':if(sq.k==='item')return drawItem(p,1);return;
  }
}
const NEED_KID=new Set(['56','57','64','78','108','115','S7','117','129']);   // 子どもがいないと対象外
const NEED_MATE=new Set(['52']);                                                                  // パートナーがいないと対象外
NEED_KID.forEach(id=>{const q=SQ[id];q.t='子どもがいたら：'+q.t.replace('（子どもがいなければ0）','')});
NEED_MATE.forEach(id=>{const q=SQ[id];q.t='結婚していたら：'+q.t});
async function land(p){
  await checkVehicle(p);
  const sq=SQ[p.pos];
  V.flash(p.pos);Sound.stopSq();
  const skip=NEED_KID.has(sq.id)&&p.kids===0?'子どもがいないので、このマスは対象外です':NEED_MATE.has(sq.id)&&!p.spouse?'パートナーがいないので、このマスは対象外です':'';
  await showSq(p,sq,skip);
  V.bubbleOff();
  if(sq.id!=='1'&&!skip)await landEffect(p,sq);
  // STOPマスの次もSTOPマスなら、また止まらずにそのまま続けて実行（例：卒業U12 → 合流21）
  if(!p.finished&&sq.id!=='150'&&p.pos===sq.id&&isStop(sq)){
    const nk=nextKey(p);
    if(nk&&isStop(SQ[nk])){p.pos=nk;await V.step(p,nk);await land(p);return}
  }
  await sleep(250);
}

/* ---------- ゴール精算 ---------- */
async function arriveGoal(p){                               // ゴールに着いた：順位が決まるだけ。集計は全員がゴールしてから
  G.order.push(p);p.rank=G.order.length;joy(p,5);
  if(p.chased){p.chased=false;await V.thugsLeave(p)}
  V.confetti(p.pos);await V.finishCar(p);                    // 光につつまれて、天界へ
  p.finished=true;V.hud();recordHist(p);
  await ask(p,{head:`🏁 ゴール！ ${p.rank}着`,color:'#c98a00',title:`${p.name} がゴール！`,text:'最終決算は、<b>全員がゴールしてから</b>行います。<br>それまでは天界から、自分の番にボーナスルーレット（10,000円 × 出た数）を回せます<br><small>天界では、みんなひとり。家族やペットとは、ここでお別れです</small>',btns:['OK'],pick:0});
}
async function finalSettle(p){                              // 最終決算：家・お宝・株を換金、手形を返済、到着順ボーナス
  G.cur=G.players.indexOf(p);V.focus(p);V.hud();
  const rep=p.report;rep.push(['ゴール時の現金',p.cash]);
  let total=0;const add=(label,v)=>{rep.push([label,v]);total+=v};
  // 家の売却
  for(const h of p.houses){
    let v;if(h.sell==='roll25'){const r=await spin(p,'duel');v=r*25000;say(p,`${h.n}：出た数${r}×25,000`)}else v=h.sell;
    add(`${h.n}を売却`,v);
  }
  // アイテムの換金
  for(const it of p.items.filter(i=>i.ty==='col')){
    let v=it.val;
    if(it.c==='paint'){const r=await spin(p,'duel');v=r*5000;say(p,`名画：出た数${r}×5,000`)}
    if(it.c==='vase'){const r=await spin(p,'duel');v=r===1?0:15000;say(p,`古いつぼ：出た数${r}`)}
    add(`${it.n}を換金`,v);
  }
  if(p.stocks.length)add(`株券${p.stocks.length}枚を買い取り`,p.stocks.length*10000);
  if(p.memory)add('世界一周の思い出ボーナス',50000);
  if(p.book)add('自分史の出版ボーナス',15000);
  if(p.notes)add(`約束手形${p.notes}枚を返済`,-p.notes*NOTE_BACK);
  const bonus=[50000,30000,20000][p.rank-1]||10000;
  add(`到着順ボーナス（${p.rank}位）`,bonus);
  p.cash+=total;p.final=p.cash;p.settled=true;p.notes=0;p.houses=[];p.stocks=[];p.items=[];
  V.hud();recordHist(p);Sound.fanfare();
  const rows=rep.map(r=>`<tr><td>${r[0]}</td><td class="${r[1]<0?'minus':''}">${fmt(r[1])}</td></tr>`).join('');
  await ask(p,{head:`🧾 最終決算（${p.rank}着）`,color:'#c98a00',title:`${p.name} の最終決算`,text:`<table class="tbl">${rows}<tr><th>総資産</th><th>${fmt(p.final)}円</th></tr></table>`,btns:['OK'],pick:0});
}

/* ---------- 移動・ターン ---------- */
async function moveSteps(p,n){
  for(let i=0;i<n;i++){
    const nk=nextKey(p);if(!nk)break;
    p.pos=nk;await V.step(p,nk);V.hud();                   // 年齢などを1マスごとに更新
    const s=SQ[nk];
    if(isStop(s))break;                                   // STOPマスは通過できない
    if(i<n-1&&vehicleStop(p)){await checkVehicle(p);V.hud()}   // 乗り物が変わる年齢：給料日と同じく、一時停止して乗りかえたら、そのまま進む
    if(i<n-1&&s.c==='yellow')await payday(p,nk,true);      // 給料日は通過でももらえる
    if(i<n-1&&PASS_PROMO.has(nk)&&p.job){V.banner('📈 昇進マスを通過！');V.flash(nk);await sleep(500);G.passing=true;try{await SP[nk](p)}finally{G.passing=false}V.hud()}   // 昇進も通過でOK（一時停止して、そのまま進む）
    if(i<n-1&&s.k==='lottery'){                            // 宝くじも通過でOK
      if(LOT_SHOP.has(s.id)){V.banner('🎟 宝くじ売り場を通過！');await lotteryShop(p,true)}
      else if(p.tickets.length)await lotteryDraw(p,true,nk);
    }
  }
  V.chapter(chapterLabel(p.pos),p);
}
function scoreLanding(p,r){                                  // CPU用：r進んだ先の良し悪し
  let key=p.pos,sc=0;
  for(let i=0;i<r;i++){
    const nk=nextKey({...p,pos:key,route:p.route||'U',route2:p.route2||'S'},key);if(!nk)break;key=nk;const s=SQ[nk];
    if(isStop(s))break;
    if(i<r-1&&s.c==='yellow')sc+=1.5;
  }
  const s=SQ[key];sc+=({yellow:2,green:2,red:-2.2,blue:.2,gold:1})[s.c];
  if(s.c==='red'&&(p.redShield||INS_FOR[s.id]&&has(p,INS_FOR[s.id])))sc+=2.2;
  return sc;
}
async function modifyRoll(p,r){          // ターボチケット / ラッキーコイン
  const turbo=has(p,'turbo'),coin=has(p,'coin');
  if(!turbo&&!coin)return r;
  const opts=[{t:`このまま ${r} 進む`,v:r}];
  if(coin&&r<10)opts.push({t:`🪙 ラッキーコイン：${r+1} にする`,v:r+1,coin:1});
  if(coin&&r>1)opts.push({t:`🪙 ラッキーコイン：${r-1} にする`,v:r-1,coin:1});
  if(turbo)opts.push({t:'🎟 ターボチケット：回し直す',turbo:1});
  let pick=0;
  if(p.cpu){
    let best=scoreLanding(p,r),bi=0;
    opts.forEach((o,i)=>{if(o.v&&scoreLanding(p,o.v)>best+1.9){best=scoreLanding(p,o.v);bi=i}});
    if(bi===0&&turbo&&scoreLanding(p,r)<0)bi=opts.findIndex(o=>o.turbo);
    pick=bi;
  }
  const i=await ask(p,{head:'アイテムを使う？',color:'#8e6bff',title:`出目は ${r}`,text:'出目を変えたり、回し直したりできます',btns:opts.map(o=>o.t),pick,col:true});
  const o=opts[i];
  if(o.turbo){takeItem(p,'turbo');say(p,'ターボチケット！ もう一度回す');V.hud();const r2=await spin(p,'move');return r2}
  if(o.coin){takeItem(p,'coin');say(p,`ラッキーコイン！ 出目が ${o.v} に`);V.hud();return o.v}
  return r;
}
async function dividends(p,r){
  const q=G.stockOwner[r];
  if(q&&q!==p&&!q.finished){say(q,`${q.name}の株券「${r}」の配当 +5,000`);await income(q,5000)}
}

/* ---------- アイテム使用（自分の番・ルーレット前） ---------- */
function usableItems(p){
  const L=[];
  if(has(p,'back')&&others(p).length)L.push('back');
  if(has(p,'swap')&&others(p).some(q=>q.job)&&p.job)L.push('swap');
  if(has(p,'map'))L.push('map');
  if(has(p,'key')&&p.notes>0&&p.cash>=NOTE_LOAN)L.push('key');
  if(has(p,'coupon')&&!p.coupon)L.push('coupon');
  if(has(p,'boost')&&!p.booster)L.push('boost');
  return L;
}
async function backward(q,n){
  for(let i=0;i<n;i++){
    const pk=prevKey(q,q.pos);if(!pk)break;
    q.pos=pk;await V.step(q,pk);
    if(SQ[pk].c==='gold')break;                 // STOPマスは越えない
  }
}
async function useItem(p,c){
  const it=ITEM_BY_CODE[c];
  if(c==='back'){
    const L=others(p);
    const lead=L.reduce((a,b)=>assetsOf(b)>assetsOf(a)?b:a,L[0]);
    const i=await ask(p,{head:'バックギア',color:'#8e6bff',title:'誰を3マス戻す？',text:'STOPマスは越えません',btns:[...L.map(q=>q.name),'やめる'],pick:L.indexOf(lead),col:true});
    if(i>=L.length){say(p,'バックギアの使用をやめた');return}
    takeItem(p,'back');const t=L[i];say(p,`${t.name}を3マス戻した！`);await backward(t,3);
  }else if(c==='swap'){
    const L=others(p).filter(q=>q.job);
    const best=L.reduce((a,b)=>b.job.sal>a.job.sal?b:a,L[0]);
    const i=await ask(p,{head:'職業交換チケット',color:'#8e6bff',title:'誰と職業を交換する？',text:`あなたの職業：${p.job.n}`,btns:[...L.map(q=>`${q.name}（${q.job.n}）`),'やめる'],pick:L.indexOf(best),col:true});
    if(i>=L.length){say(p,'職業交換チケットの使用をやめた');return}
    takeItem(p,'swap');const t=L[i];[p.job,t.job]=[t.job,p.job];[p.jobRank,t.jobRank]=[t.jobRank,p.jobRank];say(p,`${p.name}と${t.name}が職業を交換！`);V.hud();V.pins(p);V.pins(t);
  }else if(c==='map'){
    takeItem(p,'map');const r=await spin(p,'duel');
    if(r===10){say(p,'宝を発見！ +50,000');await income(p,50000);Sound.fanfare()}else say(p,`出た数${r}… 宝は見つからなかった`);
  }else if(c==='key'){
    takeItem(p,'key');p.notes--;p.cash-=NOTE_LOAN;checkChase(p);say(p,'金庫カギで手形1枚を利息なしで返済！');Sound.stamp();V.hud();
  }else if(c==='coupon'){takeItem(p,'coupon');p.coupon=true;say(p,'次の支払いが半額になります')}
  else if(c==='boost'){takeItem(p,'boost');p.booster=true;say(p,'次にもらうお祝い金が2倍になります')}
  V.hud();
}
async function cpuItems(p){
  if(p.notes>0&&p.cash>=p.notes*NOTE_BACK+20000)await repayNotes(p,p.notes);          // CPU：余裕ができたら手形を返す
  const L=usableItems(p);
  for(const c of L){
    if(c==='map'||c==='key'||c==='coupon')await useItem(p,c);
    if(c==='boost'&&['46','47','48','49','50','51','52','53','54','55','60','65','70','71'].includes(p.pos))await useItem(p,c);
    if(c==='swap'&&p.job){const L2=others(p).filter(q=>q.job&&q.job.sal>p.job.sal+8000);if(L2.length)await useItem(p,c)}
    if(c==='back'){
      const lead=others(p).reduce((a,b)=>assetsOf(b)>assetsOf(a)?b:a);
      if(assetsOf(lead)>assetsOf(p)+20000)await useItem(p,c);
    }
  }
}

/* ---------- 1ターン ---------- */
async function takeTurn(p){
  V.focus(p);V.hud();await V.turnIntro(p);
  if(p.skip>0){
    if(has(p,'nap')){
      const i=await ask(p,{head:'1回休み',color:'#e8454c',title:'おやすみ免除券を使う？',text:'使うと休まずに進めます',btns:['使う','休む'],pick:0});
      if(i===0){takeItem(p,'nap');p.skip=0;say(p,'おやすみ免除券を使った！');V.hud();if(p.inJail){p.inJail=false;await V.release(p)}}
    }
    if(p.skip>0){
      p.skip--;say(p,`${p.name}は1回休み${p.inJail?'（留置所）':''}`);await sleep(700);
      if(p.inJail&&p.skip===0){say(p,`${p.name}は釈放されました`);p.inJail=false;await V.release(p)}      // 休みが明けたら留置所から出る
      recordHist(p);return;
    }
  }
  let guard=0;
  do{
    p.again=false;
    if(p.cpu)await cpuItems(p);
    G.awaiting=p;V.hud();
    let steps;
    if(p.doubleNext){
      p.doubleNext=false;const a=await spin(p,'move'),b=await spin(p,'move');
      p.lastRoll=b;await dividends(p,a);await dividends(p,b);
      steps=a+b;say(p,`海外出張：${a}＋${b}＝${steps}マス進む`);G.awaiting=null;
    }else{
      let r=await spin(p,'move');G.awaiting=null;
      await dividends(p,r);
      r=await modifyRoll(p,r);p.lastRoll=r;steps=r;
      say(p,`${p.name}：${r} が出た！`);
    }
    if(p.bonus){steps+=p.bonus;say(p,`自転車ボーナス+${p.bonus}`);p.bonus=0}
    await moveSteps(p,steps);
    await land(p);
    V.hud();
  }while(p.again&&!p.finished&&++guard<5);
  joy(p,-1.3);                                             // 何もなければ、少しずつ下がっていく
  if(p.weddingCar>0){p.weddingCar--;if(!p.weddingCar){say(p,`${p.name}：ウェディングカーはここまで。ふだんの車にもどる`);V.pins(p)}}
  recordHist(p);
}

function setupGame(list){
  G.players=list.map((o,i)=>newPlayer(i,o.name,o.cpu,o.color,o.cloth,o.gender,o));
  G.cur=0;G.order=[];G.over=false;G.turnNo=0;
  G.stockOwner=Array(11).fill(null);G.houseTaken=Array(HOUSES.length).fill(false);
  G.hist={};G.econ=null;buildItemDeck();buildJobDecks();G.players.forEach(recordHist);
}
async function bonusTurn(p){                 // 先に上がった人も、ルーレットを回して「10,000円×出目」をもらえる
  V.focus(p);V.hud();await V.turnIntro(p,'ボーナスルーレット！');
  const r=await spin(p,'bonus');
  const amt=10000*r;
  say(p,`${p.name}：ボーナスルーレット ${r} × 10,000円 = +${fmt(amt)}円`);Sound.good();
  await income(p,amt);p.bonusTotal+=amt;recordHist(p);
}
function saveState(){return{players:G.players,cur:G.cur,turnNo:G.turnNo,order:G.order.map(p=>p.id),stockOwner:G.stockOwner.map(p=>p?p.id:null),houseTaken:G.houseTaken,hist:G.hist,econ:G.econ||null,deckG:G.deckG,deckS:G.deckS,deckI:G.deckI,discI:G.discI}}
function loadState(s){
  s.players.forEach((d,i)=>{if(G.players[i])Object.assign(G.players[i],d)});
  G.cur=s.cur;G.turnNo=s.turnNo;G.order=s.order.map(i=>G.players[i]);G.stockOwner=s.stockOwner.map(i=>i===null?null:G.players[i]);
  G.houseTaken=s.houseTaken;G.hist=s.hist||{};G.econ=s.econ||null;G.deckG=s.deckG;G.deckS=s.deckS;G.deckI=s.deckI;G.discI=s.discI;G.awaiting=null;G.over=false;
}
async function playGame(){
  while(active().length&&!G.over){
    if(typeof autoSave==='function')autoSave();           // 番のはじめに自動セーブ（「続きから」はここから再開）
    const p=G.players[G.cur];
    if(!p.finished){G.turnNo++;await takeTurn(p)}
    else if(!p.left&&active().length)await bonusTurn(p);
    G.cur=(G.cur+1)%G.players.length;
    if(G.turnNo>2500){break}      // 念のための安全弁
  }
  V.banner('🧾 全員ゴール！ 最終決算');await sleep(1200);
  for(const p of G.order)if(!p.left&&!p.settled)await finalSettle(p);      // 集計は最後にまとめて
  await V.results();
}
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
  const PASTEL=[0xff9cc0,0xffd25a,0x86c6ff,0xbfa4ff];                       // マスの地色はパステル4色を順ぐりに。ゲームの効果は、アイコンの下の丸い色で示す
  const eff=TILE_COL[sq.c],base=sq.c==='gold'?eff:PASTEL[((+sq.n||0)+(sq.r==='main'?0:(sq.r.charCodeAt(0)%4)))%4];
  const tex=canvasTex(256,256,(ctx)=>{
    ctx.scale(2,2);
    const g=ctx.createRadialGradient(52,46,6,64,64,70);g.addColorStop(0,'#ffffff');g.addColorStop(.35,hex(base));g.addColorStop(1,hex(base));
    ctx.fillStyle=hex(base);ctx.fillRect(0,0,128,128);
    ctx.globalAlpha=.5;ctx.fillStyle=g;ctx.fillRect(0,0,128,128);ctx.globalAlpha=1;
    ctx.strokeStyle='#fff';ctx.lineWidth=11;ctx.lineJoin='round';ctx.strokeRect(5.5,5.5,117,117);ctx.lineJoin='miter';     // 色つきの上面のまわりの白い枠線
    ctx.strokeStyle='rgba(255,255,255,.6)';ctx.lineWidth=1.6;ctx.setLineDash([4,4]);rr(ctx,15,15,98,98,12);ctx.stroke();ctx.setLineDash([]);
    let icon={yellow:'coin',green:'clover',red:'warn',blue:'q',gold:'flag'}[sq.c];
    if(sq.c==='blue')icon={item:'card',duel:'roulette',family:'heart',job:'tie',event:'q',lottery:'ticket'}[sq.k];
    ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
    ctx.lineWidth=6;ctx.strokeStyle='rgba(30,20,50,.55)';
    ctx.font=`900 34px ${FONT}`;const label=sq.id;ctx.strokeText(label,64,24);ctx.fillText(label,64,24);
    ctx.font=`900 15px ${FONT}`;ctx.lineWidth=4;const age=ageOfKey(sq.id)+'歳';
    const tw=ctx.measureText(age).width+12;ctx.fillStyle='rgba(30,20,50,.5)';rr(ctx,64-tw/2,37,tw,17,8);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(age,64,46);   // 年齢のラベル
    ctx.fillStyle=hex(eff);ctx.beginPath();ctx.arc(64,85,27,0,6.283);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.stroke();   // 効果の色の丸
    drawIcon(ctx,icon,64,85,40);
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
  ribBuild();                                                  // なめらかな帯のコースを決める（ribbon.js）
}
const DETOURS=[['D',8,86,90,1,6,0xf2c14e,.25],['C',8,86,90,-1,8,0x7fb2f0,-.4],['G',8,120,124,-1,8,0xb06ad9]];   // 置ける場所を総当たりで調べて決めた位置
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
function glbTick(dt){SPIN.forEach(w=>{w.rotation.z+=dt*.22;w.children.forEach(c=>{if(c.userData.gond)c.rotation.z=-w.rotation.z})})}
function glbLoad(name,tint,tkey,cb){
  const key=name+(tkey||'');
  let e=GLBC[key];
  if(e){if(e.t)cb(e.t);else if(!e.fail)e.q.push(cb);return}
  e=GLBC[key]={t:null,q:[cb],fail:false};
  if(typeof THREE.GLTFLoader==='undefined'){e.fail=true;return}
  new THREE.GLTFLoader().load('assets/'+name+'.glb',gl=>{
    try{e.t=name==='ferris_wheel'?glbBakeFerris(gl.scene,tint):glbBake(gl.scene,tint)}catch(err){e.fail=true;console.warn('GLB bake failed',name,err);return}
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
    w.traverse(q=>{if(q.userData.spinWheel)SPIN.push(q)});
    if(o.done)o.done(w,sxz);
  });
}
const HOUSE_GLB=['standard_house','family_house','log_house','single_story_house','standard_house','family_house'];let houseN=0;
const OFFICE_GLB=['office','office','tower_apartment','studio_apartment','office','tower_apartment'];
const autumnTint=h=>c=>{const hsl={};c.getHSL(hsl);if(hsl.h>.17&&hsl.h<.48&&hsl.s>.15)c.setHSL(h,Math.min(1,hsl.s*1.15),hsl.l)};   // 緑の葉を紅葉の色にする

function glbPreload(){['wedding_luxury','wedding_standard','city_hall','single_story_house','log_house','family_house','beach_house','castle_house'].forEach(n=>glbLoad(n,null,'',()=>{}))}   // 家カードの写真などで、すぐ使えるように先に読んでおく
/* ===== 街区表（島の設計図）=====
   島を「街区＝水平な区画」に分け、1か所に書く。ここから ①地形の段（高さ）②擁壁 ③階段の両端 ④地面の舗装 を作る。
   ・tier があるものは、その長方形を水平な段（low/mid/high）にする（あとに書いたものが優先。書かれていない所は mid）
   ・built=true は「舗装・建物のある街区」。擁壁は、built どうしの境目（用途がちがう街区の間）にだけ作る。
     片側が open（芝生・空き地）の段差は、擁壁にせず芝生のゆるい斜面にする
   ・paving は地面の舗装：['lot',x0,z0,x1,z1]=敷地（ふち付き）／['pat',柄番号,x0,z0,x1,z1]=石畳・レンガ・タイルの街区
   座標は x=東西, z=南北（北が小さい値） */
const DISTRICTS=[
  // --- mid（既定の高さ）の街区：境目の判定にだけ使う ---
  {id:'ridge',  name:'オフィス街（北の台地）',use:'office',     built:true, rect:[-42,0.5,40,11.5],  paving:[['lot',-38,0.5,38,11.5]]},
  {id:'park',   name:'西の公園',             use:'park',       built:true, rect:[-95,-10,-34,11.5], paving:[]},
  {id:'east',   name:'東の住宅地・病院',     use:'residential',built:true, rect:[28,-20,95,30],     paving:[]},
  {id:'west',   name:'西の学校・遊歩道',     use:'public',     built:true, rect:[-95,11.5,-50,80],  paving:[]},
  {id:'leisure',name:'南東のレジャー',       use:'leisure',    built:true, rect:[40,30,95,80],      paving:[['pat',0,48,24,80,42],['pat',0,30,26,50,40]]},
  // --- 段をつくる街区（TERR のもと）---
  {id:'shop',   name:'商店街の谷',           use:'commercial', built:true, tier:'low',  rect:[-50,11.5,40,80],  paving:[['lot',-50,9,40,32.2],['pat',0,-50,32.8,40,38],['lot',-70,19,-50,45]]},
  {id:'plaza',  name:'中央広場の谷',         use:'civic',      built:true, tier:'low',  rect:[-34,-20,28,0.5],  paving:[['lot',-31,-19,28,0.2]]},
  {id:'luxury', name:'北の高台（高級住宅）', use:'luxury',     built:true, tier:'high', rect:[-42,-100,98,-20],  paving:[]},
  {id:'castle', name:'城の丘（ゴール）',     use:'castle',     built:true, tier:'high', rect:[-98,-100,-40,-10], paving:[['pat',0,-64,-35,-46,-21]]}
];
const OPEN_DISTRICT={id:'open',name:'空き地・芝生',use:'open',built:false};
function districtAt(x,z){let r=OPEN_DISTRICT;for(const d of DISTRICTS){const q=d.rect;if(x>=q[0]&&x<q[2]&&z>=q[1]&&z<q[3])r=d}return r}
/* ===== 段々の土地（計画的な造成）=====
   地面の高さは「低地・中段・高台」の3段だけ。ランダムな起伏やノイズは使わない。
   同じ段の地面は完全に水平。段と段のさかいには石の擁壁（と階段）、コースが通る所だけ長い坂（RAMPS）にする。 */
const TIER={low:1.2,mid:3.0,high:5.0};
const TERR=DISTRICTS.filter(d=>d.tier).map(d=>[d.tier,...d.rect]);          // 段の長方形は街区表(districts.js)から作る       // 城の丘
const RAMPS=[                      // コースが段を越える所：まわりごと長い坂にする
  {x0:30,x1:46,z0:11.5,z1:19,ax:'x'},
  {x0:46,x1:74,z0:-29,z1:-11,ax:'z'}];
/* 階段：高い側の土地を階段のかたちに「切りこむ」。切りこんだ床は低い側の高さ、奥までいくと高い側の高さにつながる。
   (x,z)=さかいの線の上の点、(dx,dz)=低い側→高い側の向き、w=幅。両はし（下と上）には歩道の舗装が続く。 */
const STAIR_LINKS=[
  {x:0,z:11.5,dx:0,dz:-1,w:3.4,why:'商店街の通り ↔ オフィス街の台地'},
  {x:0,z:.5,dx:0,dz:1,w:3.4,why:'中央広場 ↔ オフィス街の台地'},
  {x:-34,z:-8,dx:-1,dz:0,w:3.4,why:'中央広場 ↔ 公園'},
  {x:-50,z:35,dx:-1,dz:0,w:3.4,why:'海べの遊歩道 ↔ 学校'}];
function tierBase(x,z){let t='mid';for(const [k,a,b,c,d] of TERR)if(x>=a&&x<c&&z>=b&&z<d)t=k;return TIER[t]}
let CARVE=null;                         // コースにそった「なだらかな帯」：{cell,map,R}。ribbon.js の carveBuild() が作る
function designH(x,z){
  const h=designH0(x,z);if(!CARVE)return h;
  const C=CARVE,cx=Math.floor(x/C.cell),cz=Math.floor(z/C.cell);let bd=1e9;const near=[];
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const a=C.map.get((cx+i)+'_'+(cz+j));if(a)for(const s of a){const d=(s.x-x)*(s.x-x)+(s.z-z)*(s.z-z);near.push(d,s.y);if(d<bd)bd=d}}
  if(!near.length)return h;
  const lim=bd+3.2;let sw=0,sy=0;                      // 近い点どうしをなめらかに混ぜる（最近点だけだと、コースの内側で高さが階段になる）
  for(let k=0;k<near.length;k+=2){const d=near[k];if(d<=lim){const w=Math.exp(-(d-bd)/1.6);sw+=w;sy+=w*near[k+1]}}
  const by=sy/sw;
  bd=Math.sqrt(bd);if(bd>=C.R)return h;
  const t=bd<=C.in?0:(bd-C.in)/(C.R-C.in),w=1-t*t*(3-2*t);return h+(by-h)*w;
}
function designH0(x,z){
  for(const L of STAIR_LINKS){const u=(x-L.x)*L.dx+(z-L.z)*L.dz;if(u>=0&&u<L.D){const v=(x-L.x)*(-L.dz)+(z-L.z)*L.dx;if(Math.abs(v)<L.w/2)return L.lo}}
  for(const r of RAMPS)if(x>=r.x0&&x<r.x1&&z>=r.z0&&z<r.z1){
    const cx=(r.x0+r.x1)/2,cz=(r.z0+r.z1)/2,X=r.ax==='x';
    const a=X?tierBase(r.x0-.6,cz):tierBase(cx,r.z0-.6),b=X?tierBase(r.x1+.6,cz):tierBase(cx,r.z1+.6);
    let t=X?(x-r.x0)/(r.x1-r.x0):(z-r.z0)/(r.z1-r.z0);t=t*t*(3-2*t);return a+(b-a)*t;
  }
  return tierBase(x,z);
}
function flatOk(x,z,r){                    // 敷地ぜんたいが同じ高さ（段のさかい・坂にかからない）か
  const h=designH(x,z),R=r+.6;
  for(let k=0;k<12;k++){const a=k/12*6.2832;if(Math.abs(designH(x+Math.cos(a)*R,z+Math.sin(a)*R)-h)>.02)return false}
  return true;
}

STAIR_LINKS.forEach(L=>{L.lo=tierBase(L.x-L.dx*.8,L.z-L.dz*.8);L.hi=tierBase(L.x+L.dx*.8,L.z+L.dz*.8);L.n=Math.ceil((L.hi-L.lo)/.3);L.D=L.n*.5});
/* ===== 帯状のコース（リボン）=====
   ・本線：なめらかな曲線（ガイド）に沿って、同じ間隔で150枚のマスを並べる
   ・マス＝進行方向に少し長い、角丸のブロック。となりのマスと辺を共有して、1本の帯になる
   ・分岐：本線の2枚（a→b）のあいだから横へ出て、決まった枚数のマスでぐるっと回って合流する「輪」。
     輪の形（幅・高さ・向き）は、ほかのマスと重ならない・交差しない・8の字にならないものを検索して決める
   ・曲がりの半径はマスの幅の半分より十分に大きく保つ（内側が詰まって重ならない）*/
const LAT={s:3.1,T:.6,bev:.1,edge:.14,W:3.0};               // s=マスの間隔、W=幅、T=厚み
let LATCONN=[];
let LATINFO={s:3.1};
const RIB={chains:{},quad:{},ds:3.1,bad:[]};
const _pv=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

const RIB_BAKE={U:{side:1,lean:0,dyf:2.6,e:.8,rx0:3.6},W:{side:-1,lean:0,dyf:1.8,e:1.1,rx0:2.4},S:{side:1,lean:0,dyf:2.6,e:1.1,rx0:2.4},R:{side:-1,lean:0,dyf:2.6,e:1.1,rx0:2.4},D:{side:1,lean:0,dyf:.5,e:.8,rx0:0},G:{side:-1,lean:0,dyf:.5,e:.8,rx0:0}};
let RIB_TIP=-6;                                                  // 折り返しの先端を東西にずらす（調整用）
function ribHair(){const d=RIB_TIP;return ribHairPts(50+d,-11,10)}
function ribHairPts(cx,cz,R){const o=[];for(let k=0;k<=6;k++){const t=Math.PI-k/6*Math.PI;o.push([cx-R*Math.sin(t),cz-R*Math.cos(t)])}return o}
function ribGuidePoints(){
  if(window.__GUIDE)return window.__GUIDE.map(p=>new V3(p[0],0,p[1]));       // 設計データ（design/island.json）から差しかえるとき                                    // 設計図の通り。急な折り返しは、半径がとれるよう広げてある
  return [[-66,46],[-73,38],[-73,25],[-65,14],[-50,13],[-38,16],[-24,14],[-8,16],[8,14],[24,16],[40,14],[53,17],
    [66,17],[77,9],[75,1],[69,-3.5],[62,-2],...ribHair(),[62,-21.5],[68,-22],[72.5,-25],[73.5,-30],[70,-35.5],[64,-40.5],[58,-46],[44,-48],
    [26,-46],[8,-41],[-10,-43],[-26,-38],[-39,-42],[-51,-40],[-61,-33],[-61,-26],[-56,-20],[-50,-20],[-46,-25],[-46,-30]].map(p=>new V3(p[0],0,p[1]));
}
function ribResample(curve,n){                                // 曲線を等間隔の点列にする（先頭と末尾を含む n 点）
  const out=[];for(let i=0;i<n;i++)out.push(curve.getPointAt(n>1?i/(n-1):0));return out;
}
function ribPolyline(pts){                                    // 折れ線を曲線オブジェクトのように使う
  const acc=[0];for(let i=1;i<pts.length;i++)acc.push(acc[i-1]+pts[i].distanceTo(pts[i-1]));const L=acc[acc.length-1];
  const at=t=>{const d=Math.max(0,Math.min(1,t))*L;let k=1;while(k<acc.length-1&&acc[k]<d)k++;return {k,u:(d-acc[k-1])/Math.max(1e-6,acc[k]-acc[k-1])}};
  return{getLength:()=>L,pts,getPointAt:t=>{const {k,u}=at(t);return pts[k-1].clone().lerp(pts[k],u)},getTangentAt:t=>{const {k}=at(t);return pts[k].clone().sub(pts[k-1]).normalize()}};
}
function ribMinRadius(P){                                      // 点列の最小の曲がり半径
  let m=1e9;for(let i=1;i<P.length-1;i++){const a=P[i-1],b=P[i],d=P[i+1],ab=_pv(a,b),bc=_pv(b,d),ac=_pv(a,d),s=(ab+bc+ac)/2,ar=Math.sqrt(Math.max(0,s*(s-ab)*(s-bc)*(s-ac)));m=Math.min(m,ab*bc*ac/(4*ar+1e-9))}return m;
}
function ribLoop(pa,pb,side,hs,rx,ry,count,ds,dyf=1.7,lean=0){                // a→b を結ぶ輪の中心線（ローカル座標→世界座標）
  const ex=pb.clone().sub(pa),c=ex.length(),u=ex.clone().normalize(),v=new V3(-u.z,0,u.x).multiplyScalar(side);
  const mid=pa.clone().add(pb).multiplyScalar(.5);
  const W=(x,y)=>mid.clone().addScaledVector(u,x+lean*y).addScaledVector(v,y);
  const dx=Math.max(0,rx-c/2),dy=dx*dyf+(dx>0?1.2:0),hc=hs+dy,ctl=[W(-c/2,0),W(-c/2,hs*.5)];
  if(dx>0){for(let k=0;k<=4;k++){const t=k/4,sm=t*t*(3-2*t);ctl.push(W(-c/2-dx*sm,hs+dy*t))}}else ctl.push(W(-c/2,hs));
  for(let k=1;k<=11;k++){const th=Math.PI-k/12*Math.PI;ctl.push(W(rx*Math.cos(th),hc+ry*Math.sin(th)))}
  if(dx>0){for(let k=4;k>=0;k--){const t=k/4,sm=t*t*(3-2*t);ctl.push(W(c/2+dx*sm,hs+dy*t))}}else ctl.push(W(c/2,hs));
  ctl.push(W(c/2,hs*.5),W(c/2,0));
  const cur=new THREE.CatmullRomCurve3(ctl,false,'centripetal');cur.arcLengthDivisions=400;return cur;
}

/* コースにそった地面：コースの高さを、前後に平均してなだらかにし、まわりの地面をそこへなじませる。
   → 段（低地・中段・高台）のさかいをコースがまたぐ所は、擁壁ではなく坂になる */
function carveBuild(){
  CARVE=null;const SM=7,ST=1.0,ys={},smooth=(ids,fix)=>{
    const pts=ids.map(id=>POS[id]),seg=[0];for(let i=1;i<pts.length;i++)seg.push(seg[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].z-pts[i-1].z));
    const L=seg[seg.length-1],n=Math.max(2,Math.ceil(L/ST)),S=[];let k=0;
    for(let i=0;i<=n;i++){const s=L*i/n;while(k<seg.length-2&&seg[k+1]<s)k++;const t=(s-seg[k])/((seg[k+1]-seg[k])||1),a=pts[k],b=pts[k+1];const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;S.push({x,z,y:designH0(x,z),s})}
    const sm=S.map((q,i)=>{let sum=0,c=0;for(const o of S)if(Math.abs(o.s-q.s)<=SM){sum+=o.y;c++}return{x:q.x,z:q.z,y:sum/c}});
    if(fix){const da=fix.a-sm[0].y,db=fix.b-sm[sm.length-1].y;sm.forEach((q,i)=>{const t=i/(sm.length-1);q.y+=da*(1-t)+db*t})}
    return{sm,seg,pts,S};};
  const all=[],mainIds=RIB.chains.main,m=smooth(mainIds);m.sm.forEach(q=>all.push(q));
  const yAt=(res,id)=>{let bi=0,bd=1e9;res.sm.forEach((q,i)=>{const d=Math.hypot(q.x-POS[id].x,q.z-POS[id].z);if(d<bd){bd=d;bi=i}});return res.sm[bi].y};
  for(const pre in RIB.chains){if(pre==='main')continue;const ch=RIB.chains[pre];const r=smooth(ch,{a:yAt(m,ch[0]),b:yAt(m,ch[ch.length-1])});r.sm.forEach(q=>all.push(q))}
  const cell=4,map=new Map();all.forEach(q=>{const k=Math.floor(q.x/cell)+'_'+Math.floor(q.z/cell);(map.get(k)||map.set(k,[]).get(k)).push(q)});
  CARVE={cell,map,in:LAT.W/2+1.4,R:LAT.W/2+1.4+6};
}
function ribBuild(){
  if(!IFLD)islandField();
  const ds=LAT.s=RIB.ds,N=150,guide=new THREE.CatmullRomCurve3(ribGuidePoints(),false,'catmullrom',.5);guide.arcLengthDivisions=3000;
  const L=guide.getLength(),spacing=L/(N-1);RIB.ds=LAT.s=spacing;
  const main=ribResample(guide,N),dense=[];for(let i=0;i<=Math.round(L/.5);i++)dense.push({p:guide.getPointAt(i/Math.round(L/.5)),t:i*.5});
  RIB.bad=[];
  const mr=ribMinRadius(ribResample(guide,Math.round(L/.4)));if(mr<2.7)RIB.bad.push('本線の最小半径 '+mr.toFixed(1));
  for(let i=0;i<N;i++){const id=String(i+1),p=main[i].clone();POS[id]=p;const nx=main[Math.min(N-1,i+1)],pv=main[Math.max(0,i-1)];HEAD[id]=nx.clone().sub(pv).setY(0).normalize()}
  RIB.chains.main=[...Array(N)].map((_,i)=>String(i+1));
  try{buildRiverPath()}catch(e){}                              // 川の通り道（橋のマス98から北へ）。分岐の輪がよけるため、先に決める
  // 分岐：[記号,枚数,a,b]
  const defs=[['U',12,20,21,1],['W',8,20,21,-1],['S',10,80,81,1],['R',10,80,81,-1],['D',8,86,90,1],['C',8,86,90,-1],['G',8,120,124,-1]];
  const tiles=[];for(let i=0;i<N;i++)tiles.push({id:String(i+1),p:main[i]});
  const sideDense=[];
  const taken=[];                                             // 確定した輪の点（密）
  const BRC={};
  for(const [pre,cnt,a,b,pref] of defs){
    const pa=main[a-1],pb=main[b-1],target=(cnt+1)*spacing;let best=null;const why={len:0,rad:0,main:0,taken:0,self:0,land:0};RIB.why=RIB.why||{};RIB.why[pre]=why;
    const bk=RIB_BAKE[pre];   // 探索ずみの形（見つかっていれば、それだけを検証して使う。形を変えたときは RIB_BAKE を空にして再探索）
    for(const side of bk?[bk.side]:[pref,-pref])for(const lean of bk?[bk.lean]:[0,-.4,.4])for(const dyf of bk?[bk.dyf]:[.5,.8,1.2,1.8,2.6])for(const e of bk?[bk.e]:[.6,.8,1.1,1.6])for(const rx0 of bk?[bk.rx0]:[0,1.3,2.4,3.6,5.5,7]){
      const c=_pv(pa,pb),rx=c/2+rx0,ry=Math.max(1.2,rx*e);
      // 長さが target になる 軸の長さ hs を二分探索（かたちは「軸＋丸い頭」）
      let lo=.3,hi=30,cur=null;
      for(let it=0;it<26;it++){const hs=(lo+hi)/2;cur=ribLoop(pa,pb,side,hs,rx,ry,cnt,spacing,dyf,lean);if(cur.getLength()<target)lo=hs;else hi=hs}
      const hs=(lo+hi)/2;cur=ribLoop(pa,pb,side,hs,rx,ry,cnt,spacing,dyf,lean);if(Math.abs(cur.getLength()-target)>.4){why.len++;continue}
      // 等間隔の点（輪の上）
      const Ln=cur.getLength(),pts=[];for(let k=1;k<=cnt;k++)pts.push(cur.getPointAt(k*spacing/Ln));
      const dn=[];for(let i=0;i<=Math.round(Ln/.4);i++)dn.push({p:cur.getPointAt(i/Math.round(Ln/.4)),s:i*.4});
      if(ribMinRadius(dn.map(q=>q.p))<2.6){why.rad++;continue}
      let ok=true;
      // 本線との距離（出入り口の近くは除く）
      for(const q of dn){for(const m of dense){const near=(m.t>(a-1)*spacing-4.5&&m.t<(b-1)*spacing+4.5)&&(q.s<7||q.s>Ln-7);if(near)continue;if(_pv(q.p,m.p)<LAT.W+.02){ok=false;break}}if(!ok)break}
      if(!ok){why.main++;continue}
      // すでに決まった輪、自分自身（離れた部分）との距離
      for(const q of dn){for(const o of taken){if(o.a===a&&(q.s<7||q.s>Ln-7)&&(o.s<7||o.s>o.L-7))continue;if(_pv(q.p,o.p)<LAT.W+.02){ok=false;break}}if(!ok)break;
        for(const r of dn){if(Math.abs(r.s-q.s)>spacing*2.2&&_pv(q.p,r.p)<LAT.W+.02){ok=false;break}}if(!ok)break}
      if(!ok){why.self++;continue}
      // 陸・川
      for(const q of pts){if(islM(q.x,q.z)<3.5||(riverDist(q.x,q.z)<RIVER.w/2+2.2)||(RIVER.src&&Math.hypot(q.x-RIVER.src.x,q.z-RIVER.src.z)<5.4+2.6)){ok=false;break}}
      if(!ok){why.land++;continue}
      const score=hs+ry+rx0*.3+(side===pref?0:3)+Math.abs(lean)*2;
      if(!best||score<best.score)best={score,cur,pts,dn,side,prm:{side,lean,dyf,e,rx0}};
    }
    if(!best){RIB.bad.push('分岐 '+pre+' を置けません');continue}
    best.dn.forEach(q=>taken.push({p:q.p,s:q.s,L:best.cur.getLength(),a}));
    const ids=[];best.pts.forEach((p,k)=>{const id=pre+(k+1);ids.push(id);POS[id]=p;});
    best.pts.forEach((p,k)=>{const nx=best.pts[k+1]||pb,pv=best.pts[k-1]||pa;HEAD[ids[k]]=nx.clone().sub(pv).setY(0).normalize()});
    RIB.chains[pre]=[String(a),...ids,String(b)];BRC[pre]={ids,a,b,cur:best.cur};RIB.prm=RIB.prm||{};RIB.prm[pre]=best.prm;
  }
  // 本線の点も「取られた点」に含める（あとから置く物の判定用）
  LATINFO={s:spacing,BRC,main:null};
  curveMain=ribPolyline(main);
  for(const pre in BRC){const ch=RIB.chains[pre].map(id=>POS[id]);branchCurves[pre]=ribPolyline(ch)}
  carveBuild();
  ribQuads();
  if(RIB.bad.length)console.error('[LIFE ROAD] コース生成の問題：'+RIB.bad.join(' / '));
  return true;
}
let JN=1.0;
function ribQuads(){                                          // 各マスの四角（となりと辺を共有）
  const hw=LAT.W/2;RIB.quad={};
  const mk=(chain)=>{
    const pts=chain.map(id=>POS[id]);
    const bnd=(i)=>{                                          // i と i+1 のさかい：中点・向き
      const A=pts[i],B=pts[i+1],t=B.clone().sub(A).setY(0).normalize(),m=A.clone().add(B).multiplyScalar(.5);return{m,t}};
    chain.forEach((id,i)=>{
      if(RIB.chains.main.includes(id)===false&&(i===0||i===chain.length-1))return;   // 分岐の両端は本線のマス
      if(RIB.quad[id]&&chain!==RIB.chains.main)return;
      const c=pts[i];
      let b0,b1;
      if(i>0)b0=bnd(i-1);else{const f=bnd(0);b0={m:c.clone().addScaledVector(f.t,-(_pv(c,pts[1])/2)),t:f.t}}
      if(i<pts.length-1)b1=bnd(i);else{const f=bnd(pts.length-2);b1={m:c.clone().addScaledVector(f.t,_pv(c,pts[pts.length-2])/2),t:f.t}}
      if(chain!==RIB.chains.main){                       // 分岐の出入口のマス：本線のマスと角がぶつからないよう、根元をすこし縮める
        if(i===1)b0={m:b0.m.clone().addScaledVector(b0.t,JN),t:b0.t};
        if(i===chain.length-2)b1={m:b1.m.clone().addScaledVector(b1.t,-JN),t:b1.t}}
      const r0=new V3(-b0.t.z,0,b0.t.x),r1=new V3(-b1.t.z,0,b1.t.x);
      RIB.quad[id]=[b0.m.clone().addScaledVector(r0,-hw),b0.m.clone().addScaledVector(r0,hw),b1.m.clone().addScaledVector(r1,hw),b1.m.clone().addScaledVector(r1,-hw)];   // BL,BR,FR,FL
    })};
  mk(RIB.chains.main);for(const pre in RIB.chains)if(pre!=='main')mk(RIB.chains[pre]);
}

/* ---- 見た目：角丸の四角いブロック。側面アイボリー、上面は鮮やかなパステル＋白い枠、角は面取り ---- */
function ribOutline(q,r,seg){                                  // 四角形の角を丸めた輪郭（反時計まわり）
  const out=[],n=q.length;
  for(let i=0;i<n;i++){const p=q[i],a=q[(i+n-1)%n],b=q[(i+1)%n];
    const da=a.clone().sub(p).setY(0),db=b.clone().sub(p).setY(0),la=da.length(),lb=db.length();da.normalize();db.normalize();
    const rr=Math.min(r,la*.4,lb*.4),pa=p.clone().addScaledVector(da,rr),pb=p.clone().addScaledVector(db,rr);
    for(let k=0;k<=seg;k++){const t=k/seg,u=1-t;out.push(new V3(u*u*pa.x+2*u*t*p.x+t*t*pb.x,0,u*u*pa.z+2*u*t*p.z+t*t*pb.z))}}
  return out;
}
function ribBlock(g,p0,id,plateTex,opts={}){
  const q=RIB.quad[id],T=LAT.T,c=LAT.edge,bv=LAT.bev;
  const cen=q.reduce((a,p)=>a.add(p),new V3()).multiplyScalar(.25);
  // 向きをそろえる（上から見て反時計まわり）
  let area=0;for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4];area+=a.x*b.z-b.x*a.z}
  const Q=area>0?q:q.slice().reverse();
  const out=ribOutline(Q,.45,4);
  // 各マスの上面は「ひとつの傾いた平面」にする（場所ごとに地面の高さをひろうと、角がでこぼこして上面が割れて見える）
  const hd=HEAD[id]||new V3(1,0,0),yc=designH(p0.x,p0.z),sl=(designH(p0.x+hd.x*1.5,p0.z+hd.z*1.5)-designH(p0.x-hd.x*1.5,p0.z-hd.z*1.5))/3;
  const top=(x,z)=>yc+sl*((x-p0.x)*hd.x+(z-p0.z)*hd.z)+T,bot=(x,z)=>Math.min(designH(x,z)-.35,Hfull(x,z)-.1)-(opts.bridge?1.1:0);
  const pos=[],col=[],nor=[];const IVO=new THREE.Color(0xfff1d4),CHA=new THREE.Color(0xfffaf0),UND=new THREE.Color(0xffffff);
  const P=(x,z,y)=>[x-p0.x,y-p0.y,z-p0.z];
  const tri=(A,B,C,color,nn)=>{for(const p of [A,B,C]){pos.push(...p);col.push(color.r,color.g,color.b);nor.push(...nn)}};
  const n=out.length,nrm2=(a,b)=>{const t=b.clone().sub(a).setY(0).normalize();return new V3(t.z,0,-t.x)};
  // 外向きの法線（xz）：輪郭の向きに合わせて、重心から外へ向くほうを採る
  const outN=(a,b)=>{let v=nrm2(a,b);const m=a.clone().add(b).multiplyScalar(.5).sub(cen);return v.dot(m)<0?v.negate():v};
  const inn=out.map((p,i)=>{const a=out[(i+n-1)%n],b=out[(i+1)%n],v=outN(a,b).add(outN(p,b)).normalize();return p.clone().addScaledVector(v,-c)});
  for(let i=0;i<n;i++){const j=(i+1)%n,a=out[i],b=out[j],ai=inn[i],bi=inn[j],nv=outN(a,b);
    const A=P(a.x,a.z,bot(a.x,a.z)),B=P(b.x,b.z,bot(b.x,b.z)),C=P(b.x,b.z,top(b.x,b.z)-bv),D=P(a.x,a.z,top(a.x,a.z)-bv);
    tri(A,B,C,IVO,[nv.x,0,nv.z]);tri(A,C,D,IVO,[nv.x,0,nv.z]);
    const E=P(ai.x,ai.z,top(ai.x,ai.z)),F=P(bi.x,bi.z,top(bi.x,bi.z)),cn=[nv.x*.7,.7,nv.z*.7];
    tri(D,C,F,CHA,cn);tri(D,F,E,CHA,cn);
  }
  const ctr=P(cen.x,cen.z,top(cen.x,cen.z));
  for(let i=0;i<n;i++){const j=(i+1)%n;tri(ctr,P(inn[i].x,inn[i].z,top(inn[i].x,inn[i].z)),P(inn[j].x,inn[j].z,top(inn[j].x,inn[j].z)),UND,[0,1,0])}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));
  const body=new THREE.Mesh(geo,LATMAT());body.userData.noLift=1;body.castShadow=true;body.receiveShadow=true;g.add(body);
  let plate=null;
  if(plateTex){                                                // 番号・アイコン：上面のプレート。四隅をそのまま結び、向きは進行方向が「上」
    const inset=(p,k)=>{const o=Q[k],dir=cen.clone().sub(p).setY(0).normalize();return p.clone().addScaledVector(dir,c*1.25)};
    const order=q;                                             // BL,BR,FR,FL（テクスチャの下左・下右・上右・上左）
    const pp=[],uv=[[0,0],[1,0],[1,1],[0,1]];
    order.forEach((p,k)=>{const r=inset(p,k);pp.push(...P(r.x,r.z,top(r.x,r.z)+.012))});
    const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));pg.setAttribute('uv',new THREE.Float32BufferAttribute(uv.flat(),2));pg.setIndex([0,1,2,0,2,3]);pg.computeVertexNormals();
    const nrm=pg.getAttribute('normal');if(nrm.getY(0)<0){pg.setIndex([0,2,1,0,3,2]);pg.computeVertexNormals()}
    plate=new THREE.Mesh(pg,new THREE.MeshLambertMaterial({map:plateTex}));plate.userData.noLift=1;plate.receiveShadow=true;g.add(plate);
  }
  return {body,plate};
}
let _latMat=null;const LATMAT=()=>_latMat||(_latMat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
function buildTiles(){
  SQDATA.forEach(sq=>{
    const p=POS[sq.id],g=new THREE.Group();g.position.copy(p);
    if(sq.c==='gold'){
      const s=LAT.s;
      mesh(G_('pole',()=>new THREE.CylinderGeometry(.05,.05,2.2,8)),mat(0xffffff),s*.33,1.4,-s*.33,g);
      const fl=mesh(G_('flag',()=>new THREE.PlaneGeometry(.9,.55)),new THREE.MeshPhongMaterial({color:0xf5b800,side:THREE.DoubleSide,shininess:60}),s*.33+.45,2.1,-s*.33,g);fl.userData.flag=1;
    }
    worldG.add(g);g.userData.lifted=1;TILE[sq.id]={g,base:null,top:null,sq};
  });
}
/* 縁石：コースぜんたいを、白〜クリーム色の太い帯でぐるっと囲む（マスの下に敷く。マスのまわりと、輪の内側・外側にはみ出して見える） */
function buildCurb(){
  const mat=new THREE.MeshLambertMaterial({color:0xfff3dc}),hw=LAT.W/2+.55;
  for(const pre in RIB.chains){
    const ch=RIB.chains[pre].map(id=>POS[id]);const pts=[];
    for(let i=0;i<ch.length-1;i++){const a=ch[i],b=ch[i+1],n=Math.max(1,Math.round(_pv(a,b)/.7));for(let k=0;k<n;k++)pts.push(a.clone().lerp(b,k/n))}
    pts.push(ch[ch.length-1].clone());
    const pos=[],idx=[];
    pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],t=b.clone().sub(a).setY(0).normalize(),nx=-t.z,nz=t.x;
      for(const s of [-1,1]){const x=p.x+nx*hw*s,z=p.z+nz*hw*s,y=designH(x,z)+LAT.T-.1,yb=designH(x,z)-.25;pos.push(x,y,z,x,yb,z)}});
    for(let i=0;i<pts.length-1;i++){const a=i*4,b=a+4;
      idx.push(a,b,a+2, a+2,b,b+2);                    // 上面
      idx.push(a,a+1,b, b,a+1,b+1);                    // 左の側面
      idx.push(a+2,b+2,a+3, a+3,b+2,b+3)}              // 右の側面
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0xfff3dc,side:THREE.DoubleSide}));m.userData.noLift=1;m.receiveShadow=true;worldG.add(m);
  }
}
function buildCourseCells(){
  buildCurb();
  SQDATA.forEach(sq=>{
    const id=sq.id,T=TILE[id],p0=POS[id],bridge=RIVER.bridge&&RIVER.bridge.includes(id);
    if(!RIB.quad[id])return;
    const r=ribBlock(T.g,p0,id,tileTexture(sq),{bridge});
    T.base=r.body;T.top=r.plate;
  });
}

/* ---- 監査：重なり／すきま／浮き・埋まり／擁壁・階段との干渉／建物との干渉 を数える（0がのぞましい）---- */
function ribPoly(id){return RIB.quad[id].map(p=>[p.x,p.z])}
function polyHit(A,B,tol=.2){                                  // 凸な四角形どうしの重なり（分離軸）。めり込みが tol 以下のものは「接している」とみなす
  for(const P of [A,B])for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],nx=b[1]-a[1],nz=-(b[0]-a[0]);
    let mA=1e9,MA=-1e9,mB=1e9,MB=-1e9;A.forEach(p=>{const d=p[0]*nx+p[1]*nz;mA=Math.min(mA,d);MA=Math.max(MA,d)});B.forEach(p=>{const d=p[0]*nx+p[1]*nz;mB=Math.min(mB,d);MB=Math.max(MB,d)});
    const l=Math.hypot(nx,nz);if(MA<=mB+tol*l||MB<=mA+tol*l)return false}
  return true;
}
function courseAuditFull(){
  const ids=SQDATA.map(q=>q.id),R={overlap:[],gap:[],bury:[],wall:[],stair:[],bldg:[],deadStair:[],lonelyWall:[],curve:[]},INFO={skirt:[]};
  const sp=RIB.ds,nb=new Set();
  for(const k in RIB.chains){const ch=RIB.chains[k];for(let i=0;i<ch.length-1;i++){nb.add(ch[i]+'|'+ch[i+1]);nb.add(ch[i+1]+'|'+ch[i])}}
  const poly={};ids.forEach(id=>{if(RIB.quad[id])poly[id]=ribPoly(id)});
  for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const a=ids[i],b=ids[j];if(!poly[a]||!poly[b])continue;if(_pv(POS[a],POS[b])>sp*2.6)continue;
    if(nb.has(a+'|'+b))continue;
    // 同じ輪の入口（a/b の本線マス）の隣は許す：分岐の最初・最後のマスと a,b は辺が接する
    const endT=id=>{for(const k in RIB.chains){if(k==='main')continue;const c=RIB.chains[k];if(c[1]===id||c[c.length-2]===id)return true}return false};
    if(polyHit(poly[a],poly[b],(endT(a)||endT(b))?.2:.2))R.overlap.push(a+'×'+b)}
  for(const k in RIB.chains){const ch=RIB.chains[k];for(let i=0;i<ch.length-1;i++){const d=_pv(POS[ch[i]],POS[ch[i+1]]);if(d>sp*1.45||d<sp*.6)R.gap.push(ch[i]+'-'+ch[i+1]+':'+d.toFixed(1))}}
  for(const k in RIB.chains){const P=RIB.chains[k].map(id=>POS[id]);if(P.length>3){const m=ribMinRadius(P);if(m<2.6)R.curve.push(k+':半径'+m.toFixed(1))}}
  ids.forEach(id=>{const p=POS[id];if(!poly[id])return;poly[id].concat([[p.x,p.z]]).forEach(([x,z])=>{const d=Hfull(x,z)-designH(x,z);if(d>.25)R.bury.push(id+':'+d.toFixed(2));else if(d<-.25&&!(RIVER.bridge||[]).includes(id))INFO.skirt.push(id)})});
  const inP=(x,z,id,m)=>{const q=poly[id];if(!q)return false;const cx=q.reduce((a,p)=>a+p[0],0)/4,cz=q.reduce((a,p)=>a+p[1],0)/4;return Math.hypot(x-cx,z-cz)<LAT.W/2+m};
  ids.forEach(id=>{
    WALLSEGS.forEach(q=>{if(inP(q.x,q.z,id,.5))R.wall.push(id)});
    STAIR_LINKS.forEach(L=>{const w=L.w/2+.3,D=L.D+.5,x0=Math.min(L.x,L.x+L.dx*D)-(L.dz?w:0),x1=Math.max(L.x,L.x+L.dx*D)+(L.dz?w:0),z0=Math.min(L.z,L.z+L.dz*D)-(L.dx?w:0),z1=Math.max(L.z,L.z+L.dz*D)+(L.dx?w:0);
      if(POS[id].x+1.5>x0&&POS[id].x-1.5<x1&&POS[id].z+1.5>z0&&POS[id].z-1.5<z1)R.stair.push(id)})});
  STAIR_LINKS.forEach((L,k)=>{const lo={x:L.x-L.dx*1.6,z:L.z-L.dz*1.6},hi={x:L.x+L.dx*(L.D+1.6),z:L.z+L.dz*(L.D+1.6)};
    const a=districtAt(lo.x,lo.z),b=districtAt(hi.x,hi.z);
    if(a===b||!a.built||!b.built)R.deadStair.push('階段'+(k+1)+':街区が同じ/空き地');
    else if(isGrass(lo.x,lo.z,1.0)||isGrass(hi.x,hi.z,1.0))R.deadStair.push('階段'+(k+1)+':上下どちらかが歩道に続かない('+a.id+'→'+b.id+')')});
  WALLSEGS.forEach(q=>{let n=0;for(const o of WALLSEGS)if(o!==q&&Math.hypot(o.x-q.x,o.z-q.z)<TG.s*1.6)n++;if(n<1&&!STAIR_LINKS.some(L=>Math.hypot(L.x-q.x,L.z-q.z)<L.w+4))R.lonelyWall.push(Math.round(q.x)+','+Math.round(q.z))});
  placed.forEach(e=>{if(!e.g||e.deco||['lamp','boat','tree','bench','bed','mail','fence','gate','pond'].includes(e.kind))return;
    e.g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(e.g),B=[[b.min.x,b.min.z],[b.max.x,b.min.z],[b.max.x,b.max.z],[b.min.x,b.max.z]];
    ids.forEach(id=>{if(poly[id]&&polyHit(poly[id],B))R.bldg.push((e.asset||e.kind)+'×'+id)})});
  const total=Object.values(R).reduce((a,v)=>a+v.length,0);R.total=total;window.__courseAudit=R;R.info='地面が低くて足を伸ばしたマス '+INFO.skirt.length+'個';
  const sum=Object.keys(R).filter(k=>k!=='total'&&k!=='info').map(k=>k+' '+R[k].length).join(' ／ ');
  (total?console.error:console.log)('[LIFE ROAD] コース監査：'+sum+' → 合計 '+total+'件');
  return R;
}
if(typeof location!=='undefined'&&/test=1/.test(location.search))setTimeout(()=>{try{courseAuditFull()}catch(e){console.error('audit',e)}},9000);
/* ===== 島：外周のある地形・断面・海・川/滝/橋・コースの土台 =====
   ゲームの進行データ（POS/HEAD/マスのID・接続）はそのまま。ここは見た目の高さ(y)と地形だけを作る。 */
const BRIDGE_N=98,SEA_Y=-5,SLAB_T=.6,TILE_T=.3;
/* ---- 島の形：コースからの距離でつくる（コースに沿ったコンパクトな島） ---- */
let IFLD=null;
const ISL_OUT=[[-90,52],[-62,60],[-30,56],[0,54],[30,55],[58,58],[82,46],[90,15],[89,-6],[92,-26],[93,-54],[56,-77],[22,-80],[-10,-79],[-44,-75],[-76,-65],[-91,-38],[-92,-10],[-92,12],[-92,34]];   // 島の外周（設計図）
function islMargin(x,z){return 0}
let ISL_POLY=null;
function islPoly(){if(ISL_POLY)return ISL_POLY;const P=ISL_OUT,N=P.length,o=[];
  for(let i=0;i<N;i++){const p0=P[(i-1+N)%N],p1=P[i],p2=P[(i+1)%N],p3=P[(i+2)%N];for(let k=0;k<10;k++){const u=k/10,u2=u*u,u3=u2*u,f=(a,b,c,d)=>.5*(2*b+(-a+c)*u+(2*a-5*b+4*c-d)*u2+(-a+3*b-3*c+d)*u3);o.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])])}}
  return ISL_POLY=o}
function islandField(){                                    // 外周ポリゴンまでの符号つき距離（外がプラス、内がマイナス）
  const poly=islPoly(),n=poly.length,s=2.5,x0=-190,z0=-150,nx=Math.ceil(380/s),nz=Math.ceil(250/s),d=new Float32Array(nx*nz);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i*s,z=z0+j*s;let m=1e18,c=false;
    for(let k=0,l=n-1;k<n;l=k++){const a=poly[l],b=poly[k],ex=b[0]-a[0],ez=b[1]-a[1];let t=((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez);t=Math.max(0,Math.min(1,t));const dx=x-a[0]-ex*t,dz=z-a[1]-ez*t,q=dx*dx+dz*dz;if(q<m)m=q;
      if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}
    d[j*nx+i]=c?-Math.sqrt(m):Math.sqrt(m)}
  IFLD={x0,z0,s,nx,nz,d};
}
function islD(x,z){const F=IFLD,fx=(x-F.x0)/F.s,fz=(z-F.z0)/F.s,i=Math.floor(fx),j=Math.floor(fz);if(i<0||j<0||i>=F.nx-1||j>=F.nz-1)return 99;
  const a=fx-i,b=fz-j,H=F.d,n=F.nx;return(H[j*n+i]*(1-a)+H[j*n+i+1]*a)*(1-b)+(H[(j+1)*n+i]*(1-a)+H[(j+1)*n+i+1]*a)*b}
function islM(x,z){return islMargin(x,z)-islD(x,z)}        // 島の内側がプラス（おおよその距離）
function islSnap(x,z){                                      // 外周線の上へ寄せる
  for(let it=0;it<4;it++){const m=islM(x,z),e=.8,gx=(islD(x+e,z)-islD(x-e,z)),gz=(islD(x,z+e)-islD(x,z-e)),l=Math.hypot(gx,gz)||1;x+=gx/l*m;z+=gz/l*m}
  return[x,z]}
const ISL_C={x:0,z:-6};
function islContour(N){                                     // 島の中心から放射状に外周を探す
  const pts=[];for(let i=0;i<N;i++){const th=i/N*Math.PI*2,c=Math.cos(th),s=Math.sin(th);let r=190;while(r>0&&islM(ISL_C.x+c*r,ISL_C.z+s*r)<=0)r-=1;let lo=r,hi=r+1;for(let k=0;k<8;k++){const mid=(lo+hi)/2;if(islM(ISL_C.x+c*mid,ISL_C.z+s*mid)>0)lo=mid;else hi=mid}pts.push([ISL_C.x+c*lo,ISL_C.z+s*lo])}
  for(let pass=0;pass<2;pass++){const q=pts.map((p,i)=>{const a=pts[(i+N-1)%N],b=pts[(i+1)%N];return[(a[0]+p[0]*2+b[0])/4,(a[1]+p[1]*2+b[1])/4]});q.forEach((v,i)=>pts[i]=v)}
  return pts}

// 帯（縦の断面を輪郭にそってつないだもの）を、1つのメッシュにする。cols=[{p:[x,z],n:[nx,nz]}]、bands=[{pts:c=>[[はみだし,高さ]..上から下],col:i=>色,sh:[行ごとの明るさ]}]
function bandMesh(cols,bands,floor){
  const P=[],Cc=[],IX=[],nc=cols.length,Cl=new THREE.Color();let base=0;
  bands.forEach(b=>{const rows=b.pts(cols[0]).length;
    cols.forEach((c,i)=>{const q=b.pts(c,i);Cl.set(b.col(i)).convertSRGBToLinear();q.forEach(([f,y],j)=>{const k=b.sh?b.sh[j]:1;P.push(c.p[0]+c.n[0]*f,Math.max(y,floor),c.p[1]+c.n[1]*f);Cc.push(Cl.r*k,Cl.g*k,Cl.b*k)})});
    for(let i=0;i<nc;i++){const i2=(i+1)%nc;for(let j=0;j<rows-1;j++){const a=base+i*rows+j,bq=base+i2*rows+j;IX.push(a,bq,bq+1,a,bq+1,a+1)}}
    base+=nc*rows});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));g.setIndex(IX);g.computeVertexNormals();g.userData.lin=1;
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));m.userData.noLift=1;m.frustumCulled=false;worldG.add(m);return m;
}
const LIP_PTS=(t,f0=.2)=>{const o=[[f0-1.2,t+.12]];for(let a=90;a>=-90;a-=30){const r=a*Math.PI/180;o.push([f0+.5*Math.cos(r),t-.36+.48*Math.sin(r)])}return o};   // 芝のふち：ぷっくり丸く張り出す
const LIP_SH=[1,1,1,1,.93,.82,.66,.55];                                  // ふちの下ほど暗く（かぶさって見える）
const SEAM=i=>i%2===0;                                                    // 偶数の列がブロックの継ぎ目
function chamferGeo(c){                                     // 角を面取りしたブロック（軽い：1個108ポリゴン）
  const g=new THREE.BoxGeometry(1,1,1,3,3,3),p=g.attributes.position,t=[-.5,-.5+c,.5-c,.5];
  for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)],q=v.map(a=>{const k=Math.round((a+.5)*3);return t[Math.max(0,Math.min(3,k))]}),ex=q.map(a=>Math.abs(a)>.499);
    if(ex.filter(Boolean).length>=2)for(let j=0;j<3;j++)if(ex[j])q[j]=Math.sign(q[j])*(.5-c);p.setXYZ(i,q[0],q[1],q[2])}
  g.computeVertexNormals();return g}
const sm=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const lerpN=(a,b,k)=>a+(b-a)*k;

/* ---- コースの高さ（マス番号ごとに決める。ゆるやかな上り下り） ---- */
/* 地形の高さの設計：南の低地(1) → 中段(3) → 北の高台(6) → 城の丘(9)。北東（遊園地・川）は中段のまま */
function keyH(n){                                          // コースの高さ：その場所の設計高さにそって、ゆるやかに
  const i=Math.max(1,Math.min(150,n)),a=Math.floor(i),b=Math.min(150,a+1),k=i-a,pa=POS[a],pb=POS[b];
  return lerpN(designH(pa.x,pa.z),designH(pb.x,pb.z),k);
}
const BR_ENDS={U:[20,21],W:[20,21],S:[80,81],R:[80,81],D:[86,90],C:[86,90],G:[120,124]},BR_CH={U:0,W:0,S:2,R:2,D:3,C:3,G:4};
let CS=[],CURVES=[];                                      // コース上の点：{x,z,y(土台の上面),ch}
function islandInit(){                                    // 道ができた直後：マスの高さを決める（POSのyだけ）
  for(const k in POS)POS[k].y=designH(POS[k].x,POS[k].z)+SLAB_T;
  CS=[];CURVES=[];
  const addC=(curve,N,hAt,chAt)=>{const arr=[];for(let i=0;i<=N;i++){const t=i/N,p=curve.getPointAt(t),q={x:p.x,z:p.z,y:hAt(t)+SLAB_T,ch:chAt(t)};arr.push(q);CS.push(q)}CURVES.push(arr)};
  addC(curveMain,320,t=>keyH(1+149*t),t=>chapterOf(String(Math.round(1+149*t))));
  for(const pre in BR_ENDS){const [a,b]=BR_ENDS[pre];addC(branchCurves[pre],44,t=>lerpN(keyH(a),keyH(b),t),()=>BR_CH[pre])}
  islandField();
}

/* ---- 地形の高さ ---- */
function hBase(x,z){return designH(x,z)}
let RWY=[],RIV_END=0,FALL_I=0,PLAT=[];                    // 川の水面の高さ、川の終わり、滝の位置、ならした土地
const PONDS=[];                                            // 池：{x,z,r,wy}  くぼませて水をはる
function riverCarve(x,z,h){
  let md=1e9,mi=0;const P=RIVER.pts;
  for(let i=0;i<=RIV_END;i++){const d=(P[i].x-x)**2+(P[i].z-z)**2;if(d<md){md=d;mi=i}}
  const d=Math.sqrt(md),hw=RIVER.w/2+.5;
  if(d<hw+3){const bed=RWY[mi]-.9,k=1-sm(hw,hw+2.6,d);h=lerpN(h,bed,k)}
  const sp=RIVER.src,ds=Math.hypot(x-sp.x,z-sp.z);
  if(ds<10){const k=1-sm(3.6,8.6,ds);h=lerpN(h,RWY[0]-1.5,k)}
  for(const p of PONDS){const dp=Math.hypot(x-p.x,z-p.z);if(dp<p.r+4.6){h=lerpN(h,p.wy+2.0,1-sm(p.r+.3,p.r+4.6,dp));h=lerpN(h,p.wy-1.3,1-sm(p.r-.3,p.r+.15,dp))}}      // まわりを平らな陸にして、池のふちだけ急にくぼませる
  return h;
}
function Hpre(x,z,nr){
  let h=designH(x,z);
  if(!nr)h=riverCarve(x,z,h);
  const s=z-coastZ(x),bt=sm(-3,1,s),yb=-.3*Math.max(s,0)-.55*Math.max(s-3,0);
  h=lerpN(h,yb,bt);
  return Math.max(h,SEA_Y-6);
}
function Hfull(x,z){let h=Hpre(x,z);for(const p of PLAT){const d=Math.hypot(x-p.x,z-p.z);if(d<p.r+3.2)h=lerpN(h,p.y,1-sm(p.r,p.r+3.2,d))}return h}
let TG=null;                                              // 地形の高さの格子（実行中の高さ検索はこれを使う）
function terrainY(x,z){
  if(!TG)return 0;
  const fx=(x-TG.x0)/TG.s,fz=(z-TG.z0)/TG.s;let i=Math.floor(fx),j=Math.floor(fz);
  if(i<0||j<0||i>=TG.nx-1||j>=TG.nz-1)return SEA_Y;
  const a=fx-i,b=fz-j,H=TG.h,n=TG.nx;
  return(H[j*n+i]*(1-a)+H[j*n+i+1]*a)*(1-b)+(H[(j+1)*n+i]*(1-a)+H[(j+1)*n+i+1]*a)*b;
}
function courseNear(x,z,r=2.2){let m=r*r,b=null;for(const q of CS){const d=(q.x-x)**2+(q.z-z)**2;if(d<m){m=d;b=q}}return b}
function groundY(x,z){const q=courseNear(x,z);return q?q.y+TILE_T:Math.max(terrainY(x,z),SEA_Y)}
const worldY=(x,z)=>Math.max(terrainY(x,z),SEA_Y);

/* ---- 見た目のテクスチャ ---- */
function strataTex(){                                     // 島の側面：ボクセル風の土と岩の層
  const t=canvasTex(256,256,(c,w,h)=>{
    const dirt=[['#a5703f','#b57e49','#9a6838'],['#97633a','#a8703f','#8a5a34'],['#8c5c36','#9a6840','#a06c40']],rock=[['#8f8d8a','#a09d98','#7e7c78'],['#7d7b78','#8e8a85','#6f6d6a'],['#6c6a68','#7a7774','#5f5d5b']];
    const rows=[['#6cc94a','#78d556']];rows.push(['#5fae3f','#7a9a44','#6cbd49']);
    for(let r=2;r<10;r++)rows.push(dirt[r%3]);for(let r=10;r<16;r++)rows.push(rock[r%3]);
    const B=16;rows.forEach((pal,r)=>{for(let k=0;k<w/B;k++){c.fillStyle=pal[(k*7+r*3)%pal.length];c.fillRect(k*B,r*B,B,B);c.fillStyle='rgba(0,0,0,.12)';c.fillRect(k*B,r*B+B-2,B,2);c.fillRect(k*B+B-2,r*B,2,B);c.fillStyle='rgba(255,255,255,.07)';c.fillRect(k*B,r*B,B,2)}});
  });
  t.wrapS=THREE.RepeatWrapping;t.wrapT=THREE.ClampToEdgeWrapping;return t;
}
let SEA_TEX=null,WATER_TEX=null,FALL_TEX=null,SEA_M=null,SHORE_M=null,RIV_M=null,FALL_M=null;
function rippleTex(base,line){return canvasTex(256,256,(c,w,h)=>{c.fillStyle=base;c.fillRect(0,0,w,h);c.strokeStyle=line;c.lineWidth=2.4;c.lineCap='round';
  for(let i=0;i<46;i++){const x=Math.random()*w,y=Math.random()*h,l=10+Math.random()*18;[0,-w,w].forEach(o=>{c.globalAlpha=.55;c.beginPath();c.moveTo(x+o,y);c.quadraticCurveTo(x+o+l/2,y-3,x+o+l,y);c.stroke()})}})}

/* ---- 島をつくる（ものを置いたあとで呼ぶ） ---- */
function buildIsland(){
  const R=(a,b)=>a+Math.random()*(b-a);
  // 川の水面の高さ：池 → 滝 → 橋 → 海ぎわ
  const P=RIVER.pts;RIV_END=P.length-1;while(RIV_END>0&&islM(P[RIV_END].x,P[RIV_END].z)<1.2)RIV_END--;
  let iB=0,bm=1e9;P.forEach((q,i)=>{const d=q.distanceTo(POS[BRIDGE_N]);if(d<bm){bm=d;iB=i}});
  let acc=0;FALL_I=1;for(let i=1;i<=RIV_END;i++){acc+=P[i].distanceTo(P[i-1]);if(acc>16){FALL_I=i;break}}
  const wyB=POS[BRIDGE_N].y-SLAB_T-3.4,hn=P.map(q=>Hpre(q.x,q.z,1)-.45);
  RWY=[];hn.forEach((h,i)=>RWY.push(i?Math.min(RWY[i-1],h):h));
  for(let i=FALL_I+2;i<RWY.length;i++)RWY[i]=Math.min(RWY[i],RWY[FALL_I]-2.2);          // 滝：ここで一段おちる
  for(let i=iB;i<RWY.length;i++)RWY[i]=Math.min(RWY[i],wyB);
  for(let i=1;i<RWY.length;i++)RWY[i]=Math.min(RWY[i],RWY[i-1]);
  for(let i=0;i<RWY.length;i++)RWY[i]=Math.max(RWY[i],-1.2);
  RWY[FALL_I+1]=lerpN(RWY[FALL_I],RWY[FALL_I+2],.5);
  // ならす土地：建物のまわり
  PLAT=[];if(0)placed.forEach(e=>{if(e.res||e.zone!=='land'||!e.g||e.r<1.4||['mountain','farMountain','hill','pond'].includes(e.kind))return;PLAT.push({x:e.x,z:e.z,r:Math.min(e.r,7)*.85,y:Hpre(e.x,e.z)})});
  // ---- 地形メッシュ（上面だけ。側面は下のブロックでつくる） ----
  const S=1.25;let bx0=1e9,bx1=-1e9,bz0=1e9,bz1=-1e9;
  for(let z=IFLD.z0;z<IFLD.z0+IFLD.nz*IFLD.s;z+=5)for(let x=IFLD.x0;x<IFLD.x0+IFLD.nx*IFLD.s;x+=5)if(islM(x,z)>-4){bx0=Math.min(bx0,x);bx1=Math.max(bx1,x);bz0=Math.min(bz0,z);bz1=Math.max(bz1,z)}
  const x0=Math.floor((bx0-8)/S)*S,z0=Math.floor((bz0-8)/S)*S,nx=Math.ceil((bx1-x0+8)/S)+1,nz=Math.ceil((bz1-z0+8)/S)+1,N=nx*nz;
  const pos=new Float32Array(N*3),col=new Float32Array(N*3),type=new Uint8Array(N),hg=new Float32Array(N);
  const YG=new THREE.Color(0xa9de3c),DG=new THREE.Color(0x3fb83c),grass=new THREE.Color(GROUND_BASE),tmp=new THREE.Color(),sand=new THREE.Color(SAND_COL),rockC=new THREE.Color(0xb7ad98);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
    const k=j*nx+i,x=x0+i*S,z=z0+j*S,m=islM(x,z);let px=x,pz=z,py,tp=0;
    if(m<=0){tp=2;[px,pz]=islSnap(x,z)}else if(m<=1.2){tp=1;[px,pz]=islSnap(x,z)}
    py=Hfull(px,pz);hg[k]=py;type[k]=tp;pos[k*3]=px;pos[k*3+1]=py;pos[k*3+2]=pz;
    let ch=0,md=1e9;for(const q of CS){const d=(q.x-px)**2+(q.z-pz)**2;if(d<md){md=d;ch=q.ch}}
    tmp.copy(grass).lerp(new THREE.Color(GROUND[ch]),.05);      // 草の色は一様（むらや起伏のノイズなし）

    const sc=pz-coastZ(px);if(sc>-1)tmp.lerp(sand,sm(-1,1.5,sc));
    if(py<SEA_Y+.8)tmp.lerp(sand,.9);
    col[k*3]=tmp.r;col[k*3+1]=tmp.g;col[k*3+2]=tmp.b;
  }
  const idx=[];for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+1,c=a+nx,d=c+1;if(type[a]===2&&type[b]===2&&type[c]===2&&type[d]===2)continue;idx.push(a,c,b,b,c,d)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setIndex(idx);geo.computeVertexNormals();
  {const nr=geo.attributes.normal,rock=new THREE.Color(0xa59f8e);for(let k=0;k<N;k++){const ny=nr.getY(k);if(ny<.8){const t=Math.min(1,(.8-ny)*3);tmp.setRGB(col[k*3],col[k*3+1],col[k*3+2]).lerp(rock,t);col[k*3]=tmp.r;col[k*3+1]=tmp.g;col[k*3+2]=tmp.b}}}
  const lmat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  if(LU){const uv=new Float32Array(N*2);for(let k=0;k<N;k++){uv[k*2]=(pos[k*3]-LU.x0)*LU.S/LU.W;uv[k*2+1]=1-(pos[k*3+2]-LU.z0)*LU.S/LU.H}geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));lmat.map=LU.tex;
    lmat.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','').replace('#include <color_fragment>','vec4 lu=texture2D(map,vUv);lu=mapTexelToLinear(lu);diffuseColor.rgb*=vColor*(1.0-lu.a)+lu.rgb;{float cd=distance(vUv,vec2('+((0-LU.x0)*LU.S/LU.W).toFixed(4)+','+(1-(-8-LU.z0)*LU.S/LU.H).toFixed(4)+'));float k=1.0-smoothstep(0.0,'+(34*LU.S/LU.W).toFixed(4)+',cd);float gr=dot(diffuseColor.rgb,vec3(0.3,0.59,0.11));diffuseColor.rgb=mix(vec3(gr),diffuseColor.rgb,1.0+0.45*k)*(1.0+0.05*k);}diffuseColor.rgb*=0.955+0.09*(0.5+0.25*sin(vUv.x*38.0+sin(vUv.y*23.0)*1.7)+0.25*sin(vUv.y*31.0-vUv.x*17.0));')}}      // 土地利用の絵：色のある所は舗装、透明な所は芝生（頂点の色）
  const land=mesh(geo,lmat,0,0,0,worldG);land.userData.noLift=1;land.userData.terrain=1;
  TG={x0,z0,s:S,nx,nz,h:hg};buildWalls();
  // ---- 島の側面：面取りブロックを積んだ、土台（芝は上面と薄い縁だけ） ----
  const cont=islContour(360),cols=[];{let acc=0,last=cont[0];cols.push({p:cont[0]});for(let i=1;i<=cont.length;i++){const q=cont[i%cont.length];acc+=Math.hypot(q[0]-last[0],q[1]-last[1]);last=q;if(acc>=1.1){cols.push({p:q});acc=0}}}
  cols.forEach((c,i)=>{const a=cols[(i+cols.length-1)%cols.length].p,b=cols[(i+1)%cols.length].p;let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;let nx_=tz,nz_=-tx;if(nx_*(c.p[0]-ISL_C.x)+nz_*(c.p[1]-ISL_C.z)<0){nx_=-nx_;nz_=-nz_}c.t=[tx,tz];c.n=[nx_,nz_];c.rim=Hfull(c.p[0],c.p[1])});
  {const LH=1.45,pal=[[0xf0d9ab,0xf4dfb4,0xecd09a],[0xe3c08a,0xe8c894,0xdcb67c],[0xcf9f68,0xd8a974,0xc79560],[0xb98551,0xc4905a,0xae7b49],[0xa5784a,0xb0834f,0x9a6e42]],rockP=[0xc2b8a8,0xb3a999,0xa89e90];
    // 側面は、輪郭にそって一枚につながった壁。芝のふちはぷっくり張り出し、土はオレンジ茶の1色＋ブロックの縦の継ぎ目
    const FLOOR=SEA_Y-1.7,bands=[{pts:c=>LIP_PTS(c.rim),col:()=>0x6fdc34,sh:LIP_SH}];
    let K=0;cols.forEach(c=>{if(c.rim<SEA_Y+.3)return;K=Math.max(K,Math.ceil((c.rim-.75-FLOOR)/LH))});
    const dirt=[0xd9965a,0xcd8a4f,0xc07e46,0xb4733f,0xa86a3a];
    for(let k=0;k<K;k++){
      bands.push({pts:(c,i)=>{const t=c.rim-.75-k*LH,f=.12-k*.3-(SEAM(i)?.16:0);return[[f-.2,t],[f-.04,t-.12],[f+.04,t-LH/2],[f-.04,t-LH+.12],[f-.2,t-LH]]},
        col:i=>dirt[Math.min(4,k)],sh:k===0?[.62,.9,1,1,.96]:[.9,1,1,1,.96]})}
    bandMesh(cols,bands,FLOOR);
  }
  // ---- 海（島のまわり）：明るい水色。ゆっくり波うつ ----
  SEA_TEX=rippleTex('#38bdf6','rgba(255,255,255,.6)');SEA_TEX.wrapS=SEA_TEX.wrapT=THREE.RepeatWrapping;SEA_TEX.repeat.set(70,70);
  SEA_M=new THREE.MeshPhongMaterial({map:SEA_TEX,color:0xffffff,shininess:70,specular:0xcfeeff,transparent:true,opacity:.95});
  const sea=mesh(new THREE.PlaneGeometry(6000,6000),SEA_M,0,SEA_Y,0,worldG);sea.rotation.x=-Math.PI/2;sea.userData.flat=1;sea.userData.noLift=1;sea.userData.sea=1;
  {const p=[],ix=[],n=cols.length;cols.forEach((c,i)=>{p.push(c.p[0]+c.n[0]*.2,0,c.p[1]+c.n[1]*.2,c.p[0]+c.n[0]*5.5,0,c.p[1]+c.n[1]*5.5);if(i<n){const a=i*2,b=((i+1)%n)*2;ix.push(a,a+1,b,a+1,b+1,b)}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
    SHORE_M=new THREE.MeshBasicMaterial({color:0xc8f4ff,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide});
    const sh=mesh(g,SHORE_M,0,SEA_Y+.05,0,worldG);sh.userData.flat=1;sh.userData.noLift=1;sh.renderOrder=1}
  // ---- 川・池・滝・橋 ----
  WATER_TEX=rippleTex('#2fb4f2','rgba(255,255,255,.7)');WATER_TEX.wrapS=WATER_TEX.wrapT=THREE.RepeatWrapping;
  RIV_M=new THREE.MeshPhongMaterial({map:WATER_TEX,shininess:80,specular:0xffffff,side:THREE.DoubleSide});
  {const pp=[],uu=[],ix=[];let L=0;for(let i=0;i<=RIV_END;i++){const q=P[i],q2=P[Math.min(RIV_END,i+1)],q1=P[Math.max(0,i-1)],tx=q2.x-q1.x,tz=q2.z-q1.z,l=Math.hypot(tx,tz)||1,nx_=-tz/l*RIVER.w/2,nz_=tx/l*RIVER.w/2;
      if(i)L+=q.distanceTo(P[i-1]);const y=RWY[i]+.02;pp.push(q.x+nx_,y,q.z+nz_,q.x-nx_,y,q.z-nz_);uu.push(0,L/6,1,L/6);if(i<RIV_END){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uu,2));g.setIndex(ix);g.computeVertexNormals();
    const rv=mesh(g,RIV_M,0,0,0,worldG);rv.userData.flat=1;rv.userData.noLift=1;
    const sp=RIVER.src,pw=mesh(new THREE.CircleGeometry(4.5,28),RIV_M,sp.x,RWY[0]+.03,sp.z,worldG);pw.rotation.x=-Math.PI/2;pw.userData.flat=1;pw.userData.noLift=1;
    PONDS.forEach(q=>{{const top=q.wy+2.0,N=30,pc=[];for(let i=0;i<N;i++){const an=i/N*6.2832,R=q.r+.5+.35*Math.sin(an*3+q.x);pc.push({p:[q.x+Math.cos(an)*R,q.z+Math.sin(an)*R],n:[-Math.cos(an),-Math.sin(an)],rim:top})}
      const wb=[{pts:c=>LIP_PTS(c.rim,-.05),col:()=>0x6fdc34,sh:LIP_SH},
        {pts:(c,i)=>{const t=c.rim-.75,f=-.05-(SEAM(i)?.14:0);return[[f-.15,t],[f,t-.12],[f+.05,t-.4],[f,t-.65],[f-.1,t-.75]]},col:()=>0xc98a4f,sh:[.6,.9,1,1,.9]},
        {pts:c=>{const t=c.rim-1.5,b=q.wy-.25;return[[-.12,t],[.14,t-.12],[.26,(t+b)/2],[.14,b+.12],[0,b]]},col:()=>0xf4efe0,sh:[1,1,1,1,.9]}];
      bandMesh(pc,wb,-9)}
      const w=mesh(new THREE.CircleGeometry(q.r+.4,32),RIV_M,q.x,q.wy+.03,q.z,worldG);w.rotation.x=-Math.PI/2;w.userData.flat=1;w.userData.noLift=1;
      for(let i=0;i<6;i++){const a=i/6*6.28+q.x,rk=propRock(q.x+Math.cos(a)*(q.r+1.3),q.z+Math.sin(a)*(q.r+1.3),.5+Math.random()*.4);rk.rotation.y=a;rk.userData.noLift=1;rk.position.y=Hfull(rk.position.x,rk.position.z)}});
    for(let i=0;i<9;i++){const a=i/9*6.28+.4,rk=propRock(sp.x+Math.cos(a)*5,sp.z+Math.sin(a)*5,.8+Math.random()*.5);rk.rotation.y=a;rk.userData.noLift=1;rk.position.y=Hfull(rk.position.x,rk.position.z)}
    // 滝
    const f=P[FALL_I],f2=P[Math.min(RIV_END,FALL_I+2)],dx=f2.x-f.x,dz=f2.z-f.z,dl=Math.hypot(dx,dz)||1,yTop=RWY[FALL_I],yBot=RWY[Math.min(RIV_END,FALL_I+2)];
    FALL_TEX=canvasTex(64,128,(c,w,h)=>{c.fillStyle='#bfeaff';c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<14;i++)c.fillRect(Math.random()*w,0,2+Math.random()*3,h*(.5+Math.random()*.5))});
    FALL_TEX.wrapS=FALL_TEX.wrapT=THREE.RepeatWrapping;
    FALL_M=new THREE.MeshBasicMaterial({map:FALL_TEX,transparent:true,opacity:.88,side:THREE.DoubleSide});
    const fg=new THREE.PlaneGeometry(RIVER.w*.92,yTop-yBot+.5),fm=mesh(fg,FALL_M,(f.x+f2.x)/2,(yTop+yBot)/2+.1,(f.z+f2.z)/2,worldG);fm.rotation.y=Math.atan2(dx,dz)+Math.PI/2*0;fm.userData.noLift=1;fm.userData.flat=1;fm.lookAt(fm.position.x+dx,fm.position.y,fm.position.z+dz);
    for(let i=0;i<4;i++){const rk=propRock(f.x+dz/dl*(RIVER.w/2+.9)*(i%2?1:-1)+dx/dl*i*.8,f.z-dx/dl*(RIVER.w/2+.9)*(i%2?1:-1),1+Math.random()*.7);rk.userData.noLift=1;rk.position.y=Hfull(rk.position.x,rk.position.z)-.3}
  }
  {const p=POS[BRIDGE_N],h=HEAD[BRIDGE_N],g=new THREE.Group(),L=Math.max(RIVER.half*2,14);g.position.copy(p);g.rotation.y=Math.atan2(-h.z,h.x);g.userData.lifted=1;       // 橋：クリーム色の石のアーチ橋（コースと一体）
    const cream=mat(0xf6e6c2,18),dk=mat(0xe6d2a6,14),bedY=RWY[iB]-.9-p.y;
    mesh(new THREE.BoxGeometry(L,1.1,3.7),cream,0,-1.1,0,g);
    [-1,1].forEach(sd=>{mesh(new THREE.BoxGeometry(L,.5,.35),dk,0,.55+.0,sd*1.75,g);for(let x=-L/2+.5;x<=L/2-.4;x+=2){mesh(new THREE.BoxGeometry(.4,.6,.4),cream,x,.55,sd*1.75,g)}});
    [-1,1].forEach(sd=>{const a=mesh(new THREE.TorusGeometry(3.4,.34,8,24,Math.PI),cream,0,RWY[iB]-p.y-.2,sd*1.8,g);a.scale.set(1,.7,1)});
    [-1,1].forEach(sd=>mesh(new THREE.CylinderGeometry(.75,.9,-bedY-.7,10),dk,sd*(RIVER.w/2+1),(bedY-.7)/2-.35,0,g));
    worldG.add(g)}
  buildCourseCells();                                       // マス自体がコースになる（土台の帯はつくらない）
  liftWorld();
}

/* ---- 段のさかいの擁壁と階段 ---- */
let WALLSEGS=[],WALLPAIRS={};
function buildWalls(){
  const T=TG,S=T.s,n=T.nx,runs=[];
  const vx=i=>T.x0+i*S,vz=j=>T.z0+j*S,hv=(i,j)=>designH(vx(i),vz(j)),land=(i,j)=>islM(vx(i),vz(j))>2.5;
  const segs=[];                                              // 段差のある辺：{x,z,ax(法線の向き),lo,hi,dir(低→高の向き)}
  for(let j=0;j<T.nz-1;j++)for(let i=0;i<n-1;i++){
    if(!land(i,j))continue;const h=hv(i,j);
    if(land(i+1,j)){const h2=hv(i+1,j);if(Math.abs(h2-h)>.45)segs.push({x:(vx(i)+vx(i+1))/2,z:vz(j),ax:'x',lo:Math.min(h,h2),hi:Math.max(h,h2),dx:h2>h?1:-1,dz:0})}
    if(land(i,j+1)){const h2=hv(i,j+1);if(Math.abs(h2-h)>.45)segs.push({x:vx(i),z:(vz(j)+vz(j+1))/2,ax:'z',lo:Math.min(h,h2),hi:Math.max(h,h2),dx:0,dz:h2>h?1:-1})}
  }
  // 階段：長い擁壁には、まんなかに1か所つける
  const used=new Set();
  const key=q=>q.ax+Math.round(q.x*4)+'_'+Math.round(q.z*4);const idx=new Map();segs.forEach(q=>idx.set(key(q),q));
  segs.forEach(q=>{
    if(used.has(q))return;const run=[q];used.add(q);
    const step=q.ax==='x'?[0,S]:[S,0];let c=q;
    for(const sg of [1,-1]){c=q;for(;;){const nk=q.ax+Math.round((c.x+step[0]*sg)*4)+'_'+Math.round((c.z+step[1]*sg)*4),nq=idx.get(nk);if(!nq||used.has(nq)||Math.abs(nq.hi-q.hi)>.01||Math.abs(nq.lo-q.lo)>.01)break;used.add(nq);run[sg>0?'push':'unshift'](nq);c=nq}}
    runs.push(run);
  });
  const stairs=STAIR_LINKS;
  const paved=q=>{const a=districtAt(q.x-q.dx*1.5,q.z-q.dz*1.5),b=districtAt(q.x+q.dx*1.5,q.z+q.dz*1.5);return a!==b&&a.built&&b.built};   // 擁壁は、用途のちがう街区どうし（どちらも built）の境目の段差にだけ。芝生・空き地との段差は、ゆるい斜面のまま   // 舗装（道・敷地）に面した段差だけ擁壁にする。芝生だけの段差は自然ななだらかな土手
  const list0=segs.filter(q=>paved(q)),list=list0.filter(q=>list0.some(o=>o!==q&&Math.hypot(o.x-q.x,o.z-q.z)<S*1.6)||stairs.some(L=>Math.hypot(L.x-q.x,L.z-q.z)<L.w+4)),N=list.length;       // ぽつんと1枚だけの壁は作らない
  WALLSEGS=list;WALLPAIRS=(()=>{const m={};list.forEach(q=>{const k=districtAt(q.x-q.dx*1.5,q.z-q.dz*1.5).id+'|'+districtAt(q.x+q.dx*1.5,q.z+q.dz*1.5).id;m[k]=(m[k]||0)+1});return m})();
  const stone=new THREE.MeshLambertMaterial({color:0xffffff}),cop=new THREE.MeshLambertMaterial({color:0xffffff});
  const bx=new THREE.BoxGeometry(1,1,1);
  const W=new THREE.InstancedMesh(bx,stone,N),C=new THREE.InstancedMesh(bx,cop,N),m4=new THREE.Matrix4(),col=new THREE.Color();
  list.forEach((q,k)=>{
    const top=q.hi+.04,bot=q.lo-.7,hgt=top-bot,sx=q.ax==='x'?S:S+.02,sz=q.ax==='x'?S+.02:S;
    m4.makeScale(sx,hgt,sz);m4.setPosition(q.x,bot+hgt/2,q.z);W.setMatrixAt(k,m4);
    col.setHex([0xbfae8c,0xb5a380,0xc7b793,0xaa9874][(Math.round(q.x*.8)+Math.round(q.z*1.3)+4000)%4]);col.multiplyScalar(.9+.1*((k*7)%5)/4);W.setColorAt(k,col);
    m4.makeScale(sx+.3,.2,sz+.3);m4.setPosition(q.x,top+.1,q.z);C.setMatrixAt(k,m4);col.setHex(0xe6dabd);C.setColorAt(k,col);
  });
  [W,C].forEach(o=>{o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;o.userData.noLift=1;o.userData.flat=1;worldG.add(o)});
  // 階段（低い側から高い側へ）
  const stepM=new THREE.MeshLambertMaterial({color:0xe8dcc0}),sideM=new THREE.MeshLambertMaterial({color:0xcbbd9c});
  stairs.forEach(st=>{
    const nn=st.n,rise=(st.hi-st.lo)/nn,run=.5,g=new THREE.Group(),ang=Math.atan2(st.dx,st.dz);g.position.set(st.x,0,st.z);g.rotation.y=ang;g.userData.noLift=1;
    for(let k=0;k<nn;k++){const h=(k+1)*rise;                          // 局所座標：+z が高い側。1段ごとの踏面
      const b=new THREE.Mesh(bx,stepM);b.scale.set(st.w-.02,h+.6,run+.01);b.position.set(0,st.lo+h/2-.3,k*run+run/2);g.add(b)}
    const top=new THREE.Mesh(bx,sideM);top.scale.set(st.w-.02,.1,.4);top.position.set(0,st.hi-.05,nn*run+.2);g.add(top);
    worldG.add(g);STAIRS.push(st)});
}
const STAIRS=[];
function liftWorld(){                                     // 置いたものを、地面の高さに合わせて持ち上げる
  worldG.children.forEach(o=>{
    if(o.userData.lifted||o.userData.noLift||o.userData.terrain)return;
    if(o.isMesh&&o.position.x===0&&o.position.z===0&&o.position.y===0)return;           // 座標を直接もつ形（そのまま）
    if(Math.abs(o.position.y)>20)return;
    const g=terrainY(o.position.x,o.position.z);o.position.y+=Math.max(g,SEA_Y);o.userData.lifted=1;
  });
}
function islandTick(t){                                   // 水面のやわらかな動き
  if(SEA_TEX){SEA_TEX.offset.x=t*.004;SEA_TEX.offset.y=t*.0026}
  if(SHORE_M)SHORE_M.opacity=.42+.12*Math.sin(t*1.3);
  if(WATER_TEX){WATER_TEX.offset.y=-t*.12}
  if(FALL_TEX){FALL_TEX.offset.y=-t*1.1}
}
/* ===== 土地利用（地面の素材）=====
   島を一様な芝生にせず、「舗装する所／芝生にする所」を1枚の絵（上から見た地図）に描いて、地形に貼る。
   透明＝芝生。色のある所＝石畳・タイル・レンガ・歩道・アスファルト・広場・校庭 など。
   建物の置き場所が決まったあとに描くので、道路や広場は建物をよけ、建物の玄関は道路に向く。 */
let LU=null;
const LU_PAL=[['cobble','#f4e8cc','#d6c39b'],['brick','#f5dfc9','#d9b896'],['tile','#f0ead8','#d0c5a8'],['tile','#e6e3da','#c4c0b4'],['brick','#f0d9b6','#d0b085'],['tile','#f4f1e6','#d6d0bb']];
function luPattern(c,type,c1,c2){
  const p=document.createElement('canvas');p.width=p.height=48;const g=p.getContext('2d');g.fillStyle=c2;g.fillRect(0,0,48,48);g.fillStyle=c1;
  if(type==='cobble'){for(let y=0;y<4;y++)for(let x=0;x<4;x++){const ox=y%2?6:0;g.fillRect(x*12+ox+1,y*12+1,10,10);g.fillRect(x*12+ox-11,y*12+1,10,10)}}
  else if(type==='brick'){for(let y=0;y<4;y++)for(let x=0;x<3;x++){const ox=y%2?12:0;g.fillRect(x*24+ox+1,y*12+1,22,10);g.fillRect(x*24+ox-23,y*12+1,22,10)}}
  else{for(let y=0;y<3;y++)for(let x=0;x<3;x++)g.fillRect(x*16+1,y*16+1,14,14)}
  return c.createPattern(p,'repeat');
}
function paintLandUse(){
  const x0=-98,x1=98,z0=-88,z1=66,S=Math.min(9,3072/(x1-x0),3072/(z1-z0)),W=Math.ceil((x1-x0)*S),H=Math.ceil((z1-z0)*S);
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
  const X=x=>(x-x0)*S,Z=z=>(z-z0)*S,pats=LU_PAL.map(p=>luPattern(c,...p));
  const circ=(x,z,r)=>{c.beginPath();c.arc(X(x),Z(z),r*S,0,6.2832);c.fill()};
  const rect=(a,b,x,z,rad)=>{const r=rad*S;c.beginPath();c.moveTo(X(a)+r,Z(b));c.arcTo(X(x),Z(b),X(x),Z(z),r);c.arcTo(X(x),Z(z),X(a),Z(z),r);c.arcTo(X(a),Z(z),X(a),Z(b),r);c.arcTo(X(a),Z(b),X(x),Z(b),r);c.closePath();c.fill()};
  // 1) 街区ぜんたいを、ひとつづきの舗装に（縁取りの歩道＋石畳／レンガ／タイル）
  DISTRICTS.forEach(d=>d.paving.forEach(p=>{if(p[0]!=='pat')return;const [,pi,a,b,x,z]=p;if(d.id==='shop'){return}c.fillStyle='#dccdab';rect(a-.5,b-.5,x+.5,z+.5,2.2);c.fillStyle=pats[pi];rect(a,b,x,z,1.8)}));   // 街区表の舗装（石畳・タイル）
  // 3) 試作エリアの地面：敷地・歩道・道路をはっきり分ける（白い大きなタイル張りの広場はつくらない）
  const LOT='#cfc2a4',LOT2='#b9ac8e';
  const lot=(a,b,x,z)=>{c.fillStyle=LOT2;rect(a-.3,b-.3,x+.3,z+.3,.6);c.fillStyle=LOT;rect(a,b,x,z,.5)};
  DISTRICTS.forEach(d=>d.paving.forEach(p=>{if(p[0]==='lot')lot(p[1],p[2],p[3],p[4]);else if(p[0]==='pat'&&d.id==='shop'){c.fillStyle=pats[p[1]];rect(p[2],p[3],p[4],p[5],.5)}}));   // 敷地・遊歩道は街区表から
  {const R=12.2,cx=0,cz=-8;c.fillStyle='#dccdab';circ(cx,cz,R+.5);c.fillStyle=pats[0];circ(cx,cz,R);c.fillStyle='#f0d9a0';circ(cx,cz,R-1.5);c.fillStyle=pats[2];circ(cx,cz,R-2.2)}   // 中央広場（円）
  [[BANK_POS,6.6],[POLICE_POS,5.9],[JAIL_POS,5.9]].forEach(([p,r])=>{c.fillStyle=LOT2;rect(p.x-r*.78-.3,p.z-r*.78-.3,p.x+r*.78+.3,p.z+r*.78+.3,.6);c.fillStyle=LOT;rect(p.x-r*.78,p.z-r*.78,p.x+r*.78,p.z+r*.78,.5)});
  placed.forEach(e=>{if(e.kind==='mansion'&&e.g){const q=e.r*.9;lot(e.x-q,e.z-q,e.x+q,e.z+q)}});          // 高台の豪邸の敷地（石の庭）
  // 道路（やわらかいグレー）と、その両がわの歩道（ベージュの石畳）：コースぜんぶに
  c.lineJoin='round';c.lineCap='round';
  const strokeAll=(w,st)=>{c.lineWidth=w*S;c.strokeStyle=st;CURVES.forEach(arr=>{c.beginPath();arr.forEach((q,i)=>i?c.lineTo(X(q.x),Z(q.z)):c.moveTo(X(q.x),Z(q.z)));c.stroke()})};
  // （マスの下には道路も歩道もつくらない：ブロックがそのままコースになる）
  STAIR_LINKS.forEach(L=>{c.save();c.translate(X(L.x),Z(L.z));c.rotate(Math.atan2(L.dz,L.dx));c.fillStyle='#bfae88';c.fillRect(-3.8*S,-(L.w/2+.4)*S,(3.8+L.D+4.2)*S,(L.w+.8)*S);c.fillStyle=pats[0];c.fillRect(-3.8*S,-L.w/2*S,(3.8+L.D+4.2)*S,L.w*S);c.restore()});   // 階段の上と下の歩道（行き先のない階段をつくらない）
  // 住宅の玄関から歩道へ、アプローチ（ベージュの小道）
  placed.forEach(e=>{if(e.kind!=='house')return;const q=nearestTile(e.x,e.z);if(!q)return;const a=Math.atan2(q.x-e.x,q.z-e.z),d=Math.hypot(q.x-e.x,q.z-e.z);
    c.strokeStyle='#e8dcc0';c.lineWidth=1.5*S;c.beginPath();c.moveTo(X(e.x+Math.sin(a)*2.2),Z(e.z+Math.cos(a)*2.2));c.lineTo(X(e.x+Math.sin(a)*(d-4.2)),Z(e.z+Math.cos(a)*(d-4.2)));c.stroke()});
  // 4) 水辺・島のふちは芝生・砂に戻す
  c.globalCompositeOperation='destination-out';c.fillStyle='#000';
  RIVER.pts.forEach((p,i)=>{if(i<=RIV_END)circ(p.x,p.z,RIVER.w/2+1.2)});
  PONDS.forEach(q=>circ(q.x,q.z,q.r+2.2));
  for(let z=z0;z<z1;z+=2)for(let x=x0;x<x1;x+=2)if(islM(x,z)<3.2)circ(x,z,2.2);
  c.globalCompositeOperation='source-over';
  // 島のふちに砂浜（海にむかって細くなる帯）：ふちから内側 1〜3 のあいだを砂色に
  for(let z=z0;z<z1;z+=.8)for(let x=x0;x<x1;x+=.8){const m=islM(x,z);if(m>.2&&m<2.6){c.fillStyle=m<1.2?'#efdfb4':'#e6d6a6';circ(x,z,.7)}}
  // 舗装のふちに縁石（明るい帯）と、芝側のうすい影の線
  {const img=c.getImageData(0,0,W,H),d=img.data,al=new Uint8Array(W*H);for(let i=0;i<al.length;i++)al[i]=d[i*4+3]>24?1:0;
   const rIn=Math.max(2,Math.round(.55*S)),rOut=Math.max(1,Math.round(.3*S)),dirs=[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]];
   const near=(x,y,r,v)=>{for(const [dx,dy] of dirs){const px=Math.round(x+dx*r),py=Math.round(y+dy*r);if(px<0||py<0||px>=W||py>=H)continue;if(al[py*W+px]===v)return true}return false};
   const out=c.createImageData(W,H),o=out.data;
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;
     if(al[i]){if(near(x,y,rIn,0)){const k=i*4;o[k]=250;o[k+1]=244;o[k+2]=228;o[k+3]=255}}                    // 縁石（内がわの明るい帯）
     else if(near(x,y,rOut,1)){const k=i*4;o[k]=120;o[k+1]=135;o[k+2]=80;o[k+3]=70}}                          // 芝がわのうすい影
   const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;tmp.getContext('2d').putImageData(out,0,0);c.drawImage(tmp,0,0)}
  // 絵を地形に貼れるように、アルファだけ保存（芝生かどうかを調べるため）
  const a=new Uint8Array(W*H),im=c.getImageData(0,0,W,H).data;for(let i=0;i<a.length;i++)a[i]=im[i*4+3];
  const tex=new THREE.CanvasTexture(cv);tex.encoding=THREE.sRGBEncoding;tex.premultiplyAlpha=true;tex.generateMipmaps=false;tex.minFilter=THREE.LinearFilter;tex.magFilter=THREE.LinearFilter;
  LU={x0,z0,S,W,H,a,tex};
}
function isGrass(x,z,r=1.6){                                // その場所が芝生か（まわりも含めて）
  if(!LU)return true;
  for(const [dx,dz] of [[0,0],[r,0],[-r,0],[0,r],[0,-r]]){const px=Math.round((x+dx-LU.x0)*LU.S),py=Math.round((z+dz-LU.z0)*LU.S);if(px<0||py<0||px>=LU.W||py>=LU.H)continue;if(LU.a[py*LU.W+px]>24)return false}
  return true;
}
/* ===== 街のエリア設計：建物とそのまわりの空間を、ひとまとまりで置く =====
   ランダムなばらまきはやめて、「どこに・なぜ置くか」が決まっている配置だけにする。 */
const R_=(a,b)=>a+Math.random()*(b-a);
function sideSpot(n,sd,r,o={}){                          // マスnの横（道ぞい）に、建物を置ける場所を探す
  const p=POS[n],h=HEAD[n],gap=o.gap??ROAD_GAP;
  for(const extra of [0,1.3,2.6,4,6]){for(const s of [sd,-sd]){const d=r+gap+.3+extra,x=p.x-h.z*s*d,z=p.z+h.x*s*d;if(canPlace(x,z,r,o))return{x,z,s,n}}}
  return null;
}
function okProp(x,z,r,ign=[],loose=false){                           // 小物を置いてよい場所か（道・川・島の外・ほかの物をさける）
  if(islM(x,z)<r+3.5||!zoneOk(x,z,r,'land')||(!loose&&!flatOk(x,z,r)))return false;
  for(const q of allPts)if((q.x-x)**2+(q.z-z)**2<(r+1.95)**2)return false;
  if(riverDist(x,z)<r+RIVER.w/2+.5)return false;
  for(const q of placed){if(ign.includes(q))continue;if((q.x-x)**2+(q.z-z)**2<(q.r+r)**2)return false}
  return true;
}
function prop(kind,x,z,r,mk,ign=[],loose=false){                       // 小物をひとつ置く（置けなければ何もしない）
  if(!okProp(x,z,r,ign,loose))return null;const e=reg(kind,x,z,r,{gap:0,deco:true});e.g=mk();return e;
}
function padAt(x,z,r,col=0xe6d8b8,h=.14){                  // 地面にしく丸い舗装（石畳・校庭など）
  const P=new Parts();P.cyl(r,r+.15,h,28,col,0,h/2,0);const g=P.build(worldG);g.position.set(x,0,z);g.traverse(o=>{if(o.isMesh)o.userData.flat=1});return g;
}
const awayAngle=(x,z)=>{const q=nearestTile(x,z);return q?Math.atan2(z-q.z,x-q.x):0};   // 道から遠ざかる向き
function grove(kind,cx,cz,n,rad,sc0=.9,sc1=1.25){          // 木をまとめて、小さな林にする
  let k=0;for(let t=0;t<n*14&&k<n;t++){
    const a=Math.random()*6.283,d=Math.sqrt(Math.random())*rad,x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d,sc=R_(sc0,sc1),r=(kind==='palm'?3.2:kind==='pine'?2.45:2.85)*sc;
    if(canPlace(x,z,r,{gap:3.4,far:true}))reg('tree',x,z,r,{gap:3.4}).g=tree(x,z,kind,sc),k++;
  }
  return k;
}
function lampsAlong(n0,n1,step,every){                      // 街灯：コースに沿って、必要な間隔でだけ
  for(let n=n0,i=0;n<=n1;n+=step,i++){const p=POS[n],h=HEAD[n],s=i%2?1:-1;
    for(const sd of [s,-s]){const x=p.x-h.z*sd*3.1,z=p.z+h.x*sd*3.1;if(prop('lamp',x,z,.45,()=>propLamp(x,z)))break}}
}
/* ===== 新マップ：街区ごとの配置（設計図の通り）。建物は同じ通り・広場に向かって、まとまって並べる ===== */
const face90=(x,z)=>Math.round(faceTile(x,z)/(Math.PI/2))*Math.PI/2;
function glbBldg(kind,name,x,z,r,o={}){                        // GLBの建物をひとつ置く（設計図の位置のいちばん近く）
  const s=nearSpot(x,z,r,{kind,...o},o.maxd||10);if(!s)return null;
  const g=new THREE.Group();g.position.set(s.x,0,s.z);worldG.add(g);s.e.g=g;s.e.asset=name;occ.push({g});glbSwap(g,name,{r,face:true});return s;
}
/* GLBを縮尺1.0のまま、四角い敷地で置く。正面はいちばん近いマス（通り）に向ける */
const GLB_FP={amusement_park:[12,9],ferris_wheel:[10.8,4.2],castle_house:[8.6,8.1],hot_spring:[13.4,8.5],beach_house:[11.8,11.8],city_hall:[12.1,10.2],office:[9.9,10.4],tower_apartment:[9.8,8.4],studio_apartment:[8.0,7.1],cafe:[8.6,9.2],convenience_store:[11.2,9.6],hospital:[11.3,9.5],bank:[9.9,9.2],standard_house:[9.4,9.2],family_house:[10.6,9.6],log_house:[11.3,9.5],single_story_house:[11.9,9.5]};
function glbRect(kind,name,cx,cz,o={}){
  const fp=GLB_FP[name],sc=o.s||1;if(!fp)return null;
  const s=nearRect(cx,cz,{kind,w:fp[0]*sc,d:fp[1]*sc,gap:o.gap??1.2,mg:o.mg,rim:o.rim},o.maxd||6);if(!s)return null;
  const g=new THREE.Group();g.position.set(s.x,0,s.z);g.rotation.y=Math.atan2(s.fx,s.fz);worldG.add(g);s.e.g=g;s.e.asset=name;occ.push({g});
  glbSwap(g,name,{s:sc});return s;
}
function buildAreas(){
  reg('plaza',0,-8,9.6,{res:true});                          // 中央のルーレット広場（まわりに何も置かない）
  const cols=[0x9cc3ea,0xb3d1ee,0xc4b6ee,0xa5dfd0,0xf3c394,0xf0b8c8];
  // ── 学校街区（南西）：校舎は北（本通り）向き。校庭は地面の絵で描く。桜は校庭ぞいに一列だけ ──
  {const s=(nearSpot(-34,28,7.4,{kind:'school',rim:1.5,gap:1.2},6)||nearSpot(-34,28,7.4,{kind:'school',rim:1,gap:.8},45));if(s){s.e.g=school(s.x,s.z,Math.PI);
     for(let x=-46;x<=-24;x+=4.5)prop('tree',x,19.6,2.2,()=>tree(x,19.6,'sakura',1.05));
     const a=nearSpot(-45,32,3.6,{kind:'slide',gap:2.4},6);if(a){a.e.g=slide(a.x,a.z,1)}
     const b=nearSpot(-45,40,2.6,{kind:'swings',gap:2.4},6);if(b){swings(b.x,b.z,.5)}}}
  // ── 都市エリア：GLBを縮尺1.0のまま、四角い敷地で通りに面して詰めて置く。高さ（9.6／21／30）の差でスカイラインをつくる ──
  // 北帯（中段の台地・本通りの北がわ）：階段（x=0）をはさんで、左右に高層。玄関は南（通り）向き
  [['tower_apartment',-9.6],['office',-20.4],['studio_apartment',-30],['tower_apartment',9.6],['office',20.4]].forEach(([n,x])=>glbRect('building',n,x*1.25,6.0,{gap:4.2,maxd:5}));
  glbRect('hospital','hospital',32.5,6.0,{gap:1.2,maxd:3});
  // 公共エリア：市役所（中央広場のわき・低地の広場に面して）
  {const c=glbRect('cityhall','city_hall',34,-10,{gap:1.2,maxd:5,rim:3});if(!c)console.error('市役所の置き場所がありません')}                                  // 病院（北帯の東はし）
  // 南帯（低地・本通りの南がわ）：商店街。コンビニ・カフェ・商業ビルを壁のように連ねる（2列目はその奥）
  {let cx=-19;[['studio_apartment','building'],['cafe','cafe'],['convenience_store','shop'],['office','building'],['tower_apartment','building'],['studio_apartment','building']].forEach(([n,k],i)=>{
     const fp=GLB_FP[n],tall=n==='office'||n==='tower_apartment',s=glbRect(k,n,cx+fp[0]/2,22.2,{gap:tall?4.2:1.2,maxd:3});cx+=fp[0]+(tall?4:.6);if(s)cx=Math.max(cx,s.x+(s.e.hw||fp[0]/2)+.6)});}
  [['office',10],['office',-6],['studio_apartment',24],['tower_apartment',-22]].forEach(([n,x])=>glbRect('building',n,x*1.2,34,{gap:4.2,maxd:7}));            // 2列目（奥）

  // ── 住宅街（中段・東）：二列の家が、それぞれ前の通り（コース）に玄関を向けて並ぶ。前に柵・門まわり、うらに庭 ──
  // ── 遊園地・観覧車・温泉（北東）：ひとまとまりの街区 ──
  {glbRect('leisure','ferris_wheel',58,24,{s:1.6,gap:2,maxd:14,rim:3});                 // 観覧車：島のランドマーク（1.6倍）
   glbRect('leisure','amusement_park',58,36,{gap:2,maxd:12,rim:3});
   const hs=glbRect('hotspring','hot_spring',12,34,{gap:2,maxd:6,rim:2});
   if(hs){for(let i=0;i<3;i++){const a=-1.2+i*.7,x=hs.x+Math.cos(a)*9,z=hs.z+Math.sin(a)*9;prop('rock',x,z,1.1,()=>propRock(x,z,1+i*.15),[hs.e])}}}
  // 縮尺1.0のGLBを四角い敷地で、通りに面して連ねる（2列。間に庭のすき間）
  [[43,'single_story_house'],[54,'family_house'],[65,'log_house'],[76,'standard_house']].forEach(([x,n])=>glbRect('house',n,x,-1.5,{gap:1.2,maxd:12,rim:2}));
  [[43,'standard_house'],[54,'family_house'],[65,'single_story_house'],[76,'log_house']].forEach(([x,n])=>glbRect(/apartment/.test(n)?'building':'house',n,x,13,{gap:1.2,maxd:12,rim:2}));
  {
   // 住宅の裏の共同の庭（芝生は庭・公園だけ）
   }
  glbRect('seaside','beach_house',-56,41,{gap:.8,maxd:12,rim:.6,mg:.1});                         // 海辺の家（南の海ぞい）
  // 西の住宅（公園のとなり・学校のそば）に、のこりの家
  [['standard_house',-62,0],['standard_house',34,34]].forEach(([n,x,z])=>glbRect('house',n,x,z,{gap:1.2,maxd:4,rim:2}));
  glbRect('house','log_house',45,34,{gap:.8,maxd:3,rim:.8,mg:.2});
  // ── 公園（西）：池・噴水・ベンチ・花壇・桜 ──
  {const f=nearSpot(-50,-6,3.4,{kind:'park',gap:2.4},6);if(f){padAt(f.x,f.z,3.6,0xe2d6bd);f.e.g=propFountain(f.x,f.z);
     for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,x=f.x+Math.cos(a)*4.6,z=f.z+Math.sin(a)*4.6;prop('bench',x,z,.9,()=>propBench(x,z,Math.atan2(f.x-x,f.z-z)),[f.e])}
     grove('sakura',-72,-6,3,2.6,1,1.2);grove('round',-54,5,3,2.6,.9,1.15)}}
  // ── 高級住宅街（北の高台）：豪邸・式場が石畳の庭に面して並ぶ。庭木は式場のまわりだけ ──
  // ── 城の丘（ゴール）：道がらせんにのぼる輪の中にお城 ──
  {const c=glbRect('castle','castle_house',-54,-27,{gap:1,rim:1,mg:.6,maxd:14});if(c){for(const a of [0.6,2.2,3.8,5.4]){const x=c.x+Math.cos(a)*9,z=c.z+Math.sin(a)*9;prop('tree',x,z,2.4,()=>tree(x,z,'round',1.05))}}}
  ensureRequired();
  try{buildTown()}catch(e){console.error('town',e)}                // 年代ごとの街（必須施設を置いたあと、残った土地に）
  contactShadows();
  setTimeout(facilityReport,0);
}

/* ===== 必須施設の管理：マップを作り直しても、これらが勝手に消えないようにする（なければ、置ける場所を広く探して置く） ===== */
const REQUIRED_ASSETS=[['amusement_park','leisure',58.5,34,6],['ferris_wheel','leisure',67,25,5],['hot_spring','hotspring',46.5,31,5.5],['castle_house','castle',-54,-27,4.2],['beach_house','seaside',-24,36,4.6],['log_house','house',59,1.3,3.4],['studio_apartment','building',51.5,8.6,3.9],['tower_apartment','building',59,8.6,4.2]];
/* 接地影：建物の足もとにやわらかい影を敷いて、地面にどっしり乗って見えるようにする（光の向きに関係なく、まわりをうっすら暗くする） */
let _csTex=null;
function contactShadows(){
  if(!_csTex)_csTex=canvasTex(128,128,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,w*.18,w/2,h/2,w/2);g.addColorStop(0,'rgba(60,50,40,.55)');g.addColorStop(.6,'rgba(60,50,40,.28)');g.addColorStop(1,'rgba(60,50,40,0)');c.fillStyle=g;c.fillRect(0,0,w,h)});
  const mat=new THREE.MeshBasicMaterial({map:_csTex,transparent:true,depthWrite:false,fog:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  placed.forEach(e=>{if(!e.hw||!e.g)return;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),mat),sw=(e.fx!==undefined?1:1);
    m.rotation.x=-Math.PI/2;m.scale.set(e.hw*2+3.2,e.hd*2+3.2,1);m.position.set(e.x,designH(e.x,e.z)+.05,e.z);m.userData.noLift=1;m.userData.flat=1;m.renderOrder=2;worldG.add(m)});
}
/* 四角い敷地の必須品：足りなければ、島ぜんたいを順に探して、条件をだんだんゆるめて置く */
const REQ_RECT=[['cafe','cafe',1,-5,24],['seaside','beach_house',1,-24,36],['castle','castle_house',1,-60,-34],['hospital','hospital',1,32.5,6],['cityhall','city_hall',1,34,-10],['building','office',3,-20,6],['house','single_story_house',1,45,3],['building','tower_apartment',3,-10,6],['house','standard_house',1,-62,0],['house','family_house',1,57,4],['house','log_house',1,45,34]];
function ensureRects(){
  for(const [kind,name,n,ax,az] of REQ_RECT){
    let have=placed.filter(e=>e.asset===name&&e.g).length;
    for(const o of [{gap:1.2,rim:2},{gap:.8,rim:1.2,mg:.2},{gap:.5,rim:.8,mg:.1}]){
      while(have<n&&glbRect(kind,name,ax,az,{...o,maxd:70}))have++;
      if(have>=n)break;
    }
  }
}
function ensureRequired(){
  ensureRects();
  const miss=[];
  REQUIRED_ASSETS.forEach(([name,kind,x,z,r])=>{
    if(placed.some(e=>e.asset===name&&e.g))return;
    const s=glbBldg(kind,name,x,z,r,{gap:1.2,rim:2,maxd:60});if(!s)miss.push(name);
  });
  window.__missingAssets=miss;
  console.log('[LIFE ROAD] 必須施設チェック：'+(miss.length?'置けなかった → '+miss.join(', '):'すべて配置済み'));
}
/* ---- 施設の完全マニフェスト：マップに「実際に表示されているか」を数えて報告する（消えたら赤字で警告）----
   [表示名, 判定, 最低数]。判定は placed の kind / asset と、モデル(g)の有無で行う */
const FACILITY_MANIFEST=[
  ['学校',e=>e.kind==='school',1],['病院',e=>e.kind==='hospital',1],['銀行',e=>e.kind==='bank',1],['警察署',e=>e.kind==='police',1],
  ['結婚式場',e=>e.kind==='wedding',2],['スタート/ゴールゲート',e=>e.kind==='gate',2],['ルーレット広場',e=>e.kind==='roulette',1],
  ['カフェ',e=>e.asset==='cafe',1],['コンビニ',e=>e.asset==='convenience_store',1],['オフィス',e=>e.asset==='office',3],
  ['タワーマンション',e=>e.asset==='tower_apartment',3],['ワンルームマンション',e=>e.asset==='studio_apartment',2],
  ['一軒家',e=>e.asset==='standard_house',1],['ファミリーハウス',e=>e.asset==='family_house',1],['ログハウス',e=>e.asset==='log_house',1],['平屋',e=>e.asset==='single_story_house',1],
  ['お城風の家',e=>e.asset==='castle_house',1],['海辺の家',e=>e.asset==='beach_house',1],['観覧車',e=>e.asset==='ferris_wheel',1],['遊園地',e=>e.asset==='amusement_park',1],['温泉',e=>e.asset==='hot_spring',1],
  ['公園・噴水',e=>e.kind==='park',1],['豪邸',e=>e.kind==='mansion',2]
  ,['市役所',e=>e.asset==='city_hall',1]
];
/* ---- 縮尺の基準表（P0では測るだけ。挙動は変えない）：GLBの元の高さ(m)と、目標の縮尺。目標1.0に統一するのは P1 以降 ---- */
const GLB_NATIVE_H={office:21.2,tower_apartment:29.6,studio_apartment:9.6,cafe:7.7,hospital:8.4,standard_house:5.1,family_house:7.7,log_house:6.8,single_story_house:5.4,beach_house:6.3,castle_house:12.1,convenience_store:5.5,ferris_wheel:10,amusement_park:8.5,hot_spring:7.6};
const SCALE_TARGET={default:1.0,ferris_wheel:1.6};          // ランドマークの観覧車だけ1.6倍
function scaleReport(){
  const out=[];placed.forEach(e=>{const H=GLB_NATIVE_H[e.asset];if(!H||!e.g)return;e.g.updateMatrixWorld(true);const h=new THREE.Box3().setFromObject(e.g).getSize(new THREE.Vector3()).y;
    out.push({asset:e.asset,x:Math.round(e.x),z:Math.round(e.z),k:+(h/H).toFixed(2),target:SCALE_TARGET[e.asset]||SCALE_TARGET.default})});
  window.__scales=out;const ks=out.map(o=>o.k);console.log('[LIFE ROAD] 縮尺レポート：'+out.length+'棟 ／ 実測 '+Math.min(...ks)+'〜'+Math.max(...ks)+'（目標 1.0）');return out;
}
if(typeof location!=='undefined'&&/test=1/.test(location.search))setTimeout(()=>{try{scaleReport()}catch(e){console.error('scale',e)}},9500);
function facilityReport(){
  const rows=FACILITY_MANIFEST.map(([name,f,min])=>{const n=placed.filter(e=>f(e)&&(e.g||e.kind==='bank'||e.kind==='police'||e.kind==='roulette'||e.kind==='gate'||e.kind==='wedding'||e.kind==='park'||e.kind==='mansion')).length;return {name,n,min,ok:n>=min}});
  window.__facilities=rows;const bad=rows.filter(r=>!r.ok);
  if(bad.length)console.error('[LIFE ROAD] 施設が足りません → '+bad.map(r=>r.name+' '+r.n+'/'+r.min).join(', '));
  else console.log('[LIFE ROAD] 施設マニフェスト：'+rows.length+'項目すべてOK');
  return rows;
}
// ── 地面の模様：草地だけにせず、石畳・花の草地・砂・畑・グラウンドで変化をつける ──
const GTEX={};
function groundTex(kind){
  if(GTEX[kind])return GTEX[kind];
  const rnd=(a,b)=>a+Math.random()*(b-a);
  const t=canvasTex(128,128,(c,w,h)=>{
    if(kind==='cobble'){c.fillStyle='#e8dcc4';c.fillRect(0,0,w,h);for(let y=0;y<8;y++)for(let x=0;x<8;x++){const ox=y%2?8:0;c.fillStyle=['#f3e6cf','#e2d2b6','#ecd9c0','#f0dcd0','#dccbb0'][(x*3+y*5)%5];c.fillRect(x*16+ox+1,y*16+1,14,14)}}
    else if(kind==='meadow'){c.fillStyle='#58bd24';c.fillRect(0,0,w,h);const cl=['#ff8fb0','#ffe14d','#ffffff','#c89bff','#ff9b5e'];for(let i=0;i<110;i++){c.fillStyle=cl[i%5];c.beginPath();c.arc(rnd(4,w-4),rnd(4,h-4),rnd(3,5.5),0,6.3);c.fill()}}
    else if(kind==='sand'){c.fillStyle='#f4dfa0';c.fillRect(0,0,w,h);c.fillStyle='#e6c987';for(let i=0;i<60;i++)c.fillRect(rnd(0,w),rnd(0,h),2,2)}
    else if(kind==='farm'){c.fillStyle='#b9824a';c.fillRect(0,0,w,h);for(let y=6;y<h;y+=16){c.fillStyle='#9a6a3a';c.fillRect(0,y,w,5);c.fillStyle='#5fc24a';for(let x=6;x<w;x+=14)c.fillRect(x,y-4,6,5)}}
    else if(kind==='field'){c.fillStyle='#6cc83c';c.fillRect(0,0,w,h);c.fillStyle='#78d446';for(let x=0;x<w;x+=32)c.fillRect(x,0,16,h);c.strokeStyle='#fff';c.lineWidth=3;c.strokeRect(6,6,w-12,h-12);c.beginPath();c.moveTo(w/2,6);c.lineTo(w/2,h-6);c.stroke();c.beginPath();c.arc(w/2,h/2,20,0,6.3);c.stroke()}
    else if(kind==='flag'){c.fillStyle='#d8c8b0';c.fillRect(0,0,w,h);for(let i=0;i<14;i++){c.fillStyle=['#e7d8c0','#cdbba0','#efe2cc'][i%3];c.fillRect(rnd(0,w-30),rnd(0,h-22),rnd(18,34),rnd(12,22))}}
  });t.wrapS=t.wrapT=THREE.RepeatWrapping;return GTEX[kind]=t;
}
function decal(kind,x,z,r,o={}){                           // 地面にはる模様（丸 or 四角）。ほかの物をさけて置く
  const w=o.w,d=o.d,rr=o.w?Math.hypot(o.w,o.d)/2:r;
  if(!okProp(x,z,rr,o.ign||[]))return null;
  const e=reg('decal',x,z,rr,{gap:0,deco:true}),H=.6,top=new THREE.MeshLambertMaterial({map:groundTex(kind),color:0xc8c8c8}),side=mat(o.side??0x6fc43a);
  const geo=o.w?new THREE.BoxGeometry(w,H,d):new THREE.CylinderGeometry(r,r+.25,H,28);
  const m=new THREE.Mesh(geo,o.w?[side,side,top,side,side,side]:[side,top,side]);
  m.position.set(x,-.2,z);m.rotation.y=o.ry||0;m.receiveShadow=true;m.userData.flat=1;if(o.w&&o.rot)m.rotation.y=o.rot;
  if(!o.w){const u=top.map;u.repeat.set(1,1)}
  worldG.add(m);e.g=m;return e;
}
/* コースぞいの飾り：芝生の街区だけ。コースの外側（輪の外・本線の両側）に、木・花壇・植え込みを間をあけて置く。
   置けない所（建物・川・舗装の上）は okProp がはじくので、何も起きない */
const DECOR_SKIP=new Set(['shop','plaza','ridge','leisure']);
function ribbonDecor(){
  const kinds=['round','sakura','round','pine','autumn'];let n=0,k=0;
  for(const pre in RIB.chains){const ch=RIB.chains[pre].slice(1,-1).filter(id=>POS[id]);
    ch.forEach((id,i)=>{
      if(i%2!==(pre==='main'?1:0))return;
      const p=POS[id],h=HEAD[id];if(!h||DECOR_SKIP.has(districtAt(p.x,p.z).id))return;
      k++;const t=k%5,first=k%2?1:-1;
      for(const d of [3.9,4.6,5.4])for(const sd of [first,-first]){
        const x=p.x-h.z*sd*d,z=p.z+h.x*sd*d;let e=null;
        if(t===0||t===3)e=prop('tree',x,z,1.5,()=>tree(x,z,kinds[(k>>1)%kinds.length],.75+.05*(k%4)),[],true);
        else if(t===1)e=prop('bed',x,z,1.3,()=>propFlowerbed(x,z,2.2,Math.atan2(h.x,h.z)+1.5708),[],true);
        else e=prop('bush',x,z,.9,()=>propBush(x,z,.9+.1*(k%3)),[],true);
        if(e){n++;return}
      }
    })}
  // 輪の内側（コースにかこまれた芝生）：真ん中に木、まわりに花壇と植え込み
  for(const pre in RIB.chains){if(pre==='main')continue;
    const poly=RIB.chains[pre].map(id=>[POS[id].x,POS[id].z]);if(DECOR_SKIP.has(districtAt(poly[4][0],poly[4][1]).id))continue;
    let cx=0,cz=0;poly.forEach(q=>{cx+=q[0];cz+=q[1]});cx/=poly.length;cz/=poly.length;
    const inside=(x,z)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
    let m=0;
    for(const [dx,dz,t] of [[0,0,0],[2.6,0,1],[-2.6,0,2],[0,2.6,1],[0,-2.6,2],[1.8,1.8,2],[-1.8,-1.8,1],[3.6,0,2],[-3.6,0,1]]){
      const x=cx+dx,z=cz+dz;if(!inside(x,z)||m>=5)continue;let e=null;
      if(t===0)e=prop('tree',x,z,1.5,()=>tree(x,z,kinds[(m+k)%kinds.length],.85),[],true);
      else if(t===1)e=prop('bed',x,z,1.2,()=>propFlowerbed(x,z,1.8,m*.9),[],true);
      else e=prop('bush',x,z,.8,()=>propBush(x,z,1,[0xff9ec4,0xffd36b,0xb69cff][m%3]),[],true);
      if(e){m++;n++}
    }
  }
  window.__decorCount=n;
}
function buildProps(){
  paintLandUse();                                            // まず地面の絵（街区の舗装・広場・芝生）を描く
  lampsAlong(4,148,9,1);                                     // 街灯：コースに沿って決まった間隔でだけ
  ribbonDecor();                                             // コースぞいの木・花壇・植え込み（画像のような、かわいい帯の縁どり）
  // 木は意味のある場所だけ：高級住宅街の庭・温泉の森・川ぞい・丘のふもと（ランダムなばらまきはしない）
  grove('pine',-45,-47,4,4.5,1,1.3);grove('round',20,-52,4,5,.95,1.2);grove('autumn',2,-52,4,5,.95,1.2);
  grove('autumn',77,-34,3,3,.9,1.1);grove('sakura',48,-40,3,3.5,.9,1.15);
  grove('round',-72,9,3,3,.95,1.2);grove('sakura',-40,-12,3,3,.95,1.2);
}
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
// ===== 3D ワールド（後半）：背景・ルーレット・銀行・車・人形・お札・カメラ =====
const BANK_POS=new V3(-19,0,-8),ROUL_POS=new V3(0,0,-8);
const POLICE_POS=new V3(19,0,-14),JAIL_POS=new V3(19,0,-2),PATROL_HOME=new V3(11,0,-14),JAIL_GATE=new V3(12,0,-2);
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
const coastZ=x=>63+2.4*Math.sin(x*.045)+1.3*Math.sin(x*.11+1.3);          // 陸と砂浜の境目
const seaZ=x=>coastZ(x)+12+1.2*Math.sin(x*.07+2);                          // 砂浜と海の境目
const zoneAt=(x,z)=>z>seaZ(x)?'sea':z>coastZ(x)?'sand':'land';
const RIVER={w:6,pts:[],curve:null,src:null,bridge:[],half:4};
function buildRiverPath(){                                                 // 川：北東の池 → マス95の橋 → 東の海へ（橋は1本だけ）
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
  // 置いてはいけない場所を先に予約（中央の施設・ゴールの門）
  reg('roulette',ROUL_POS.x,ROUL_POS.z,8.4,{res:true});reg('bank',BANK_POS.x,BANK_POS.z,6.6,{res:true});
  reg('police',POLICE_POS.x,POLICE_POS.z,5.9,{res:true});reg('jail',JAIL_POS.x,JAIL_POS.z,5.9,{res:true});
  reg('patrol',PATROL_HOME.x,PATROL_HOME.z,1.6,{res:true});reg('gate',POS[150].x,POS[150].z,5,{res:true});reg('gate',POS[1].x,POS[1].z,5.2,{res:true});
  reg('pond',RIVER.src.x,RIVER.src.z,5.4,{res:true});
  weddingSpots();                                                          // 結婚式場・役所の場所を先に確保（木や建物がよける）
  // 地面・海・川・橋は buildIsland() がつくる
  buildLotterySites();                                                     // 宝くじ売り場・抽選会場（マスのとなり）
  const R=(a,b)=>a+Math.random()*(b-a);
  buildAreas();                                                            // エリアごとの街並み（areas.js）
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
  try{buildWaterDecor();buildFill();buildFoam();buildPier();buildStalls();buildBirds()}catch(e){console.error('decor',e)}
  {const p=POS[1],h=HEAD[1],g=new THREE.Group();g.position.copy(p);g.userData.lifted=1;g.rotation.y=Math.atan2(-h.z,h.x);worldG.add(g);glbSwap(g,'start_gate',{s:.85,ry:-Math.PI/2})}   // スタートのゲート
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
  await anim(500,k=>{c.g.position.y=.3+Math.abs(Math.sin(k*Math.PI*2))*.25});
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
const lookOf=c=>c?{color:c.cloth,gender:c.gender,skin:c.skin,hair:c.hair,style:c.style}:{};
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
function makeDoll(o){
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
    if(up){const a=mesh(G_('darm',()=>new THREE.CylinderGeometry(.028,.032,.17,8)),mat(body,90),.01,.39,sd*(.17+w),g);a.rotation.x=sd*.55;
      mesh(G_('dhand',()=>new THREE.SphereGeometry(.033,8,6)),mat(skin,60),.01,.475,sd*(.22+w),g);return}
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
function makePet(scale=1,col=0xb5763a,species='dog'){
  const g=new THREE.Group();
  mesh(new THREE.SphereGeometry(.13,10,8),mat(col,60),0,.13,0,g).scale.set(1.3,.9,.9);
  mesh(new THREE.SphereGeometry(.09,10,8),mat(col,60),.16,.24,0,g);
  const dark=0x2a2a2a;
  if(species==='cat'){
    [-.055,.055].forEach(z=>{const e=mesh(new THREE.ConeGeometry(.04,.1,4),mat(col,60),.15,.34,z,g);e.rotation.x=z>0?-.2:.2});
    [-.05,.05].forEach(z=>mesh(new THREE.SphereGeometry(.014,6,6),mat(0x58c46a),.235,.26,z*.7,g));
    mesh(new THREE.SphereGeometry(.012,6,6),mat(0xff8aa0),.25,.235,0,g);
    const t=mesh(new THREE.CylinderGeometry(.014,.014,.26,5),mat(col,60),-.2,.3,0,g);t.rotation.z=.35;      // 長いしっぽ
  }else{
    [-.07,.07].forEach(z=>{const e=mesh(new THREE.SphereGeometry(.04,8,6),mat(col,60),.13,.27,z,g);e.scale.set(.6,1.3,.6)});   // たれ耳
    mesh(new THREE.SphereGeometry(.045,8,6),mat(0xf6efe0,60),.23,.22,0,g);
    mesh(new THREE.SphereGeometry(.015,6,6),mat(dark),.27,.23,0,g);
    [-.04,.04].forEach(z=>mesh(new THREE.SphereGeometry(.013,6,6),mat(dark),.24,.27,z,g));
    mesh(new THREE.CylinderGeometry(.015,.015,.14,5),mat(col,60),-.17,.22,0,g).rotation.z=.9;
  }
  g.scale.setScalar(scale);return g;
}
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
function tube(v,a,b,r,col){                 // x-y 平面の2点を結ぶ棒
  const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
  const m=mesh(new THREE.CylinderGeometry(r,r,len,6),mat(col,90),(a[0]+b[0])/2,(a[1]+b[1])/2,a[2]||0,v);m.rotation.z=Math.atan2(dy,dx)-Math.PI/2;return m;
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
function buildStroller(color){                // ベビーカー（0〜4歳）
  const v=new THREE.Group();v.wheels=[];
  mesh(new THREE.BoxGeometry(.62,.1,.46),mat(color,90),0,.38,0,v);
  mesh(new THREE.BoxGeometry(.08,.34,.46),mat(color,90),-.26,.58,0,v);
  const canopy=mesh(new THREE.SphereGeometry(.34,12,8,0,Math.PI*2,0,Math.PI/2),mat(0xffffff,80),-.06,.62,0,v);canopy.scale.set(1,.85,1.2);
  [-.2,.2].forEach(z=>tube(v,[-.3,.45,z],[-.55,.82,z],.025,0xdddddd));
  const bar=mesh(new THREE.CylinderGeometry(.03,.03,.5,8),mat(0xdddddd,90),-.55,.82,0,v);bar.rotation.x=Math.PI/2;
  [-.2,.2].forEach(z=>{tube(v,[.2,.36,z],[.28,.12,z],.022,0xcccccc);tube(v,[-.2,.38,z],[-.28,.15,z],.022,0xcccccc)});
  [[.28,.1,.26,.1],[.28,.1,-.26,.1],[-.28,.14,.28,.14],[-.28,.14,-.28,.14]].forEach(a=>addWheel(v,a[0],a[1],a[2],a[3],.07));
  return v;
}
function buildBike(color){                    // 自転車（5〜17歳）
  const v=new THREE.Group();v.wheels=[];
  addWheel(v,.55,.3,0,.3,.05);addWheel(v,-.55,.3,0,.3,.05);
  const f=color;
  tube(v,[-.55,.3],[-.05,.3],.025,f);tube(v,[-.05,.3],[-.22,.66],.025,f);tube(v,[-.55,.3],[-.22,.66],.025,f);
  tube(v,[-.05,.3],[.4,.62],.025,f);tube(v,[-.22,.66],[.4,.62],.025,f);tube(v,[.4,.62],[.55,.3],.025,0xcccccc);
  const hb=mesh(new THREE.CylinderGeometry(.025,.025,.5,6),mat(0x222222,60),.42,.72,0,v);hb.rotation.x=Math.PI/2;
  mesh(new THREE.BoxGeometry(.26,.05,.14),mat(0x222222,40),-.24,.69,0,v);
  mesh(new THREE.BoxGeometry(.24,.14,.3),mat(0xb98550,40),.62,.52,0,v);          // 前かご
  return v;
}
function buildChair(color){                   // 車椅子（70歳〜・免許返納）
  const v=new THREE.Group();v.wheels=[];
  mesh(new THREE.BoxGeometry(1.5,.05,.8),mat(0x8d8d99,40),0,.04,0,v);            // 家族が立つ台
  mesh(new THREE.BoxGeometry(.5,.07,.5),mat(color,90),0,.36,0,v);
  mesh(new THREE.BoxGeometry(.07,.46,.5),mat(color,90),-.25,.6,0,v);
  [-.27,.27].forEach(z=>{mesh(new THREE.BoxGeometry(.4,.05,.05),mat(0x333344,60),0,.52,z,v);tube(v,[-.36,.8,z*.9],[-.5,.98,z*.9],.025,0x333344)});
  mesh(new THREE.BoxGeometry(.2,.04,.4),mat(0x333344,60),.34,.2,0,v);
  [-.3,.3].forEach(z=>addWheel(v,-.08,.34,z,.3,.05));
  [-.2,.2].forEach(z=>addWheel(v,.3,.1,z,.08,.05));
  return v;
}
function buildEChair(color){                  // 電動車椅子：バッテリーとジョイスティックつき
  const v=new THREE.Group();v.wheels=[];
  mesh(new THREE.BoxGeometry(1.5,.05,.8),mat(0x8d8d99,40),0,.04,0,v);
  mesh(new THREE.BoxGeometry(.56,.2,.46),mat(0x333344,60),0,.22,0,v);                 // バッテリー
  mesh(new THREE.BoxGeometry(.54,.08,.5),mat(color,90),0,.4,0,v);
  mesh(new THREE.BoxGeometry(.08,.5,.5),mat(color,90),-.26,.66,0,v);
  [-.28,.28].forEach(z=>mesh(new THREE.BoxGeometry(.44,.05,.06),mat(0x333344,60),0,.56,z,v));
  mesh(new THREE.CylinderGeometry(.025,.025,.14,6),mat(0x222222,60),.2,.62,.28,v);mesh(new THREE.SphereGeometry(.04,8,6),mat(0xff4d5a,90),.2,.7,.28,v);   // ジョイスティック
  mesh(new THREE.BoxGeometry(.2,.04,.4),mat(0x333344,60),.38,.22,0,v);
  [-.3,.3].forEach(z=>addWheel(v,-.1,.22,z,.22,.08));
  [-.22,.22].forEach(z=>addWheel(v,.32,.12,z,.12,.06));
  return v;
}
function buildScooter(color){                 // シニアカー：ハンドル・かご・屋根つきの4輪
  const v=new THREE.Group();v.wheels=[];
  mesh(new THREE.BoxGeometry(1.5,.05,.8),mat(0x8d8d99,40),0,.04,0,v);
  mesh(new THREE.BoxGeometry(.9,.1,.5),mat(color,100),0,.2,0,v);                      // 床
  mesh(new THREE.BoxGeometry(.36,.2,.46),mat(0x333344,60),-.36,.3,0,v);               // 後ろのバッテリー
  mesh(new THREE.CylinderGeometry(.04,.04,.3,8),mat(0xdddddd,90),0,.4,0,v);           // シートの支柱
  mesh(new THREE.BoxGeometry(.42,.08,.42),mat(0xf4efe0,60),-.02,.56,0,v);              // シート
  mesh(new THREE.BoxGeometry(.08,.46,.42),mat(0xf4efe0,60),-.24,.8,0,v);               // 背もたれ
  mesh(new THREE.CylinderGeometry(.04,.04,.6,8),mat(0xdddddd,90),.32,.5,0,v);         // ハンドルの柱
  const hb=mesh(new THREE.CylinderGeometry(.03,.03,.5,8),mat(0x222222,60),.28,.82,0,v);hb.rotation.x=Math.PI/2;
  mesh(new THREE.BoxGeometry(.26,.16,.34),mat(0xb98550,40),.46,.4,0,v);                // かご
  [[.34,.12,.24],[.34,.12,-.24],[-.34,.12,.26],[-.34,.12,-.26]].forEach(a=>addWheel(v,a[0],a[1],a[2],.12,.07));
  return v;
}
const buildOldVeh=(t,color)=>t==='scooter'?buildScooter(color):t==='echair'?buildEChair(color):buildChair(color);
const OLD_SEAT_Y={chair:.4,echair:.44,scooter:.6};
function makeCar(p){
  const g=new THREE.Group(),car={g,p,wheels:[],styleSig:'',target:new V3(),anim:false,heading:0,vehicles:{}};
  car.vehicles.car=buildCarModel(p.color);car.vehicles.wcar=buildWeddingCar();car.vehicles.stroller=buildStroller(p.color);car.vehicles.bike=buildBike(p.color);car.vehicles.chair=buildChair(p.color);car.vehicles.echair=buildEChair(p.color);car.vehicles.scooter=buildScooter(p.color);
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
  g.position.copy(POS[p.pos]).setY(POS[p.pos].y+.3);car.target.copy(g.position);
  cars[p.id]=car;worldG.add(g);refreshCar(p);return car;
}
// 乗り物ごとの席（[x,z,y補正]）と座面の高さ
const SEAT_SETS={
  car:{y:.49,slots:SEATS.map(s=>[s[0],s[1],0])},
  stroller:{y:.43,slots:[[.0,0,0]]},
  bike:{y:.72,slots:[[-.24,0,0],[.62,0,-.2]]},
  chair:{y:.4,slots:[[-.02,0,0],[-.5,-.18,-.34],[-.5,.18,-.34],[.4,-.28,-.34],[.4,.28,-.34],[.1,-.34,-.34]]},
  echair:{y:.44,slots:[[-.02,0,0],[-.5,-.18,-.38],[-.5,.18,-.38],[.4,-.28,-.38],[.4,.28,-.38],[.1,-.34,-.38]]},
  scooter:{y:.6,slots:[[-.02,0,0],[-.5,-.18,-.56],[-.5,.18,-.56],[.45,-.28,-.56],[.45,.28,-.56],[.1,-.34,-.56]]}
};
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
  const sig=[st,ex,p.weddingCar>0,p.inJail,old,p.skin,p.hair,p.style,p.oldVeh,p.jobRank,p.jobless>0,p.cloth,p.gender,p.job&&p.job.n,p.spouse,p.spouseInfo&&p.spouseInfo.inc,p.spouseInfo&&p.spouseInfo.cloth+p.spouseInfo.gender+p.spouseInfo.hair+p.spouseInfo.style,p.loverInfo&&p.loverInfo.cloth+p.loverInfo.gender,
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
    if(e.k==='driver')d=makeDoll({...lookOf(p),...(p.inJail?{color:0xff8a1f,prison:true}:{}),old,sad:ex==='sad',joy:ex==='joy',job:p.job&&!p.retired&&!p.jobless&&!p.inJail&&st!=='stroller'&&st!=='bike'?p.job.n:null,rank:p.jobRank,scale:st==='stroller'?.6:st==='bike'?.85:.95});
    else if(e.k==='spouse'){const sp=p.spouseInfo;d=makeDoll({color:0xff8fb5,gender:p.gender==='f'?'m':'f',...lookOf(sp),old,scale:.9});mesh(new THREE.TorusGeometry(.03,.01,5,10),mat(0xffd23f,120),.1,.2,.0,d)}
    else if(e.k==='lover'){const lv=p.loverInfo;d=makeDoll({color:0xffb6cf,gender:p.gender==='f'?'m':'f',...lookOf(lv),scale:.88})}
    else if(e.k==='kid')d=makeDoll({color:e.kid?e.kid.cloth:KID_COL[e.i%5],gender:e.kid?e.kid.gender:(e.i%2?'f':'m'),skin:p.skin,hair:e.kid&&e.kid.hair,scale:.7});
    else if(e.k==='grand')d=makeDoll({color:KID_COL[(e.i+2)%5],gender:e.i%2?'m':'f',scale:.55});
    else d=makePet(.9,e.pt?e.pt.col:0xb5763a,e.pt?e.pt.species:'dog');
    const sl=set.slots[i];d.position.set(sl[0],sl[2],sl[1]);d.userData.ph=Math.random()*6;car.seatG.add(d);
  });
  if(mateRides){
    const sp=p.spouseInfo,inc=sp?sp.inc:2,mt=inc>=3?'scooter':inc===2?'echair':'chair';
    const mv=buildOldVeh(mt,sp?sp.cloth:0xff8fb5);mv.scale.setScalar(.9);car.mateG.add(mv);
    const d=makeDoll({color:0xff8fb5,gender:'f',...lookOf(sp),old,scale:.9});d.position.set(-.02,OLD_SEAT_Y[mt]*.9,0);d.userData.ph=1;car.mateG.add(d);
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
function cheer(p){const c=cars[p.id];if(!c)return;anim(700,k=>c.seatG.children.forEach((d,i)=>{d.position.y=Math.abs(Math.sin(k*Math.PI*2+i*.4))*.28*(1-k*.4)}))}   // ジャンプして喜ぶ
function sad(p){const c=cars[p.id];if(!c)return;anim(800,k=>c.seatG.children.forEach(d=>{d.rotation.y=Math.sin(k*Math.PI*5)*.6*(1-k)}))}                  // 首を振ってがっかり
function layoutAll(){
  const by={};G.players.filter(p=>!p.inJail&&!inHeaven(p)).forEach(p=>{(by[p.pos]=by[p.pos]||[]).push(p)});
  G.players.filter(inHeaven).forEach(p=>{const c=cars[p.id];if(!c)return;c.target.copy(heavenSpot(p));c.heading=-Math.PI/2+(mulberry32(p.id*31+5)()-.5)*1.6});
  G.players.filter(p=>p.inJail).forEach((p,i)=>{const c=cars[p.id];if(!c)return;const o=JAIL_OFF[i%6];c.target.set(JAIL_POS.x+o[0],worldY(JAIL_POS.x+o[0],JAIL_POS.z+o[1])+.3,JAIL_POS.z+o[1]);c.heading=0});
  for(const k in by){
    const arr=by[k],n=arr.length;
    arr.forEach((p,i)=>{
      const c=cars[p.id];if(!c)return;
      const a=n>1?(i/n)*Math.PI*2+Math.PI/4:0,r=n>1?(n>3?.95:.7):0,base=POS[k];
      c.target.set(base.x+Math.cos(a)*r,base.y+.3,base.z+Math.sin(a)*r);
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
    car.g.position.lerpVectors(a,b,k).y=.3+Math.sin(k*Math.PI)*.35;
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
    const sp=nearSpot(-14,-30,r,{kind:'mansion'},45)||landSpot(shuffle([1,2,0,4]),0,r,8,20,{kind:'mansion'});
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
  const gy=worldY(sp.x,sp.z);g.position.set(sp.x,gy,sp.z);g.rotation.y=sp.rot;worldG.add(g);g.updateMatrixWorld(true);if(sp.e)sp.e.g=g;if(quiet)return;g.scale.set(.001,.001,.001);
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
  const lk=p?[p.skin,p.hair,p.style].join('.'):'';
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
    const d=makeDoll({...lookOf(av),scale:1.7});d.position.set(.25,.49,-.1);g.add(d);
    g.rotation.y=-.35;prevScene.add(g);
    prevR.setClearColor(0x000000,0);prevR.render(prevScene,prevCam);prevScene.remove(g);
    return prevR.domElement.toDataURL('image/png');
  }catch(e){return ''}
}

function portraitPet(pt){
  const k='pet|'+pt.species+'|'+pt.col;if(portCache[k])return portCache[k];
  try{
    if(!portR){portraitInit()}
    const d=makePet(2.7,pt.col,pt.species);d.rotation.y=-.7;d.position.set(-.1,-.02,0);portScene.add(d);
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
  const k='bust|'+[c.cloth,c.gender,c.skin,c.hair,c.style,c.old?1:0].join('|');if(portCache[k])return portCache[k];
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
  [[2,9,0,-28],[0,14,21,-32],[1,11.5,-30,-31]].forEach(([gr,R,cx,cz])=>{const r=R*WS,sp=nearSpot(cx,cz,r,{kind:'wedding'},45);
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
// ===== 3D ワールド（仕上げ）：カメラ・操作・描画ループ =====
const Cam={az:.6,el:.95,dist:130,tgt:new V3(),userAz:.6,userEl:.95,userDist:24,rouletteView:false,introUntil:0,followObj:null,followDist:null,followEl:null,shake:0,is2D:false,H:80,zoom2:1,pan:new V3(),title:true,focus:null};
const QLOW=Math.min(innerWidth,innerHeight)<700||(navigator.hardwareConcurrency||8)<=4;   // スマホなど：品質を落とす
const FOG_N=360,FOG_F=1150,linCol=h=>new THREE.Color(h).convertSRGBToLinear();
let last=performance.now(),tAcc=0,skyCol=new THREE.Color(SKY[0]);

function initWorld(){
  const el=$('#stage');
  renderer=new THREE.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,QLOW?1.5:2));              // 端末に応じて解像度を落とす
  renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.98;
  renderer.setSize(innerWidth,innerHeight);el.appendChild(renderer.domElement);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=QLOW?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;          // やわらかい影
  scene=new THREE.Scene();scene.background=linCol(SKY[0]);scene.fog=new THREE.Fog(linCol(SKY[0]),FOG_N,FOG_F);skyCol.copy(scene.background);
  camP=new THREE.PerspectiveCamera(45,innerWidth/innerHeight,.5,2200);
  camO=new THREE.OrthographicCamera(-1,1,1,-1,1,800);
  hemi=new THREE.HemisphereLight(0xf4f8ff,0x9cc27c,.5);scene.add(hemi);
  sun=new THREE.DirectionalLight(0xfff1d6,1.12);sun.position.set(70,90,38);scene.add(sun);scene.add(sun.target);
  {const dusk=new THREE.PointLight(0xff8a3c,3.2,60,1.2);dusk.position.set(-62,12,-32);scene.add(dusk);window.__dusk=dusk}   // 老後エリアだけ、夕焼けのあたたかい光

  sun.castShadow=true;const sm=QLOW?1024:2048;sun.shadow.mapSize.set(sm,sm);
  const sc=sun.shadow.camera;sc.left=-46;sc.right=46;sc.top=46;sc.bottom=-46;sc.near=1;sc.far=220;sc.updateProjectionMatrix();sun.shadow.bias=-.0012;sun.shadow.normalBias=.04;
  scene.add(new THREE.AmbientLight(0xffffff,.06));
  buildSky();
  glbPreload();
  withSeed(WORLD_SEED,()=>{buildPath();islandInit();buildTiles();buildScenery();buildCenter();buildIsland()});scene.add(worldG);   // 固定シード：毎回同じマップ
  roundify(worldG);worldG.updateMatrixWorld(true);window.__worldCheck=checkWorld();
  worldG.updateMatrixWorld(true);occ.forEach(o=>{o.box=new THREE.Box3().setFromObject(o.g).expandByScalar(.5);o.hid=false});
  fitOrtho();
  addEventListener('resize',onResize);
  bindInput(renderer.domElement);
  setInterval(update,16);setInterval(markShadows,700);markShadows();
  let lastF=performance.now();const fts=[];
  const loop=()=>{
    const now=performance.now();
    if(Shadow.on&&!Shadow.checked&&!Cam.title&&!document.hidden){                             // 重い端末では影を自動でオフにする
      fts.push(now-lastF);
      if(fts.length>=150){const a=fts.slice(30).sort((x,y)=>x-y),med=a[Math.floor(a.length/2)];Shadow.checked=true;if(med>36)setShadows(false)}
    }
    lastF=now;
    renderer.render(scene,Cam.is2D?camO:camP);requestAnimationFrame(loop)};loop();
}
function aspect(){return innerWidth/Math.max(1,innerHeight)}
function fitOrtho(){
  const a=aspect(),H=Cam.H/Cam.zoom2;
  camO.left=-H*a;camO.right=H*a;camO.top=H;camO.bottom=-H;camO.updateProjectionMatrix();
}
function fitH(){return Math.max(64,118/aspect())}
function onResize(){
  renderer.setSize(innerWidth,innerHeight);camP.aspect=aspect();camP.updateProjectionMatrix();Cam.H=fitH();fitOrtho();
}
Cam.set2D=on=>{scene.fog.near=on?9e4:FOG_N;scene.fog.far=on?1e5:FOG_F;if(skyDome)skyDome.visible=!on;      // 2D表示では霧とかすみを切る
  Cam.is2D=on;Cam.H=fitH();Cam.zoom2=1;Cam.pan.set(0,0,0);fitOrtho()};

/* ---------- 操作：ドラッグ回転・ホイール／ピンチでズーム（タッチ対応） ---------- */
function bindInput(c){
  const ptrs=new Map();let pinch=0;
  c.addEventListener('pointerdown',e=>{c.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});if(ptrs.size===2){const[a,b]=[...ptrs.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y)}Sound.resume()});
  c.addEventListener('pointermove',e=>{
    const p=ptrs.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
    if(ptrs.size===2){
      const[a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)zoomBy(pinch/d);pinch=d;
    }else if(ptrs.size===1){
      if(Cam.is2D){const s=2*(Cam.H/Cam.zoom2)/innerHeight;Cam.pan.x-=dx*s;Cam.pan.z-=dy*s}
      else{Cam.userAz-=dx*.006;Cam.userEl=clamp(Cam.userEl+dy*.005,.2,1.45)}
    }
  });
  const up=e=>{ptrs.delete(e.pointerId);pinch=0};
  c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  c.addEventListener('wheel',e=>{e.preventDefault();zoomBy(Math.exp(e.deltaY*.0012))},{passive:false});
}
function zoomBy(f){
  if(Cam.is2D){Cam.zoom2=clamp(Cam.zoom2/f,.5,5);fitOrtho()}
  else Cam.userDist=clamp(Cam.userDist*f,8,280);
}

/* ---------- 毎フレーム更新（setIntervalで駆動） ---------- */
const angDiff=(a,b)=>((b-a+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
function update(){
  const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;tAcc+=dt;
  updateTweens();
  const cur=G.players[G.cur];
  for(const id in cars){
    const c=cars[id];
    if(!c.anim){c.g.position.lerp(c.target,1-Math.exp(-dt*7));c.g.rotation.y+=angDiff(c.g.rotation.y,c.heading)*(1-Math.exp(-dt*6))}
    c.ring.visible=!c.p.finished&&cur===c.p&&!Cam.title;c.ring.scale.setScalar(1+Math.sin(tAcc*5)*.06);
    const s=(c.baseScale||1)*(Cam.is2D?1.9:1);c.g.scale.setScalar(s);
    c.seatG.children.forEach(d=>{if(!tweens.length)d.position.y=Math.abs(Math.sin(tAcc*2+(d.userData.ph||0)))*.015});
  }
  if(window.islandTick)islandTick(tAcc);glbTick(dt);
  sway.forEach(g=>{g.rotation.z=Math.sin(tAcc*1.2+g.userData.ph)*.03});
  birdsTick(dt,performance.now()/1000);clouds.forEach(c=>{c.visible=!Cam.is2D;c.position.x+=c.userData.sp*dt;if(c.position.x>270)c.position.x=-270});
  if(bankCoin)bankCoin.rotation.z+=dt*1.5;
  updateRoulette(dt);updatePolice(dt);updateThugs(dt);updateLottery(dt);
  if(bankDoor)bankDoor.position.y=performance.now()<bankOpenT?4.4:1.9;
  for(const id in TILE){const f=TILE[id];if(f.sq.c==='gold'){const fl=f.g.children.find(o=>o.userData.flag);if(fl)fl.rotation.y=Math.sin(tAcc*3)*.3}}
  for(let i=confetti.length-1;i>=0;i--){
    const f=confetti[i];f.life+=dt;f.v.y-=12*dt;f.m.position.addScaledVector(f.v,dt);f.m.rotation.x+=f.rs.x*dt;f.m.rotation.y+=f.rs.y*dt;
    if(f.life>1.8||f.m.position.y<0){scene.remove(f.m);confetti.splice(i,1)}
  }
  if(Cam.peek&&(Cam.rouletteView||performance.now()<Cam.introUntil||performance.now()>Cam.peek.until||G.over))V.peekEnd();   // ルーレットや番のはじまりでは、自動でもどる
  updateCamera(dt,cur);
  updateOcclusion();
}
let sTgt=new V3(),sAz=.6,sEl=.95,sDist=250;
function updateCamera(dt,cur){
  const k=1-Math.exp(-dt*(Cam.title?2:Cam.followObj?9:4.5));
  let tgt,az,el,dist;
  if(Cam.title){Cam.userAz+=dt*.1;tgt=new V3(0,0,-10);az=Cam.userAz;el=.66;dist=250}
  else if(Cam.is2D){
    camO.position.set(Cam.pan.x,300,Cam.pan.z);camO.up.set(0,0,-1);camO.lookAt(Cam.pan.x,0,Cam.pan.z);return;
  }else if(Cam.island){tgt=new V3(0,0,-10);az=Cam.userAz;el=Cam.userEl;dist=Cam.userDist}      // 島ぜんたいを見わたす（ドラッグで回す・ホイールでズーム）
  else if(Cam.peek&&cars[Cam.peek.id]){                                   // とびカメラ：ほかの人（自分も）の表情・現在地をのぞく
    const c=cars[Cam.peek.id],ry=c.g.rotation.y,fx=Math.cos(ry),fz=-Math.sin(ry);
    if(Cam.peek.mode==='face'){tgt=c.g.position.clone().add(new V3(0,c.heaven?1.25:.95,0));az=Math.atan2(fx,fz)+.3;el=.18;dist=c.heaven?6:5}
    else{tgt=c.g.position.clone();az=Cam.userAz;el=1.0;dist=22}
  }else if(Cam.rouletteView){tgt=new V3(0,6.2,1.0);az=0;el=1.42;dist=Math.max(15.5,14/aspect())}   // 真上から見て、針と止まる目がはっきり見える
  else{
    const c=cur&&cars[cur.id];tgt=Cam.followObj?Cam.followObj.position.clone():(c?c.g.position.clone():new V3());
    az=Cam.userAz;el=Cam.userEl;dist=Cam.userDist;
    if(Cam.followObj){dist=Cam.followDist||Math.max(dist,17);if(Cam.followEl)el=Cam.followEl}          // 走る車を追うときは少し引く／動き出す前はぐっと寄る
    if(performance.now()<Cam.introUntil){dist=Math.min(dist,9.5);el=.72}      // ターン開始：その人にぐっとズーム
  }
  sTgt.lerp(tgt,k);sAz+=angDiff(sAz,az)*k;sEl+=(el-sEl)*k;sDist+=(dist-sDist)*k;
  camP.position.set(sTgt.x+Math.sin(sAz)*Math.cos(sEl)*sDist,sTgt.y+Math.sin(sEl)*sDist,sTgt.z+Math.cos(sAz)*Math.cos(sEl)*sDist);
  if(Cam.shake>.01){camP.position.x+=(Math.random()-.5)*Cam.shake*.9;camP.position.y+=(Math.random()-.5)*Cam.shake*.6;camP.position.z+=(Math.random()-.5)*Cam.shake*.9;Cam.shake*=Math.exp(-dt*5)}
  camP.lookAt(sTgt);
  sun.target.position.copy(sTgt);sun.position.set(sTgt.x+34,sTgt.y+70,sTgt.z+22);       // 影は、いま見ている場所のまわりに落とす
  if(skyDome)skyDome.position.copy(camP.position);
  // 章ごとの空と光
  const ch=cur&&!Cam.title?chapterOf(cur.pos):0;
  skyCol.lerp(linCol(SKY[ch]),dt*1.2);scene.background.copy(skyCol);scene.fog.color.copy(skyCol);
  sun.color.lerp(new THREE.Color(ch===5&&heavenK<.4?0xffb27a:ch===4?0xffe2b8:0xffffff),dt*1.2);
  updateHeaven(dt,cur);
}
/* ---------- いまの場面を、4:3の写真にする（画面の形に関係なく同じ比率）。cam=撮影位置、heaven=天界（真っ白）で撮る ---------- */
function shot43(o){
  const sz=renderer.getSize(new THREE.Vector2()),pr=renderer.getPixelRatio();
  const keep={fn:scene.fog.near,ff:scene.fog.far,fc:scene.fog.color.clone(),bg:scene.background.clone(),sd:skyDome?skyDome.material.opacity:1,pos:camP.position.clone(),q:camP.quaternion.clone(),asp:camP.aspect};
  try{
    const W=o.w||800,H=o.h||600;renderer.setPixelRatio(1);renderer.setSize(W,H,false);camP.aspect=W/H;
    if(o.heaven){scene.background.set(0xffffff);scene.fog.color.copy(scene.background);scene.fog.near=16;scene.fog.far=58;if(skyDome)skyDome.material.opacity=0}
    if(o.cam){camP.position.set(...o.cam.pos);camP.lookAt(...o.cam.look)}
    camP.updateProjectionMatrix();renderer.render(scene,camP);
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.getContext('2d').drawImage(renderer.domElement,0,0);
    return cv;
  }finally{
    scene.fog.near=keep.fn;scene.fog.far=keep.ff;scene.fog.color.copy(keep.fc);scene.background.copy(keep.bg);if(skyDome)skyDome.material.opacity=keep.sd;
    camP.position.copy(keep.pos);camP.quaternion.copy(keep.q);camP.aspect=keep.asp;camP.updateProjectionMatrix();
    renderer.setPixelRatio(pr);renderer.setSize(sz.x,sz.y,false);
  }
}
let heavenK=0,sunBall;
function heavenOf(p){                                      // 最後の宝くじ抽選会(132)から霧が出はじめ、GOAL(150)で真っ白
  if(Cam.heaven!=null)return Cam.heaven;
  if(!p||Cam.title)return 0;const n=+p.pos;return n>=132?clamp((n-132)/18,0,1):0;
}
function updateHeaven(dt,cur){
  heavenK+=(heavenOf(Cam.peek&&G.players[Cam.peek.id]?G.players[Cam.peek.id]:cur)-heavenK)*Math.min(1,dt*1.1);
  const k=heavenK,e=k*k*(3-2*k),white=new THREE.Color(1,1,1);
  scene.background.lerp(white,e);scene.fog.color.copy(scene.background);
  scene.fog.near=FOG_N+(16-FOG_N)*Math.pow(k,.6);scene.fog.far=FOG_F+(58-FOG_F)*Math.pow(k,.45);
  if(skyDome)skyDome.material.opacity=1-e;
  if(sunBall===undefined)sunBall=worldG.children.find(o=>o.userData&&o.userData.sun)||null;
  if(sunBall)sunBall.visible=k<.35;
  if(heavenMist)heavenMist.material.opacity=Math.min(1,k*1.25);
  hemi.intensity=.34+.22*e;
}
V.focus=p=>{Cam.focus=p};
V.setCamDefault=()=>{Cam.title=false;Cam.userDist=30;Cam.userEl=.88;sDist=240};

/* ---------- 山・ビル・木などが手前にあって見えないときは、その物体だけ非表示にして貫通して見せる ---------- */
const occRay=new THREE.Ray(),occHit=new V3(),occDir=new V3();
function updateOcclusion(){
  const on=!Cam.title&&!Cam.is2D&&G.players.length>0;
  const from=camP.position,to=sTgt;
  occDir.subVectors(to,from);const len=occDir.length();occDir.normalize();occRay.set(from,occDir);
  for(const o of occ){
    if(!o.box)continue;
    let hit=false;
    if(on&&occRay.intersectBox(o.box,occHit)){hit=from.distanceTo(occHit)<len-.8}
    if(hit!==o.hid){o.hid=hit;o.g.visible=!hit}
  }
}

/* ---------- 影（やわらかい影を、見ている場所のまわりに）と空（地平線のかすみ） ---------- */
const Shadow={on:true,checked:false};
function markShadows(){                                   // 新しく増えた物体にも、影を落とす／受ける設定を付ける
  scene.traverse(o=>{
    if(o.isSprite&&o.material)lin(o.material);
    if(!o.isMesh||o.userData.sm)return;o.userData.sm=1;lin(o.material);linGeo(o.geometry);
    const m=Array.isArray(o.material)?o.material[0]:o.material,ok=m&&(m.isMeshPhongMaterial||m.isMeshLambertMaterial)&&!m.transparent;
    o.castShadow=!!ok&&!o.userData.flat;o.receiveShadow=!!ok;
  });
}
function setShadows(on){
  Shadow.on=on;sun.castShadow=on;renderer.shadowMap.enabled=on;
  scene.traverse(o=>{if(o.isMesh&&o.material){o.material.needsUpdate=true;if(o.userData.blob)o.visible=!on}});
}
let skyDome=null;
function buildSky(){                                      // 空のグラデーション：上は空色のまま、地平線に白いかすみ
  const t=canvasTex(8,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.38,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.75)');g.addColorStop(.62,'rgba(255,255,255,.2)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h)});
  skyDome=new THREE.Mesh(new THREE.SphereGeometry(600,24,16),new THREE.MeshBasicMaterial({map:t,side:THREE.BackSide,transparent:true,depthWrite:false,fog:false}));
  skyDome.renderOrder=-1;scene.add(skyDome);
}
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
  Cam.introUntil=performance.now()+1900/SPD;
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
// ===== 予備の経路（中継）：P2Pで直接つながらない人のための、公開MQTTブローカー経由の通信 =====
// ・ホストはルームを作った時点から、複数のブローカーで待ち受ける
// ・参加者は、直接つながらなかったときだけ、つながるブローカーを探してホストに届ける
// ・公開ブローカーは誰でも傍受できるので、参加時にECDHで鍵を交換し、以後の中身はすべてAES-GCMで暗号化する
// ・PeerJSのDataConnectionと同じ使い方（send / on('open'|'data'|'close') / open / close）ができるようにしてある
const RELAY_BROKERS=[
  {url:'wss://public.cloud.shiftr.io:443/mqtt',user:'public',pass:'public'},   // 443番：会社のネットワークでも通りやすい
  {url:'wss://broker.emqx.io:8084/mqtt'},
  {url:'wss://broker.hivemq.com:8884/mqtt'}
];
const RELAY_CHUNK=48000,RELAY_GAP=70,RELAY_PING=5000,RELAY_DEAD=30000;   // 分割は大きめ・送信は間隔をあける（公開サーバーの流量制限に当たらないように）
const rwait=ms=>new Promise(r=>setTimeout(r,ms));
const relayOK=()=>typeof Paho!=='undefined'&&!!(window.crypto&&crypto.subtle);
const rb64=u8=>{let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)};
const rub64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const ECDH={name:'ECDH',namedCurve:'P-256'};
async function relayKeyPair(){const kp=await crypto.subtle.generateKey(ECDH,false,['deriveKey']);return{kp,pub:rb64(new Uint8Array(await crypto.subtle.exportKey('raw',kp.publicKey)))}}
async function relayDerive(kp,peerPub){const pk=await crypto.subtle.importKey('raw',rub64(peerPub),ECDH,false,[]);return crypto.subtle.deriveKey({name:'ECDH',public:pk},kp.privateKey,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
function relayOpenBroker(b,will){                          // ブローカーに接続（つながったら client を返す）
  return new Promise((res,rej)=>{
    let c;try{c=new Paho.Client(b.url,'lr'+Math.random().toString(36).slice(2,12))}catch(e){rej(e);return}
    const o={timeout:7,keepAliveInterval:20,cleanSession:true,mqttVersion:4,onSuccess:()=>res(c),onFailure:e=>rej(e)};
    if(b.user){o.userName=b.user;o.password=b.pass}
    if(will){const m=new Paho.Message(will.payload);m.destinationName=will.topic;m.qos=0;o.willMessage=m}
    try{c.connect(o)}catch(e){rej(e)}
  });
}
class RelayConn{                                            // 1対1の通り道（暗号化・分割・順番の保証・生存確認つき）
  constructor(client,outTopic,cid){this.client=client;this.out=outTopic;this.cid=cid;this.relay=true;this.open=false;this.key=null;this.h={};this.sq=Promise.resolve();this.rq=Promise.resolve();
    this.n=0;this.expect=1;this.parts={};this.seen=Date.now();this.timer=null}
  on(ev,fn){(this.h[ev]=this.h[ev]||[]).push(fn);return this}
  emit(ev,a){(this.h[ev]||[]).forEach(f=>{try{f(a)}catch(e){console.warn('relay handler',e)}})}
  raw(o){o.cid=this.cid;try{const m=new Paho.Message(JSON.stringify(o));m.destinationName=this.out;m.qos=1;this.client.send(m)}catch(e){this._close()}}
  ready(key){this.key=key;this.open=true;this.seen=Date.now();
    this.timer=setInterval(()=>{if(!this.open)return;this.raw({k:'p'});if(Date.now()-this.seen>RELAY_DEAD)this._close()},RELAY_PING);this.emit('open')}
  send(obj){if(!this.open)return;                           // 暗号化 → 分割して送る（順番を守るため直列に処理）
    this.sq=this.sq.then(async()=>{
      const iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},this.key,new TextEncoder().encode(JSON.stringify(obj))));
      const all=new Uint8Array(12+ct.length);all.set(iv);all.set(ct,12);const s=rb64(all),t=Math.ceil(s.length/RELAY_CHUNK)||1,n=++this.n;
      for(let i=0;i<t;i++){this.raw({k:'m',n,i,t,d:s.slice(i*RELAY_CHUNK,(i+1)*RELAY_CHUNK)});if(t>1)await rwait(RELAY_GAP*2)}                // ふつうの小さな通信は待たない（待つのは分割した大きなデータだけ）
    }).catch(e=>console.warn('relay send',e));
  }
  recv(o){this.seen=Date.now();                             // 受け取り：分割をまとめ、番号順に復号して渡す
    if(o.k==='bye'){this._close();return}
    if(o.k!=='m'||!this.key||o.n<this.expect)return;
    const p=this.parts[o.n]||(this.parts[o.n]={t:o.t,got:0,d:[]});if(p.d[o.i]===undefined){p.d[o.i]=o.d;p.got++}
    this.rq=this.rq.then(async()=>{
      for(;;){const q=this.parts[this.expect];if(!q||q.got<q.t)break;delete this.parts[this.expect];this.expect++;
        const all=rub64(q.d.join('')),pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:all.subarray(0,12)},this.key,all.subarray(12));
        this.emit('data',JSON.parse(new TextDecoder().decode(pt)))}
    }).catch(e=>console.warn('relay recv',e));
  }
  close(){if(this.open)this.raw({k:'bye'});this._close()}
  _close(){if(this.closed)return;this.closed=true;this.open=false;clearInterval(this.timer);this.emit('close')}
}
/* ---------- ホスト：全ブローカーで待ち受ける ---------- */
const RelayHost={clients:[],conns:{}};
function relayHostStart(code,onConn){
  if(!relayOK())return;
  const base=`liferoad1/${code}`;
  RELAY_BROKERS.forEach((b,bi)=>{
    relayOpenBroker(b).then(client=>{
      RelayHost.clients.push(client);
      client.onMessageArrived=async m=>{
        let o;try{o=JSON.parse(m.payloadString)}catch(e){return}
        if(!o||typeof o.cid!=='string'||o.cid.length>40)return;
        const id=bi+':'+o.cid;let rc=RelayHost.conns[id];
        if(o.k==='hello'&&typeof o.pub==='string'){
          if(rc&&!rc.closed)return;                         // 同じ人の重複した呼びかけは無視
          rc=RelayHost.conns[id]=new RelayConn(client,`${base}/c/${o.cid}`,o.cid);
          try{const me=await relayKeyPair(),key=await relayDerive(me.kp,o.pub);rc.raw({k:'welcome',pub:me.pub});onConn(rc);rc.ready(key)}catch(e){console.warn('relay kx',e)}
          return;
        }
        if(rc)rc.recv(o);
      };
      client.onConnectionLost=()=>{Object.keys(RelayHost.conns).forEach(id=>{if(id.startsWith(bi+':'))RelayHost.conns[id]._close()})};
      client.subscribe(`${base}/h`,{qos:1});
    }).catch(e=>console.warn('relay broker unavailable',b.url));
  });
}
/* ---------- 参加者：つながるブローカーを順に試して、ホストに届ける ---------- */
async function relayJoin(code,note){
  if(!relayOK())throw new Error('relay unsupported');
  const base=`liferoad1/${code}`,cid=Math.random().toString(36).slice(2,12)+Date.now().toString(36);
  for(const b of RELAY_BROKERS){
    let client;try{client=await relayOpenBroker(b,{topic:`${base}/h`,payload:JSON.stringify({k:'bye',cid})})}catch(e){continue}
    if(note)note();
    const rc=new RelayConn(client,`${base}/h`,cid),me=await relayKeyPair();
    const ok=await new Promise(res=>{
      const to=setTimeout(()=>res(false),6000);
      client.onMessageArrived=async m=>{let o;try{o=JSON.parse(m.payloadString)}catch(e){return}
        if(o.k==='welcome'&&!rc.key&&typeof o.pub==='string'){clearTimeout(to);try{const key=await relayDerive(me.kp,o.pub);res(key)}catch(e){res(false)}return}
        rc.recv(o)};
      client.onConnectionLost=()=>rc._close();
      client.subscribe(`${base}/c/${cid}`,{qos:1,onSuccess:()=>rc.raw({k:'hello',pub:me.pub}),onFailure:()=>{clearTimeout(to);res(false)}});
    });
    if(ok){rc._key=ok;return rc}                             // ホストがこのブローカーで応えた
    try{client.disconnect()}catch(e){}
  }
  throw new Error('no relay');
}
// ===== オンライン対戦（PeerJS / WebRTC P2P・ルームコード方式）=====
// ホストがゲーム進行（rules.js）をすべて実行し、参加者の画面には「表示イベント」と「状態スナップショット」を配信する。
// 参加者は自分の番の入力（カードの選択・ルーレット・アイテム使用）だけをホストへ送る。
// 直接つなぐとき（P2P）の設定。TURN（中継）を自分で用意できる場合は TURN_SERVERS に足す
//  例：{urls:'turn:xxx.metered.live:443?transport=tcp',username:'…',credential:'…'}
const TURN_SERVERS=[];
const ICE={iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:'stun:global.stun.twilio.com:3478'},{urls:'stun:stun.cloudflare.com:3478'},...TURN_SERVERS]};
const FORCE_RELAY=/[?&]relay=1/.test(location.search);       // テスト用：直接つながず、必ず中継を使う
const NET={on:false,isHost:false,peer:null,code:'',conns:[],slots:[],nSlots:4,myPid:0,rid:1,pend:{},hostConn:null,started:false,name:'あなた'};
NET.send=m=>{if(NET.hostConn&&NET.hostConn.open)NET.hostConn.send(m)};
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
      const rid=NET.rid++;NET.pend[rid]={res,pid:p.id,kind:'spin'};
      sendTo(connOf(p.id),{t:'spinWait',rid,pur:purpose,phase});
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
      NET.pend[rid]={res,pid,kind:'card',pick:o.pick||0};
      NET.conns.forEach(c=>{if(c.pid===pid)sendTo(c,{t:'card',o:clean(o),pid,rid});else sendTo(c,{t:'card',o:{...clean(o),spec:true},pid})});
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
function autoSave(){
  if(!(NET.on&&NET.isHost)||AUTO||!NET.startList)return;
  try{localStorage.setItem(SAVE_KEY,JSON.stringify({v:1,at:Date.now(),list:NET.startList,houseLog,state:saveState()}))}catch(e){console.warn('save',e)}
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
  autoSave();bc({t:'paused',by});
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
    if(NET.started){c.conn.send({t:'full',why:'ゲームはすでに始まっています'});return}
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
  const p=G.players[c.pid];if(!p||p.finished)return;
  p.left=true;p.finished=true;p.settled=true;p.final=assetsOf(p);p.report.push(['退出時の総資産（見込み）',p.final]);
  V.toast(`${p.name} が退出しました`);V.log(`${p.name} が退出`);
  for(const rid in NET.pend){const q=NET.pend[rid];if(q.pid===c.pid)resolvePend(rid,q.pick)}
  V.hud();
}

/* ---------- ロビー ---------- */
const $ol=id=>$('#'+id);
function olMsg(t){$ol('olMsg').textContent=t||''}
const avCache={};
const avThumb=av=>{const k=[av.gender,av.cloth,av.car,av.skin,av.hair,av.style].join('|');return avCache[k]||(avCache[k]=renderAvatar(av))};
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
  for(let t=0;t<6&&!peer;t++){
    code=String(100000+rnd(900000));
    try{peer=await openPeer('liferoad-'+code)}catch(e){if(e.type!=='unavailable-id'){olMsg('サーバーに接続できませんでした：'+(e.type||e.message));return}}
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
  peer.on('error',e=>olMsg('通信エラー：'+(e.type||e.message)));
  showLobby();lobbyUpdate();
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
    NET.conns=NET.conns.filter(c=>c.pid!==undefined);
    startGame(sv.list,sv);return;
  }
  if(humans.length<(NET.test?1:2)||!humans.every(o=>o.s.ready))return;
  TestMode.on=!!NET.test;
  NET.started=true;NET.on=true;
  const list=humans.map(o=>({name:o.s.name,cpu:false,color:o.s.av.car,cloth:o.s.av.cloth,gender:o.s.av.gender,skin:o.s.av.skin,hair:o.s.av.hair,style:o.s.av.style}));
  const byslot={};humans.forEach((o,k)=>byslot[o.i]=k);
  NET.conns.forEach(c=>{if(byslot[c.slot]!==undefined&&c.slot){c.pid=byslot[c.slot];sendTo(c,{t:'start',list,you:c.pid,test:!!NET.test})}else{c.conn.close()}});
  NET.conns=NET.conns.filter(c=>c.pid!==undefined);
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
    conn.on('close',()=>{if(NET.started&&!G.over){cardLocal({head:'接続エラー',color:'#e8454c',title:'ホストとの接続が切れました',text:'ゲームを終了します。',btns:['最初に戻る']},null).then(()=>location.reload())}else if(!NET.started)stop('ホストとの接続が切れました')});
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
function applySnap(m){
  G.cur=m.cur;G.turnNo=m.turn;
  m.p.forEach((d,i)=>{if(G.players[i])Object.assign(G.players[i],d)});
  G.awaiting=m.aw>=0?G.players[m.aw]:null;
  layoutAll();V.hud();
}
function clientRecv(m){
  if(!m||typeof m!=='object')return;
  switch(m.t){
    case 'full':{const why=m.why||'参加できませんでした';if(NET.joinStop)NET.joinStop(why);else{olMsg(why);try{NET.peer.destroy()}catch(e){}}break}
    case 'welcome':showLobby();break;
    case 'lobby':NET.lobby={slots:m.slots,me:m.me};renderLobby(m.slots,m.me,false);break;
    case 'start':{
      NET.on=true;NET.started=true;NET.myPid=m.you;TestMode.on=!!m.test;Sound.resume();
      G.players=m.list.map((o,i)=>newPlayer(i,o.name,o.cpu,o.color,o.cloth,o.gender,o));G.cur=0;G.over=false;
      enterGameUI();if(m.houseLog)rebuildHouses(m.houseLog);V.hud();V.banner(m.resume?'▶ 続きから再開！':'LIFE ROAD スタート！');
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
      const p=G.players[m.pid]||null;
      if(m.rid){cardLocal(m.o,p).then(i=>NET.send({t:'cardAns',rid:m.rid,i}))}
      else cardLocal(m.o,p);
      break}
    case 'cardClose':if(cardCloseFn)cardCloseFn();break;
    case 'spinWait':{
      const p=G.players[NET.myPid];V.waitSpin(p,m.pur,m.phase).then(()=>NET.send({t:'spinGo',rid:m.rid}));break}
    case 'results':G.hist=m.hist||{};V.results();break;
    case 'paused':G.over=true;cardLocal({head:'💾 中断',color:'#3f8cff',title:`${m.by||'ホスト'} がゲームを中断しました`,text:'ホストがセーブしました。続きは、ホストが最初の画面の「続きから」でルームを作ると再開できます。<br><small>同じ名前で入ると、自分の続きを引きつげます</small>',btns:['最初に戻る']},null).then(()=>location.reload());break;
  }
}

/* ---------- タイトル画面のつなぎこみ ---------- */
window.addEventListener('load',()=>{
  $ol('olHost').onclick=()=>{Sound.resume();hostRoom()};
  $ol('olResume').onclick=()=>{const sv=readSave();if(!sv)return;Sound.resume();hostRoom(sv)};
  $ol('olResumeDel').onclick=()=>{if(confirm('セーブを消しますか？'))clearSave();refreshResumeBtn()};
  refreshResumeBtn();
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
// ===== テストモード：確認用パネル（ホストが待機ルームでオンにしたときだけ。全員が使え、押した本人のプレイヤーに作用する） =====
let testBusy=false;
const TEST_JUMPS=[['15','🐾 ペット'],['102','🐾 ペット赤ちゃん'],['31','💗 恋人'],['51','💍 結婚'],['54','👶 出産'],['61','👶 双子'],['70','🏠 家を買う'],
  ['20','🎓 進路(分岐)'],['U12','🎓 卒業→合流'],['W1','💼 就職'],['80','🚀 生き方(分岐)'],['R1','🚀 起業'],['34','📈 株'],['5','🎁 アイテム'],['41','🔄 転職'],
  ['110','🏖 早期退職'],['123','🌍 世界一周'],['136','🌴 退職'],['145','🎰 賭け'],['149','📸 記念写真'],['150','🏁 ゴール'],['26','🎟 宝くじ売り場'],['44','🎊 宝くじ抽選会'],['36','📰 景気ニュース'],['93','📈 株価の変動'],['29','✨ 昇進(ランクアップ)'],['32','🚗 マイカー'],['47','🤝 連帯保証人'],['49','📈 あやしい投資'],['59','🎰 カジノ'],['75','👜 ブランド'],['98','🚀 ベンチャー出資'],['122','🪙 暗号資産'],['U1','🎓 大学の学費'],['86','🔀 コースの分かれ道'],['D1','💎 トレジャー'],['C1','📈 キャリア'],['120','🎰 ギャンブル入口'],['G1','🐎 競馬'],['G8','💥 最後の一発'],['66','💘 婚活'],['142','🧓 80歳の乗り物'],['136','🌴 退職']];
let testPid=null;
const myTestPlayer=()=>G.players[testPid!==null?testPid:NET.myPid];
function testRun(op,a){                                        // 参加者の操作は、ホストに頼んで実行してもらう
  if(NET.on&&!NET.isHost){NET.send({t:'test',op,a});return}
  testExec(op,a,NET.myPid);
}
function testExec(op,a,pid){                                   // ホスト：pid のプレイヤーに対して実行
  if(!TestMode.on||!G.players[pid])return;
  const prev=testPid;testPid=pid;
  try{
    const p=G.players[pid];
    if(op==='jump'&&typeof a==='string'&&a.length<8)testJump(a);
    else if(op==='life'&&typeof a==='string')testLife(a);
    else if(op==='fam'&&typeof a==='string'){testFamily(a);V.hud()}
    else if(op==='roll'&&Number.isInteger(a)&&a>=0&&a<=10){TestMode.roll=a;TestMode.rollPid=a?pid:undefined;V.toast(a?`${p.name}：次の出目を ${a} に固定`:'出目はランダム')}
    else if(op==='money'&&typeof a==='number'&&Math.abs(a)<=1e7){p.cash=Math.max(0,p.cash+a);V.hud()}
    else if(op==='moneyReset'){p.cash=0;V.hud()}
    else if(op==='job'&&typeof a==='string'){returnJob(p.job);const j=JOBS.find(x=>x.n===a);p.job=j?{...j}:null;p.retired=false;V.hud();V.pins(p)}
    else if(op==='item'&&ITEM_BY_CODE[a]){p.items.push({...ITEM_BY_CODE[a]});V.hud()}
    else if(op==='all'&&['col','ins','use'].includes(a)){ITEMS.filter(i=>i.ty===a).forEach(i=>{if(!has(p,i.c))p.items.push({...i})});V.hud()}
  }finally{testPid=prev}
}
function initTestPanel(){
  $('#btnTest').classList.remove('hidden');
  const P=$('#testPanel');
  P.innerHTML=`<div class="th"><span>🧪 テストパネル</span><button id="tpClose" class="alt">×</button></div>
   <div class="tn">ジャンプ・職業・アイテムは「自分の番のルーレット前」に使えます</div>
   <div class="tgrid" style="margin:4px 0"><button id="tpGoal" class="pink">🏁 ゴールまで飛ぶ</button><button id="tpNear" class="gold">⏩ ゴール手前(148)へ</button></div>
   <div class="tsec">マスへジャンプ（そのマスの内容をすぐ実行）</div><div id="tpJump" class="tgrid"></div>
   <div class="trow" style="margin-top:4px"><input id="tpKey" type="text" placeholder="マス番号 例: 95 / U3 / R5"><button id="tpGo" class="gold">行く</button></div>
   <div class="tsec">ルーレットの出目を固定（次の1回だけ）</div><div id="tpRoll" class="tgrid"></div>
   <div class="tsec">お金</div><div id="tpMoney" class="tgrid"></div>
   <div class="tsec">リアルなできごと（必要な家族は自動で付きます）</div><div id="tpLife" class="tgrid"></div>
   <div class="tsec">家族・年齢</div><div id="tpFam" class="tgrid"></div>
   <div class="tsec">職業</div><div class="trow"><select id="tpJob"></select><button id="tpJobBtn" class="gold">変更</button></div>
   <div class="tsec">アイテム</div><div class="trow"><select id="tpItem"></select><button id="tpItemBtn" class="gold">追加</button></div>
   <div class="tgrid" style="margin-top:4px"><button id="tpAllCol" class="green">お宝を全部</button><button id="tpAllIns" class="green">保険を全部</button><button id="tpAllUse" class="green">使い切りを全部</button></div>`;
  $('#tpJump').innerHTML=TEST_JUMPS.map(j=>`<button data-k="${j[0]}">${j[1]}<small> ${j[0]}</small></button>`).join('');
  $('#tpJump').querySelectorAll('button').forEach(b=>b.onclick=()=>testRun('jump',b.dataset.k));
  $('#tpGoal').onclick=()=>testRun('jump','150');$('#tpNear').onclick=()=>testRun('jump','148');
  $('#tpGo').onclick=()=>testRun('jump',$('#tpKey').value.trim().toUpperCase());
  const LIFE_BTNS=[['arrest','🚨逮捕'],['arrestDash','🏃ダッシュ逮捕'],['jobless','失業'],['mateJobless','配偶者失業'],['cheated','浮気された'],['affair','愛人チャンス'],['exposed','愛人バレる'],['divorce','離婚の危機'],['delinquent','子がグレる'],['suspicion','🕵不倫の疑い'],['loverChance','💗恋人チャンス'],['meet','💍結婚チャンス'],['lateLove','🌸熟年の出会い']];
  $('#tpLife').innerHTML=LIFE_BTNS.map(b=>`<button data-k="${b[0]}">${b[1]}</button>`).join('');
  $('#tpLife').querySelectorAll('button').forEach(b=>b.onclick=()=>testRun('life',b.dataset.k));
  $('#tpFam').innerHTML='<button data-f="notes">🕶手形3枚(取り立て屋)</button><button data-f="pay">手形を全部返す</button><button data-f="mate">配偶者を付ける</button><button data-f="kids">子ども2人</button><button data-f="aff">愛人を付ける</button><button data-f="job">職業(医者)</button>';
  $('#tpFam').querySelectorAll('button').forEach(b=>b.onclick=()=>testRun('fam',b.dataset.f));
  $('#tpRoll').innerHTML=[1,2,3,4,5,6,7,8,9,10].map(n=>`<button data-n="${n}">${n}</button>`).join('')+'<button data-n="0" class="alt">ランダム</button>';
  $('#tpRoll').querySelectorAll('button').forEach(b=>b.onclick=()=>testRun('roll',+b.dataset.n));
  $('#tpMoney').innerHTML=[[100000,'+10万円'],[1000000,'+100万円'],[-100000,'−10万円']].map(m=>`<button data-m="${m[0]}">${m[1]}</button>`).join('')+'<button data-m="reset" class="alt">財布を空に</button>';
  $('#tpMoney').querySelectorAll('button').forEach(b=>b.onclick=()=>b.dataset.m==='reset'?testRun('moneyReset'):testRun('money',+b.dataset.m));
  $('#tpJob').innerHTML='<option value="">（なし＝学生）</option>'+JOBS.map(j=>`<option value="${j.n}">${j.n}（${j.deck==='s'?'専門':'一般'}）</option>`).join('');
  $('#tpJobBtn').onclick=()=>testRun('job',$('#tpJob').value);
  $('#tpItem').innerHTML=ITEMS.map(i=>`<option value="${i.c}">${i.n}</option>`).join('');
  $('#tpItemBtn').onclick=()=>testRun('item',$('#tpItem').value);
  const all=ty=>()=>testRun('all',ty);
  $('#tpAllCol').onclick=all('col');$('#tpAllIns').onclick=all('ins');$('#tpAllUse').onclick=all('use');
  $('#tpClose').onclick=()=>P.classList.add('hidden');
  $('#btnTest').onclick=()=>P.classList.toggle('hidden');
}
async function testJump(key){
  const p=myTestPlayer();
  if(!SQ[key]){V.toast(`マス「${key}」はありません`);return}
  if(G.awaiting!==p){V.toast('自分の番のルーレット前に使ってください');return}
  if(testBusy)return;testBusy=true;
  try{
    const s=SQ[key];
    if(s.r==='U'||s.r==='W')p.route=s.r;else if(s.r==='S'||s.r==='R')p.route2=s.r;else if(s.r==='D'||s.r==='C')p.route3=s.r;else if(s.r==='G')p.route4='G';
    p.route=p.route||'U';p.route2=p.route2||'S';
    p.pos=key;await V.step(p,key);await land(p);V.hud();
  }finally{testBusy=false}
}

function testFamily(what){
  const p=myTestPlayer();
  if(what==='notes'){p.notes=Math.max(3,p.notes);p.cash=Math.min(p.cash,5000);checkChase(p);V.hud();return}
  if(what==='pay'){p.cash=Math.max(p.cash,p.notes*NOTE_BACK);repayNotes(p,p.notes);return}
  if(what==='mate'&&!p.spouse){p.spouseInfo=genPerson(p.gender==='f'?'m':'f',p,'spouse');p.spouse=true;p.lover=false;p.loverInfo=null}
  if(what==='kids'){for(let i=0;i<2;i++){const g=i?'f':'m';p.kidList.push({name:(g==='f'?GIRL_N:BOY_N)[i],gender:g,bornAge:Math.max(0,ageOfKey(p.pos)-8),cloth:KID_COL[p.kidList.length%KID_COL.length]})}p.kids=p.kidList.length}
  if(what==='aff'&&!p.affairInfo)p.affairInfo=genPerson('f',p,'affair');
  if(what==='job'&&!p.job)p.job={...JOBS.find(j=>j.n==='医者')};
  V.pins(p);
}
async function testLife(k){
  const p=myTestPlayer();
  if(G.awaiting!==p){V.toast('自分の番のルーレット前に使ってください');return}
  if(testBusy)return;testBusy=true;
  try{
    if(['mateJobless','cheated','affair','exposed','divorce','suspicion'].includes(k))testFamily('mate');
    if(k==='exposed')testFamily('aff');
    if(k==='delinquent')testFamily('kids');
    if(k==='jobless')testFamily('job');
    if(k==='mateJobless'){p.spouseInfo.bonus=Math.max(p.spouseInfo.bonus,3000);p.spouseJobless=0}
    if(k==='arrestDash')await arrest(p,undefined,true);else await lifeEvent(p,k);
  }finally{testBusy=false}
}
