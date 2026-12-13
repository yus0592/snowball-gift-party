'use strict';
const Game = (() => {
  const duelRounds = [
    {kind:'shoot', rule:'雪球熱身', interval:1020, goal:6},
    {kind:'shoot', rule:'禮物障礙', interval:840, decoy:true, goal:6},
    {kind:'shoot', rule:'暴風雪加速', interval:630, decoy:true, goal:6},
    {kind:'memory', rule:'雪花記憶 第 1 關', length:4, interval:700, goal:3},
    {kind:'memory', rule:'雪花記憶 第 2 關', length:6, interval:700, goal:5},
    {kind:'memory', rule:'雪花記憶 第 3 關', length:8, interval:700, goal:7},
  ];
  const duelCount = duelRounds.length;
  const slots = 12;
  const warmup = 1500;
  const pickSeconds = 10;
  const revealSeconds = 5;
  const teamNames = ['麋鹿隊','雪人隊'];
  const newsPerGame = 10;
  const questionBank = [
    ['個人快答', [
      ['2026 台灣燈會在哪個縣市舉辦？', ['嘉義縣','彰化縣','屏東縣','台南市'],0],
      ['2026 台灣燈會的主燈以哪個知名山區為主題？', ['太平山','合歡山','阿里山','陽明山'],2],
      ['2026 世界棒球經典賽，台灣隊的分組預賽在哪座球場打？', ['大阪京瓷巨蛋','東京巨蛋','台北大巨蛋','首爾高尺天空巨蛋'],1],
      ['2026 世界棒球經典賽，台灣隊首場預賽對上哪一隊？', ['日本','韓國','捷克','澳洲'],3],
      ['誰拿下 2026 年金曲獎最佳華語女歌手？', ['蔡依林','洪佩瑜','彭佳慧','陳嫺靜'],0],
      ['2026 年金曲獎頒獎典禮在哪裡舉辦？', ['台北流行音樂中心','台北小巨蛋','高雄巨蛋','衛武營'],1],
      ['2026 台北國際書展的主題國是？', ['日本','韓國','越南','泰國'],3],
      ['2026 台北國際書展在哪個場館舉辦？', ['南港展覽館','松山文創園區','台北世貿一館','華山文創園區'],2],
      ['2026 台北國際電腦展的英文主題是？', ['AI Together','Gaming Together','Cloud Forever','Future of Audio'],0],
      ['2026 台北國際電腦展在哪個月份舉辦？', ['4 月','5 月','6 月','8 月'],2],
      ['2026 台灣國際熱氣球嘉年華的主場在哪裡？', ['清境農場','鹿野高台','伯朗大道','三仙台'],1],
      ['2026 台灣國際熱氣球嘉年華在哪個月開幕？', ['4 月','5 月','6 月','7 月'],3],
      ['2026 宜蘭國際童玩藝術節在哪裡舉辦？', ['冬山河親水公園','羅東運動公園','梅花湖','礁溪溫泉公園'],0],
      ['2026 宜蘭國際童玩藝術節的主題是？', ['海洋奇航','童玩的多重宇宙','森歷其境','奇幻星樂園'],2],
      ['2026 台灣設計展由哪個縣市舉辦？', ['新竹市','桃園市','台中市','基隆市'],1],
      ['2026 台灣設計展在哪個月開始正式展出？', ['7 月','8 月','10 月','9 月'],3],
      ['2026 澎湖國際海上花火節與哪部動畫合作？', ['《七龍珠Z》','《航海王》','《灌籃高手》','《名偵探柯南》'],0],
      ['2026 澎湖國際海上花火節的主會場在哪裡？', ['隘門沙灘','山水沙灘','馬公觀音亭園區','西嶼燈塔'],2],
      ['2026 福隆國際沙雕藝術季在哪個縣市舉辦？', ['基隆市','新北市','宜蘭縣','花蓮縣'],1],
      ['2026 福隆國際沙雕藝術季與哪個品牌結合？', ['迪士尼樂園','樂高樂園','三麗鷗','環球影城'],3],
    ]],
    ['小組時事 PK', [
      ['2026 台灣燈會的「TEAM TAIWAN 大遊行」邀請哪個日本祭典的巨型燈籠？', ['京都祇園祭','青森睡魔祭','札幌雪祭','大阪天神祭'],1],
      ['2026 台灣燈會在 3 月幾日閉幕？', ['8 日','10 日','15 日','22 日'],2],
      ['2026 世界棒球經典賽，台灣隊的預賽戰績是？', ['2 勝 2 敗','3 勝 1 敗','1 勝 3 敗','4 勝 0 敗'],0],
      ['2026 世界棒球經典賽，台灣隊被分在哪一組？', ['A 組','B 組','D 組','C 組'],3],
      ['哪首歌拿下 2026 年金曲獎年度歌曲獎？', ['〈玫瑰少年〉','〈幸福在歌唱〉','〈如果可以〉','〈刻在我心底的名字〉'],1],
      ['2026 年金曲獎最佳樂團獎頒給誰？', ['告五人','八三夭','落日飛車','麋先生'],2],
      ['2026 年舉辦的是第幾屆台北國際書展？', ['34 屆','32 屆','36 屆','38 屆'],0],
      ['2026 台北國際書展總共展出幾天？', ['3 天','4 天','5 天','6 天'],3],
      ['以下哪一組是 2026 台北國際電腦展的三大重點之一？', ['智慧觀光與餐飲','機器人與移動科技','聲音與影視製作','運動與戶外裝備'],1],
      ['2026 台北國際電腦展使用了哪個場館的 1 館和 2 館？', ['台北世貿','高雄展覽館','台北南港展覽館','台中國際展覽館'],2],
      ['2026 台灣國際熱氣球嘉年華邁入第幾年？', ['第 16 年','第 10 年','第 12 年','第 20 年'],0],
      ['2026 台灣國際熱氣球嘉年華在哪一天結束？', ['7 月 20 日','7 月 31 日','8 月 10 日','8 月 20 日'],3],
      ['2026 宜蘭童玩節會場冬山河親水公園位於哪一個鄉？', ['三星鄉','五結鄉','礁溪鄉','員山鄉'],1],
      ['2026 宜蘭童玩節開幕儀式用什麼動作呼應森林主題？', ['放風箏','敲鼓','澆灌小樹苗','放天燈'],2],
      ['2026 台灣設計展的策展主題是？', ['桃園流','新竹美學','台中進行曲','基隆港日常'],0],
      ['以下哪裡是 2026 台灣設計展的展區之一？', ['台北華山文創園區','台南藍晒圖文創園區','台中文化資產園區','中原文創園區'],3],
      ['2026 澎湖國際海上花火節在哪個月開幕？', ['3 月','5 月','7 月','9 月'],1],
      ['2026 澎湖花火節把馬公哪處眷村打造成《七龍珠Z》主題村？', ['四四南村','建業新村','篤行十村','審計新村'],2],
      ['2026 福隆國際沙雕藝術季邁入第幾屆？', ['第 19 屆','第 15 屆','第 17 屆','第 21 屆'],0],
      ['哪一部電影的角色有在 2026 福隆國際沙雕藝術季亮相？', ['《冰雪奇緣》','《玩具總動員》','《神隱少女》','《功夫熊貓》'],3],
    ]],
    ['默契投票', [
      ['交換禮物最怕收到哪一樣？', ['第六個馬克杯','還要自己組裝的櫃子']],
      ['聖誕派對最後一塊炸雞該怎麼辦？', ['直接搶走','猜拳決定']],
      ['只能挑一樣，哪份禮物比較吸引人？', ['包裝超大的禮物','搖起來有聲音的禮物']],
      ['冬天最想收到什麼？', ['一箱零食','一條超暖毯子']],
    ]],
  ].flatMap(([type,items])=>items.map(([text,options,correct])=>({type,text,options,correct})));
  const tasks = [
    '請對方猜一份還沒拆的禮物裡裝了什麼',
    '讓對方說出一種想在派對吃的零食',
    '請對方在熱可可和奶茶之間選一種',
    '讓對方推薦一部適合假日看的電影或影集',
    '讓對方說出一首適合派對播放的歌',
    '請對方幫聖誕老人的麋鹿取個名字',
    '讓對方猜今天有幾份禮物',
    '請對方選一種適合包禮物的顏色',
    '讓對方說出一種冬天想吃的甜點',
    '請對方推薦一款適合朋友聚會的遊戲',
    '讓對方說出一種想到聖誕節就會想到的東西',
    '請對方用一個詞形容今天的遊戲',
    '讓對方說出一種想在冬天吃的火鍋料',
    '請對方在雪人和麋鹿之間選一個當隊徽',
    '讓對方說出一種適合交換禮物的小東西',
    '請對方猜下一關會比反應還是比記憶',
  ];
  function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  const giftNumber = number => String(number).padStart(2, '0');
  function create() {
    return { phase:'lobby', players:[], round:0, answers:{}, claims:{}, confirmed:{}, flips:{}, order:[], pairs:[], shown:0, deadline:0 };
  }
  function add(s, id, name, hint) {
    if (s.phase !== 'lobby' || s.players.length >= 16 || s.players.some(p => p.id === id || p.name === name)) return false;
    s.players.push({id, name, hint, gift:giftNumber(s.players.length + 1), score:0});
    return true;
  }
  function phase(s, name, seconds, now) {
    s.phase = name;
    s.deadline = seconds ? now + Math.round(seconds * 1000) : 0;
  }
  function start(s, now) {
    if(s.players.length < 2 || s.phase !== 'lobby') return;
    const ring = shuffle(s.players);
    const choices = shuffle(tasks);
    const news = shuffle(questionBank.filter(q=>q.correct !== undefined)).slice(0,newsPerGame);
    const polls = questionBank.filter(q=>q.correct === undefined);
    s.questions = [
      ...news.map((q,i)=>({...q,number:i+1,total:news.length})),
      ...polls.map((q,i)=>({...q,number:i+1,total:polls.length})),
    ];
    const bracket = shuffle(s.players.map(p => p.id));
    if (bracket.length % 2) bracket.push(null);
    s.matchups = duelRounds.map(() => {
      const pairs = bracket.slice(0,bracket.length / 2).map((id,i) => [id,bracket[bracket.length - 1 - i]]);
      bracket.splice(1,0,bracket.pop());
      return pairs;
    });
    ring.forEach((p,i) => {
      p.target = ring[(i + 1) % ring.length].id;
      p.task = choices[i % choices.length];
      p.cards = shuffle([0,1,2]);
      p.team = i % teamNames.length;
    });
    phase(s,'brief',20,now);
  }
  function startRound(s, now) {
    if (s.round >= duelCount) {
      const teamQuestion = s.questions[s.round-duelCount].type === '小組時事 PK';
      phase(s,'question',teamQuestion ? 15 : 10,now);
      return;
    }
    const config = duelRounds[s.round];
    if (config.kind === 'memory') {
      const sequence = shuffle([0,1,2,3,4,5,6,7,8]).slice(0,config.length);
      const preview = sequence.length * config.interval;
      const duration = warmup + preview + (4000 + config.length * 1000);
      s.arena = {...config,warmup,preview,duration,sequence,entries:{}};
      phase(s,'arena',duration / 1000,now);
      return;
    }
    const targets = [];
    const decoys = [];
    for (let i = 0; i < slots; i++) {
      const next = shuffle([0,1,2,3,4,5,6,7,8].filter(cell => cell !== targets.at(-1)));
      targets.push(next[0]);
      decoys.push(config.decoy ? next[1] : -1);
    }
    s.arena = {...config,targets,decoys,warmup,duration:warmup + slots * config.interval,shots:{}};
    phase(s,'arena',s.arena.duration / 1000,now);
  }
  function hitCount(s,id) {
    const arena = s.arena;
    if (!arena) return 0;
    return arena.kind === 'shoot' ? Object.values(arena.shots[id] ?? {}).filter(Boolean).length : arena.entries[id]?.count ?? 0;
  }
  function scoreDuel(s) {
    s.duelPoints = {};
    for (const pair of s.matchups[s.round]) {
      const [a,b] = pair.filter(Boolean);
      const hits = hitCount(s,a);
      if (!b) { s.duelPoints[a] = hits >= s.arena.goal ? 2 : 0; continue; }
      const opposingHits = hitCount(s,b);
      const tied = hits === opposingHits;
      s.duelPoints[a] = tied ? (hits ? 1 : 0) : hits > opposingHits ? 3 : 0;
      s.duelPoints[b] = tied ? (hits ? 1 : 0) : opposingHits > hits ? 3 : 0;
    }
    s.players.forEach(p => { p.score += s.duelPoints[p.id] ?? 0; });
  }
  function scoreQuestion(s,question) {
    const {type,options,correct} = question;
    s.teamResult = null;
    if (type === '默契投票') {
      const counts = [0,0];
      Object.values(s.answers).forEach(value=>counts[value]++);
      s.players.forEach(p=>{
        const answer = s.answers[p.id];
        if (answer !== undefined && counts[answer] >= counts[1-answer]) p.score += 2;
      });
      s.result = `${options[0]} ${counts[0]} 票／${options[1]} ${counts[1]} 票`;
      return;
    }
    s.result = '正解是「' + options[correct] + '」。';
    if (type === '個人快答') {
      s.players.forEach(p=>{ if(s.answers[p.id] === correct) p.score += 2; });
      return;
    }
    s.teamResult = teamNames.map((name,index)=>{
      const members = s.players.filter(p=>p.team === index);
      return {name,size:members.length,hits:members.filter(p=>s.answers[p.id] === correct).length};
    });
    const [a,b] = s.teamResult;
    const comparison = a.hits*b.size - b.hits*a.size;
    a.points = comparison > 0 ? 2 : comparison === 0 && a.hits > 0 ? 1 : 0;
    b.points = comparison < 0 ? 2 : comparison === 0 && b.hits > 0 ? 1 : 0;
    s.players.forEach(p=>{ p.score += s.teamResult[p.team].points; });
  }
  function available(s) {
    const remaining = s.order.slice(s.pairs.length);
    const gifts = s.players.filter(p => !s.pairs.some(pair => pair.gift === p.gift));
    return gifts.filter(gift => {
      if (gift.id === remaining[0]) return false;
      const assignments = new Map();
      function match(receiver, visited) {
        for (const candidate of gifts) {
          if (candidate === gift || candidate.id === receiver || visited.has(candidate.id)) continue;
          visited.add(candidate.id);
          if (!assignments.has(candidate.id) || match(assignments.get(candidate.id), visited)) {
            assignments.set(candidate.id, receiver);
            return true;
          }
        }
        return false;
      }
      return remaining.slice(1).every(receiver => match(receiver, new Set()));
    });
  }
  function pick(s, id, gift, now) {
    if (s.phase !== 'pick' || id !== s.order[s.pairs.length] || !available(s).some(p => p.gift === gift)) return false;
    s.pairs.push({id,gift});
    const allPicked = s.pairs.length === s.order.length;
    phase(s,allPicked ? 'reveal' : 'pick',allPicked ? revealSeconds : pickSeconds,now);
    return true;
  }
  function shouldAdvance(s, now) {
    if (!s.deadline) return false;
    if (now >= s.deadline) return true;
    switch (s.phase) {
      case 'question': return s.players.every(p=>Object.hasOwn(s.answers,p.id));
      case 'claim': return s.players.every(p=>Object.hasOwn(s.claims,p.id));
      case 'confirm': return s.players.every(p=>!s.claims[p.id] || Object.hasOwn(s.confirmed,p.id));
      case 'flip': return s.players.every(p=>Object.hasOwn(s.flips,p.id));
      default: return false;
    }
  }
  function advance(s, now) {
    switch(s.phase) {
      case 'brief':
        startRound(s,now);
        break;
      case 'arena':
        scoreDuel(s);
        phase(s,'answer',4,now);
        break;
      case 'question': {
        scoreQuestion(s,s.questions[s.round-duelCount]);
        phase(s,'answer',5,now);
        break;
      }
      case 'answer':
        s.round++;
        s.answers = {};
        if (s.round === duelCount + s.questions.length) phase(s,'claim',18,now);
        else startRound(s,now);
        break;
      case 'claim':
        phase(s,'confirm',15,now);
        break;
      case 'confirm':
        s.players.forEach(p => { if(s.confirmed[p.id]) p.score += 3; });
        phase(s,'flip',12,now);
        break;
      case 'flip':
        s.players.forEach(p => { p.score += s.flips[p.id] ?? p.cards[1]; });
        s.order = shuffle(s.players).sort((a,b) => b.score-a.score).map(p => p.id);
        phase(s,'pick',pickSeconds,now);
        break;
      case 'pick':
        pick(s,s.order[s.pairs.length],available(s)[0].gift,now);
        break;
      case 'reveal':
        s.shown++;
        phase(s,s.shown === s.pairs.length ? 'done' : 'reveal',s.shown === s.pairs.length ? 0 : revealSeconds,now);
        break;
    }
  }
  function act(s,id,action,value,now) {
    const p = s.players.find(player => player.id === id);
    if (!p || !s.deadline || now >= s.deadline) return false;
    if(action === 'shoot' && s.phase === 'arena' && s.arena.kind === 'shoot' && value?.round === s.round) {
      const {slot,cell} = value;
      const arena = s.arena;
      if (!Number.isInteger(slot) || slot < 0 || slot >= slots || !Number.isInteger(cell) || cell < 0 || cell > 8) return false;
      const started = s.deadline - arena.duration + warmup + slot * arena.interval;
      if (now < started - 100 || now >= started + arena.interval + 350) return false;
      const shots = arena.shots[id] ??= {};
      if (Object.hasOwn(shots,slot)) return false;
      shots[slot] = arena.targets[slot] === cell;
    } else if (action === 'memory' && s.phase === 'arena' && s.arena.kind === 'memory' && value?.round === s.round) {
      const arena = s.arena;
      if (now < s.deadline - arena.duration + arena.warmup + arena.preview) return false;
      const entry = arena.entries[id] ??= {count:0,failed:false};
      if (!Number.isInteger(value.cell) || value.cell < 0 || value.cell > 8 || entry.failed || entry.count >= arena.sequence.length) return false;
      if (value.cell === arena.sequence[entry.count]) entry.count++;
      else entry.failed = true;
    } else if(action === 'answer' && s.phase === 'question' && !Object.hasOwn(s.answers,id)) {
      if(!Number.isInteger(value) || value < 0 || value >= s.questions[s.round - duelCount].options.length) return false;
      s.answers[id] = value;
    } else if(action === 'claim' && s.phase === 'claim' && !Object.hasOwn(s.claims,id) && typeof value === 'boolean') {
      s.claims[id] = value;
    } else if(action === 'confirm' && s.phase === 'confirm' && typeof value === 'boolean') {
      const claimant = s.players.find(player => player.target === id);
      if(!s.claims[claimant.id] || Object.hasOwn(s.confirmed,claimant.id)) return false;
      s.confirmed[claimant.id] = value;
    } else if(action === 'flip' && s.phase === 'flip' && !Object.hasOwn(s.flips,id) && [0,1,2].includes(value)) {
      s.flips[id] = p.cards[value];
    } else if(action === 'pick') {
      return pick(s,id,value,now);
    } else return false;
    return true;
  }
  function view(s,id) {
    const p = s.players.find(player => player.id === id);
    const match = s.players.find(player => player.target === id);
    const current = s.order[s.pairs.length];
    const question = s.questions?.[s.round - duelCount];
    const name = key => s.players.find(player => player.id === key)?.name;
    const duel = duelRounds[s.round];
    const opponent = s.matchups?.[s.round]?.find(pair => pair.includes(id))?.find(key => key !== id);
    return {
      phase:s.phase, round:s.round, remaining:Math.max(0,s.deadline-Date.now()),
      players:s.players.map(({name,score}) => ({name,score})),
      me:{name:p.name,gift:p.gift,score:p.score,hint:p.hint,task:p.task,target:name(p.target)},
      question:question && {type:question.type, text:question.text, options:question.options, number:question.number,total:question.total},
      team:question?.type === '小組時事 PK' ? teamNames[p.team] : null,
      teammates:question?.type === '小組時事 PK' ? s.players.filter(member=>member.team===p.team && member.id!==id).map(member=>member.name) : [],
      teamResult:s.phase === 'answer' && question?.type === '小組時事 PK' ? s.teamResult : null,
      result:s.result, answered:Object.hasOwn(s.answers,id), count:Object.keys(s.answers).length,
      duel:duel && {rule:duel.rule, kind:duel.kind, goal:duel.goal, length:duel.length, total:duelCount, opponent:name(opponent) ?? null,
        hits:hitCount(s,id), opponentHits:opponent ? hitCount(s,opponent) : null,
        arena:s.phase === 'arena' ? {targets:s.arena.targets,decoys:s.arena.decoys,interval:s.arena.interval,
          duration:s.arena.duration, warmup, preview:s.arena.preview, sequence:s.arena.sequence,
          failed:s.arena.entries?.[id]?.failed ?? false, shots:s.arena.shots?.[id] ?? {}} : null,
        points:s.phase === 'answer' ? s.duelPoints[id] ?? 0 : null,
        opponentPoints:s.phase === 'answer' && opponent ? s.duelPoints[opponent] ?? 0 : null},
      claimed:Object.hasOwn(s.claims,id), flip:s.flips[id] ?? null,
      verify:s.phase === 'confirm' && s.claims[match?.id] ? {name:match.name,task:match.task,answered:Object.hasOwn(s.confirmed,match.id)} : null,
      current:name(current), myTurn:current===id,
      gifts:s.phase === 'pick' ? available(s).map(({gift,hint}) => ({gift,hint})) : [],
      order:s.order.map(name), left:s.order.length-s.pairs.length,
      receiving:s.pairs.find(pair=>pair.id===id)?.gift,
      next:s.phase === 'reveal' ? {gift:s.pairs[s.shown].gift, receiver:name(s.pairs[s.shown].id)} : null,
      results:s.pairs.slice(0,s.shown).map(({id,gift})=>({gift,giver:s.players.find(player=>player.gift===gift).name,receiver:name(id)})),
    };
  }
  return {create,add,start,advance,shouldAdvance,act,view,available};
})();
