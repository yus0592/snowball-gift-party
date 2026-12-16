'use strict';
const screen = document.querySelector('#screen');
const notice = document.querySelector('#notice');
const roomLabel = document.querySelector('#room-label');
const roomPattern = /^[A-Z2-9]{6}$/;
const peerId = code => 'gift-party-tw-v13-' + code.toLowerCase();
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const randomCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), byte => alphabet[byte % alphabet.length]).join('');
const clean = (value, limit) => typeof value === 'string' ? value.trim().slice(0,limit) : '';
const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const btn = (label, action, value = '', tone = '') => `<button type="button" class="${tone}" data-action="${action}" data-value="${escape(value)}">${escape(label)}</button>`;
const status = message => { notice.textContent = message; };
let state, peer, connection, room = '', identity = '', me, pendingAction;
let demo = false, opening = false, endAt = 0, maxTime = 1;
let lastShot = '', shotCell = -1;
const links = new Map();
const mySession = code => 'gift-party-player-' + code;

function invite() {
  const url = new URL(location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('room',room);
  return url.href;
}
function landing() {
  const requested = new URLSearchParams(location.search).get('room')?.toUpperCase();
  roomLabel.textContent = '';
  screen.innerHTML = `<div class="hero"><div class="hero-copy">
    <h1>聖誕禮物<br>大亂鬥</h1>
    <p>丟雪球、記雪花、組隊猜歌答時事。最後跟著聖誕老人挑禮物！</p>
    <form id="entry" novalidate>
      <label for="nickname">你的暱稱</label><input id="nickname" name="name" required maxlength="16" autocomplete="nickname" placeholder="例如 小安">
      <label for="hint">匿名禮物提示</label><input id="hint" name="hint" required maxlength="56" placeholder="例如 冬天的早晨，你會感謝我">
      <label for="gift-mode">開房選禮模式</label>
      <select id="gift-mode"><option value="keyword">挑關鍵字</option><option value="draw">抽號碼</option></select>
      <div class="row">
        ${btn('建立房間','create','','primary')} ${btn('試玩流程','demo','','ghost')}
      </div>
      <div class="row join">
        <input name="room" aria-label="房間代碼" placeholder="六碼房間代碼" maxlength="6" value="${roomPattern.test(requested ?? '') ? requested : ''}">
        <button type="submit">加入房間</button>
      </div>
    </form>
  </div><img src="santa.png" alt="抱著紅色禮物的聖誕老人"></div>`;
}
function resultsTable(results) {
  return `<table><thead><tr><th>禮物編號</th><th>送禮人</th><th>收禮人</th></tr></thead><tbody>${results.map(r =>
    `<tr><td>${escape(r.gift)}</td><td>${escape(r.giver)}</td><td>${escape(r.receiver)}</td></tr>`).join('')}</tbody></table>`;
}
const machineBalls = [
  [20,69],[34,80],[48,83],[62,80],[77,72],[26,52],[41,65],[56,66],
  [70,58],[47,49],[62,47],[36,40],
];
let drawRevealAt = 0;
function drawMachine(number) {
  const elapsed = performance.now() - drawRevealAt;
  const revealing = Boolean(number) && elapsed < 1100;
  return `<div class="draw-machine${revealing ? ' draw-revealing' : ''}" style="--elapsed:${Math.max(0,Math.round(elapsed))}ms">
    <div class="draw-hardware" aria-hidden="true">
      <div class="draw-base"></div><div class="draw-stand"></div>
      <div class="draw-drum"><div class="draw-balls">${machineBalls.map(([x,y],i)=>
        `<span style="--x:${x}%;--y:${y}%;--index:${i}">${String(i+1).padStart(2,'0')}</span>`).join('')}</div></div>
      <div class="draw-chute"></div><div class="draw-tray"></div>
    </div>
    ${number ? `<div class="draw-result" role="status" aria-label="你抽到 ${escape(number)} 號">${escape(number)}</div>` : ''}
  </div>`;
}
function render(view) {
  const newStep = !me || me.phase !== view.phase || me.round !== view.round || me.left !== view.left || me.results.length !== view.results.length;
  if (newStep) maxTime = Math.max(view.remaining, 1);
  if (view.giftMode === 'draw' && view.receiving && me && !me.receiving) drawRevealAt = performance.now();
  me = view;
  const nextEnd = performance.now() + view.remaining;
  endAt = !newStep && view.phase === 'arena' ? Math.min(endAt,nextEnd) : nextEnd;
  if (!newStep && view.phase === 'arena') {
    updateTimer();
    updateArena();
    return;
  }
  roomLabel.textContent = demo ? '試玩房' : '房間 ' + room;
  const player = escape(view.me.name);
  const drawMode = view.giftMode === 'draw';
  let heading, body;
  switch(view.phase) {
    case 'lobby':
      heading = '請朋友進房';
      body = `<p>把 <strong class="gold">${view.me.gift} 號</strong>貼到你帶來的禮物上。你的提示是「${escape(view.me.hint)}」。</p>
        <p>選禮模式 <strong>${drawMode ? '抽號碼' : '挑關鍵字'}</strong></p>
        ${demo ? '' : `<div class="row"><div id="qr"></div><div><p>房間代碼 <strong class="gold">${room}</strong></p>${btn('複製邀請連結','invite')}</div></div>`}
        <div class="panel"><strong>已登記 ${view.players.length} 人</strong><ul>${view.players.map(p=>`<li>${escape(p.name)}</li>`).join('')}</ul></div>
        ${state ? (view.players.length >= 2 ? btn('全員到齊，開始遊戲','start','','primary') : '<p>等至少一位朋友加入後即可開始。</p>') : '<p>等開房的人確認全員到齊。</p>'}`;
      break;
    case 'brief':
      heading = '收下你的秘密任務';
      body = `<p>前兩輪照常答題，也可以找機會完成任務。第三輪再請對方確認。</p>
        <div class="panel"><strong>${escape(view.me.target)}</strong> 是你的目標。<br>${escape(view.me.task)}。</div>
        <p>先玩三場雪球打靶、三關雪花記憶，再玩 10 題隨機問答，包含台灣時事、教育新聞和猜歌，混合個人快答和小組 PK。打靶和記憶每場勝者拿 3 分，雙方有得分的平手各拿 1 分，單挑達標拿 2 分。</p>`;
      break;
    case 'arena':
      heading = view.duel.rule;
      body = `<p class="gold">第 ${view.round + 1}／${view.duel.total} 場</p>
        <div class="versus"><span>${player}<br><b id="hits">0</b></span><strong>${view.duel.opponent ? 'VS' : '本場'}</strong>
        <span>${escape(view.duel.opponent ?? '單人挑戰')}<br><b id="opponent-hits"></b></span></div>
        <p id="arena-status"></p>
        <div class="arena" aria-label="${view.duel.kind === 'shoot' ? '雪球靶區' : '雪花記憶格'}">${Array.from({length:9},(_,i)=>
          `<button type="button" data-action="${view.duel.kind}" data-value="${i}" aria-label="第 ${i+1} 格"></button>`).join('')}</div>`;
      break;
    case 'question':
      heading = view.question.text;
      body = `<p class="gold">${view.question.type} ・ 第 ${view.question.number}／${view.question.total} 題 ・ 已作答 ${view.count}／${view.players.length}</p>
        ${view.team ? `<p>你在 <strong>${view.team}</strong>${view.teammates.length ? ' ・ 隊友 ' + view.teammates.map(escape).join('、') : ''}。</p>` : ''}
        ${view.answered ? '<p>答案已鎖定，等大家作答。</p>' : `<div class="options">${view.question.options.map((option,i)=>
          btn(option,'answer',i)).join('')}</div>`}
        <p>${view.team ? '每人作答，比兩隊答對的比例。勝隊每人加 2 分，有答對的平手各加 1 分。' :
          view.question.type === '個人快答' ? '答對加 2 分。' : '選到多數答案得 2 分，平票時兩邊都得分。'}</p>`;
      break;
    case 'answer':
      heading = view.duel ? '對決結果' : '公布答案';
      body = `${view.duel ? `<div class="versus"><span>${player}<br>${arenaScore(view.duel,view.duel.hits)} ・ ＋${view.duel.points} 分</span>
        <strong>${view.duel.opponent ? 'VS' : '本場'}</strong><span>${view.duel.opponent ? `${escape(view.duel.opponent)}<br>${arenaScore(view.duel,view.duel.opponentHits)} ・ ＋${view.duel.opponentPoints} 分` : '單人挑戰'}</span></div>` : `<p>${escape(view.result)}</p>`}
        ${view.teamResult ? `<div class="versus"><span>${view.teamResult[0].name}<br>${view.teamResult[0].hits}／${view.teamResult[0].size} 人答對 ・ 每人 ＋${view.teamResult[0].points}</span>
          <strong>VS</strong><span>${view.teamResult[1].name}<br>${view.teamResult[1].hits}／${view.teamResult[1].size} 人答對 ・ 每人 ＋${view.teamResult[1].points}</span></div>` : ''}
        <p>${player}，你目前有 <strong>${view.me.score} 分</strong>。</p>`;
      break;
    case 'claim':
      heading = '秘密任務揭曉';
      body = `<div class="panel">對 ${escape(view.me.target)} 的任務是「${escape(view.me.task)}」。</div>
        ${view.claimed ? '<p>已送出，接著會由對方確認。</p>' : `<div class="row">${btn('完成了','claim','yes','primary')}${btn('還沒完成','claim','no')}</div>`}`;
      break;
    case 'confirm':
      heading = '幫對方確認';
      body = !view.verify ? '<p>你目前沒有需要確認的任務。</p>' :
        `<p>${escape(view.verify.name)} 的任務是「${escape(view.verify.task)}」。</p>${view.verify.answered ? '<p>已回覆。</p>' :
          `<div class="row">${btn('有完成','confirm','yes','primary')}${btn('沒有完成','confirm','no')}</div>`}`;
      break;
    case 'flip':
      heading = '命運翻牌';
      body = `<p>三張牌藏著 0、1、2 分，翻一張加到總分。同分由遊戲抽順序。</p>${[0,1,2].includes(view.flip) ?
        `<p>你翻到了 <strong>＋${view.flip} 分</strong>！</p>` : `<div class="options">${['左邊','中間','右邊'].map((label,i)=>btn(label,'flip',i)).join('')}</div>`}`;
      break;
    case 'pick':
      heading = (view.myTurn ? '輪到你' : '輪到 ' + view.current + ' ') + (drawMode ? '抽號碼' : '挑禮物');
      body = `<p>選禮順序 ${view.order.map(escape).join(' → ')}</p>`;
      if (view.myTurn && drawMode) {
        body += drawMachine() + '<p>隨機抽一個可分配的禮物號碼。逾時由聖誕老人代抽。</p>' + btn('抽一個號碼','draw','','primary');
      } else if (view.myTurn) {
        body += '<p>點選後就會鎖定。逾時會由聖誕老人代選。</p><div class="options">' +
          view.gifts.map(g=>btn(g.gift+' 號 ・ '+g.hint,'pick',g.gift)).join('') + '</div>';
      } else if (view.receiving) {
        if (drawMode) body += drawMachine(view.receiving);
        body += drawMode ? '<p>等大家抽完，再一起拆禮物。</p>' :
          '<p>你拿到 '+escape(view.receiving)+' 號，等大家分配完再一起拆。</p>';
      } else {
        body += '<p>請準備好，等等就輪到你。</p>';
      }
      break;
    case 'reveal':
      heading = '請 ' + view.next.receiver + ' 拿起 ' + view.next.gift + ' 號禮物';
      body = `<p>可以開始拆禮物了！倒數結束後會公布這份禮物的送禮人。</p>${drawMode ? (view.results.length ?
        `<p>你抽到 <strong>${escape(view.receiving)} 號</strong>。</p>` : drawMachine(view.receiving)) : ''}${view.results.length ? resultsTable(view.results) : ''}`;
      break;
    case 'done':
      heading = '聖誕快樂！';
      body = `<p>這是本場交換禮物的完整結果。</p>${resultsTable(view.results)}<div class="row">${btn('下載配對表','download','','primary')} ${btn('回到首頁','home','','ghost')}</div>`;
      break;
  }
  const timer = view.remaining > 0 ? '<p class="gold" id="countdown"></p><progress id="progress" aria-label="本階段剩餘時間" max="1" value="1"></progress>' : '';
  screen.innerHTML = `<div class="flow"><div class="host"><img src="santa.png" alt=""><strong>聖誕老人</strong></div>
    ${timer}<h2>${escape(heading)}</h2>${body}${demo && view.phase !== 'lobby' && view.phase !== 'done' ? btn('試玩快轉','skip','','ghost') : ''}</div>`;
  if (view.phase === 'lobby' && !demo && typeof qrcode === 'function') {
    const qr = qrcode(0,'M');
    qr.addData(invite());
    qr.make();
    document.querySelector('#qr').innerHTML = qr.createImgTag(4,0,'掃描加入房間').replace('<img ', '<img class="qr" ');
  }
  updateTimer();
  if (view.phase === 'arena') updateArena();
}
function arenaElapsed(arena) {
  return arena.duration - Math.max(0,endAt-performance.now()) - arena.warmup;
}
function arenaScore(duel,count) {
  if (duel.kind === 'memory') return count + '／' + duel.length + ' 格正確';
  return count + '／12 命中';
}
function updateArena() {
  const duel = me.duel;
  const arena = duel.arena;
  const elapsed = arenaElapsed(arena);
  const over = performance.now() >= endAt;
  const statusLine = document.querySelector('#arena-status');
  document.querySelector('#hits').textContent = arenaScore(duel,duel.hits);
  document.querySelector('#opponent-hits').textContent = duel.opponent ? arenaScore(duel,duel.opponentHits) : '目標 ' + arenaScore(duel,duel.goal);
  if (duel.kind === 'memory') {
    const preview = elapsed >= 0 && elapsed < arena.preview;
    const active = !over && elapsed >= arena.preview && !arena.failed && duel.hits < arena.sequence.length;
    const cellIndex = preview ? arena.sequence[Math.floor(elapsed/arena.interval)] : -1;
    statusLine.textContent = over ? '時間到！' : elapsed < 0 ? '準備記住雪花順序。' : preview ? '記住雪花亮起的位置和順序。' :
      arena.failed ? '順序錯了，本場已鎖定。' : active ? `照順序點出剛才的 ${duel.length} 格。` : `${duel.length} 格全對！`;
    document.querySelectorAll('.arena button').forEach((cell,i)=>{
      const icon = i === cellIndex ? '❄️' : '';
      if (cell.textContent !== icon) cell.textContent = icon;
      cell.disabled = !active;
    });
    return;
  }
  const slot = Math.floor(elapsed / arena.interval);
  const current = slot >= 0 && slot < arena.targets.length && !over;
  const shot = lastShot === me.round + ':' + slot;
  const confirmed = Object.hasOwn(arena.shots,slot);
  statusLine.textContent = over ? '時間到！' : elapsed < 0 ? '準備… ' + Math.ceil(-elapsed / 1000) :
    confirmed ? (arena.shots[slot] ? '命中！' : '打偏了，準備下一球。') :
    shot ? '雪球飛出去了！' : '點紅色靶心，避開禮物。';
  document.querySelectorAll('.arena button').forEach((cell,i) => {
    const icon = !current ? '' : shot && i === shotCell ? '❄️' : i === arena.targets[slot] ? '🎯' : i === arena.decoys[slot] ? '🎁' : '';
    if (cell.textContent !== icon) {
      cell.textContent = icon;
      cell.setAttribute('aria-label','第 ' + (i+1) + ' 格' + (icon === '🎯' ? '・靶心' : icon === '🎁' ? '・禮物' : ''));
    }
    cell.disabled = !current || shot || confirmed;
  });
}
function updateTimer() {
  const clock = document.querySelector('#countdown');
  if (!clock) return;
  const remaining = Math.max(0,endAt - performance.now());
  clock.textContent = '剩餘 ' + Math.ceil(remaining / 1000) + ' 秒';
  document.querySelector('#progress').value = Math.min(1,remaining / maxTime);
}
function refresh() {
  render(Game.view(state,identity));
  links.forEach((link,id) => { if(link.open) link.send({type:'view',view:Game.view(state,id)}); });
}
function next() {
  Game.advance(state,Date.now());
  if(demo) {
    state.players.filter(p=>p.id !== identity).forEach((p,i)=>{
      const action = {question:'answer',claim:'claim',confirm:'confirm',flip:'flip'}[state.phase];
      const value = action === 'answer' || action === 'flip' ? i : true;
      if(action) Game.act(state,p.id,action,value,Date.now());
    });
  }
  refresh();
}
setInterval(() => {
  updateTimer();
  if (state && Game.shouldAdvance(state,Date.now())) next();
  if (me?.phase !== 'arena') return;
  updateArena();
  if (!demo) return;
  const arena = me.duel.arena;
  const elapsed = arenaElapsed(arena);
  if (me.duel.kind === 'memory') {
    const playTime = elapsed - arena.preview;
    if (playTime < 400) return;
    let updated = false;
    state.players.filter(p=>p.id !== identity).forEach((p,i)=>{
      const entry = state.arena.entries[p.id];
      const count = entry?.count ?? 0;
      if (playTime < (count+1)*600 || entry?.failed || count >= arena.sequence.length) return;
      const missAt = arena.sequence.length - 2 + i;
      const cell = count === missAt ? (arena.sequence[count]+1)%9 : arena.sequence[count];
      if (Game.act(state,p.id,'memory',{round:me.round,cell},Date.now())) updated = true;
    });
    if (updated) refresh();
    return;
  }
  const slot = Math.floor(elapsed / arena.interval);
  if (slot < 0 || slot >= arena.targets.length || elapsed % arena.interval < arena.interval * .6) return;
  let updated = false;
  state.players.filter(p=>p.id !== identity).forEach((p,i)=>{
    const target = arena.targets[slot];
    const cell = (slot+i)%3 === 0 ? (target+1)%9 : target;
    if (Game.act(state,p.id,'shoot',{round:me.round,slot,cell},Date.now())) updated = true;
  });
  if (updated) refresh();
},80);

function handleIncoming(link) {
  let joined = '';
  link.on('data',message=>{
    if (!message || typeof message !== 'object') return;
    if (joined && links.get(joined) === link && message.type === 'ping') {
      link.send({type:'pong'});
      return;
    }
    if (!joined && message.type === 'join') {
      const id = clean(message.id,60);
      const name = clean(message.name,16);
      const hint = clean(message.hint,56);
      if (!/^(?:[a-f0-9]{32}|[a-f0-9-]{36})$/.test(id) || id === identity) return;
      if (!state.players.some(p=>p.id===id) && (!name || !hint || !Game.add(state,id,name,hint))) {
        link.send({type:'reject',message:state.phase === 'lobby' ? '暱稱重複或房間已滿，請確認後重試。' : '遊戲已開始，此房間目前只接受原玩家重連。'});
        return;
      }
      joined = id;
      links.set(id,link);
      refresh();
    } else if (joined && links.get(joined) === link && message.type === 'action') {
      if(Game.act(state,joined,message.action,message.value,Date.now())) refresh();
      else link.send({type:'retry',view:Game.view(state,joined)});
    }
  });
  link.on('close',()=>{ if(links.get(joined) === link) links.delete(joined); });
  link.on('error',()=>{ if(links.get(joined) === link) links.delete(joined); });
}
function profile() {
  const form = document.querySelector('#entry');
  if(!form.reportValidity()) return null;
  const data = new FormData(form);
  const name = clean(data.get('name'),16);
  const hint = clean(data.get('hint'),56);
  if(!name || !hint) { status('請填入暱稱與禮物提示。'); return null; }
  return {name,hint};
}
function openGame(person, mode, code, giftMode, reconnect = 0) {
  if(opening || (me && !reconnect)) return;
  demo = mode === 'demo';
  const RoomPeer = window.LanPeer ?? window.Peer;
  if(!demo && typeof RoomPeer !== 'function') { status('多人連線元件載入失敗。請檢查網路並重新整理。'); return; }
  const isHost = mode === 'create';
  room = isHost ? randomCode() : code;
  const saved = mode === 'join' ? sessionStorage.getItem(mySession(room)) : null;
  identity = saved || Array.from(crypto.getRandomValues(new Uint8Array(16)), byte=>byte.toString(16).padStart(2,'0')).join('');
  if(demo) {
    state = Game.create(giftMode);
    Game.add(state,identity,person.name,person.hint);
    [['試玩小鹿','紅色但不能吃'],['試玩雪人','打開後會發光']].forEach(([name,hint], i)=>Game.add(state,'demo'+i,name,hint));
    status('');
    refresh();
    return;
  }
  opening = true;
  status(reconnect ? `連線中斷，正在重連（${reconnect}／3）…` : '正在連線…');
  let ready = false;
  let failed = false;
  function fail(message) {
    if(ready || failed) return;
    failed = true;
    clearTimeout(timeout);
    opening = false;
    peer?.destroy();
    if(reconnect && reconnect < 3) {
      setTimeout(()=>openGame(person,mode,code,giftMode,reconnect+1),1000);
      return;
    }
    if(reconnect) {
      me = undefined;
      history.replaceState(null,'',invite());
      landing();
      status('自動重連未成功。若房間仍在，請在這個分頁按「加入房間」。');
      return;
    }
    status(message);
  }
  let timeoutMessage = '配對服務連線逾時。這台裝置尚未連上房間伺服器。';
  const timeout = setTimeout(()=>fail(timeoutMessage),reconnect ? 6500 : 25000);
  peer = isHost ? new RoomPeer(peerId(room)) : new RoomPeer();
  if(isHost) peer.on('connection',handleIncoming);
  peer.on('open',()=>{
    if(failed) return;
    if(isHost) {
      ready = true;
      opening = false;
      clearTimeout(timeout);
      state = Game.create(giftMode);
      Game.add(state,identity,person.name,person.hint);
      status('');
      refresh();
      return;
    }
    timeoutMessage = '裝置連線逾時。已連上配對服務，但無法和開房裝置建立連線。';
    if(!reconnect) status('已連上配對服務，正在連接開房裝置…');
    connection = peer.connect(peerId(room),{reliable:true});
    let lastRoomResponse = 0;
    let monitor;
    connection.on('open',()=>{
      if(failed) return;
      timeoutMessage = '房間登記逾時。裝置已連線，但房主尚未回傳房間資料。';
      if(!reconnect) status('已連上開房裝置，正在登記…');
      connection.send({type:'join',id:identity,...person});
    });
    connection.on('data',message=>{
      if(failed) return;
      if(message.type==='pong' && ready) {
        lastRoomResponse = Date.now();
        return;
      }
      if(message.type==='reject') { fail(message.message); return; }
      if(message.type!=='view' && message.type!=='retry') return;
      lastRoomResponse = Date.now();
      if(!ready) {
        monitor = setInterval(()=>{
          if(me?.phase === 'done') { clearInterval(monitor); return; }
          if(Date.now() - lastRoomResponse >= 15000) { lost(); return; }
          if(connection?.open) connection.send({type:'ping'});
        },4000);
      }
      if(reconnect && !ready) me = undefined;
      ready = true;
      opening = false;
      clearTimeout(timeout);
      clearTimeout(pendingAction);
      sessionStorage.setItem(mySession(room),identity);
      status(message.type === 'retry' ? '這次操作未送出，請看目前的遊戲進度。' : '');
      render(message.view);
    });
    let recovering = false;
    const lost = () => {
      if(recovering) return;
      recovering = true;
      if(!ready) { fail('房間連線中斷，請重新加入。'); return; }
      clearInterval(monitor);
      clearTimeout(pendingAction);
      failed = true;
      connection = undefined;
      peer.destroy();
      screen.querySelectorAll('button[data-action]').forEach(control=>{control.disabled = true;});
      status('連線中斷，正在重連…');
      setTimeout(()=>openGame(person,mode,code,giftMode,1),650);
    };
    connection.on('close',lost);
    connection.on('error',lost);
  });
  peer.on('error',error=>{
    if(!ready) fail(error.type === 'peer-unavailable' ? '找不到房間，請確認房間代碼和開房裝置。' : '無法建立連線，請確認網路後重試。');
    else if(isHost && window.LanPeer) status('房主已和房間伺服器斷線。請重新整理並開新房。');
  });
  peer.on('disconnected',()=>{
    if(ready && !peer.destroyed) {
      status('正在重新連接配對服務…');
      try { peer.reconnect(); } catch { status('連線服務暫時無法使用。'); }
    }
  });
  peer.on('open',()=>{ if(ready && state) status(''); });
}
function download() {
  const csvCell = input => {
    const value = String(input);
    return '"' + (/^[=+@-]/.test(value) ? "'" : '') + value.replaceAll('"','""') + '"';
  };
  const rows = [['禮物編號','送禮人','收禮人'],...me.results.map(r=>[r.gift,r.giver,r.receiver])];
  const file = URL.createObjectURL(new Blob(['\uFEFF' + rows.map(row=>row.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const anchor = document.createElement('a');
  anchor.href = file;
  anchor.download = '聖誕交換禮物配對.csv';
  anchor.click();
  setTimeout(()=>URL.revokeObjectURL(file),1000);
}
screen.addEventListener('submit',event=>{
  event.preventDefault();
  const code = clean(new FormData(event.target).get('room'),6).toUpperCase();
  if(!roomPattern.test(code)) { status('請輸入六碼房間代碼。'); return; }
  const person = sessionStorage.getItem(mySession(code)) ? {} : profile();
  if(person) openGame(person,'join',code);
});
screen.addEventListener('click',async event=>{
  const button = event.target.closest('button[data-action]');
  if(!button) return;
  const {action,value} = button.dataset;
  if(action === 'create' || action === 'demo') {
    const person = action === 'demo' ? {name:'試玩者',hint:'適合今晚拆開'} : profile();
    if(person) openGame(person,action,undefined,document.querySelector('#gift-mode').value);
    return;
  }
  if(action === 'invite') {
    try { await navigator.clipboard.writeText(invite()); status('邀請連結已複製。'); }
    catch { status(invite()); }
    return;
  }
  if(action === 'home') { location.href = location.pathname; return; }
  if(action === 'download') { download(); return; }
  if(action === 'start' && state) {
    Game.start(state,Date.now());
    refresh();
    return;
  }
  if(action === 'skip' && demo) { next(); return; }
  if(action === 'memory' && me?.phase === 'arena') {
    const play = {round:me.round,cell:Number(value)};
    if(state) {
      if(Game.act(state,identity,action,play,Date.now())) refresh();
    } else if(connection?.open) connection.send({type:'action',action,value:play});
    return;
  }
  if(action === 'shoot' && me?.phase === 'arena') {
    const arena = me.duel.arena;
    const slot = Math.floor(arenaElapsed(arena) / arena.interval);
    const key = me.round + ':' + slot;
    if(slot < 0 || slot >= arena.targets.length || lastShot === key || Object.hasOwn(arena.shots,slot)) return;
    shotCell = Number(value);
    const shot = {round:me.round,slot,cell:shotCell};
    lastShot = key;
    updateArena();
    if(state) {
      if(Game.act(state,identity,'shoot',shot,Date.now())) refresh();
    } else if(connection?.open) connection.send({type:'action',action:'shoot',value:shot});
    return;
  }
  const answer = ['answer','flip'].includes(action) ? Number(value) : action === 'pick' ? value : value === 'yes';
  if (action === 'draw') screen.querySelector('.draw-machine')?.classList.add('draw-pending');
  if(state) {
    if(Game.act(state,identity,action,answer,Date.now())) refresh();
  } else if (connection?.open) {
    screen.querySelectorAll('button[data-action]').forEach(control=>{control.disabled = true;});
    connection.send({type:'action',action,value:answer});
    clearTimeout(pendingAction);
    pendingAction = setTimeout(()=>{status('尚未收到回覆，可以重試。'); render({...me,remaining:Math.max(0,endAt-performance.now())});},4000);
  }
});
landing();
