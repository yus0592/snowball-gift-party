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
      ['2026 台灣國際熱氣球嘉年華的主場在哪裡？', ['清境農場','鹿野高台','伯朗大道','三仙台'],1],
      ['2026 台灣國際熱氣球嘉年華在哪個月開幕？', ['4 月','5 月','6 月','7 月'],3],
      ['2026 澎湖國際海上花火節與哪部動畫合作？', ['《七龍珠Z》','《航海王》','《灌籃高手》','《名偵探柯南》'],0],
      ['2026 澎湖國際海上花火節的主會場在哪裡？', ['隘門沙灘','山水沙灘','馬公觀音亭園區','西嶼燈塔'],2],
      ["猜歌｜「逆風的方向」是哪一首？",["倔強","知足","乾杯","星空"],0],
      ["猜歌｜「落在青青草地」是哪一首？",["人間煙火","小幸運","寂寞寂寞就好","魔鬼中的天使"],1],
      ["猜歌｜「在幾百年前」是哪一首？",["好不容易","唯一","愛人錯過","帶我去找夜生活"],2],
      ["猜歌｜「家是唯一的城堡」是哪一首？",["晴天","七里香","簡單愛","稻香"],3],
      ["猜歌｜理想混蛋唱的「看見星星才想你」出自哪一首？",["行星","不是因為天氣晴朗才愛你","離開的一路上","我就想你"],1],
      ["教育時事｜教育部 2026 年發布的 AI 使用與學習指引，適用哪個教育階段？",["大專校院","高級中等以下學校","研究所","社區大學"],1],
      ["教育時事｜台中市自 115 學年度起，對公立國中小學生推出哪項午餐政策？",["免費午餐","只供應早餐","每週只供餐三天","以超商餐券取代供餐"],0],
      ["教育時事｜115 學年度國教署補助國中小推動戶外教育，並同時支持哪類教育？",["金融教育","媒體教育","海洋教育","美感教育"],2],
      ["教育時事｜教育部 2026 年報導南寮國小的數學學習扶助，老師用哪個平台診斷學生的學習卡點？",["酷英網","Google 地圖","校園食材登錄平台","因材網"],3],
      ["教育時事｜115 學年度，花蓮偏遠學校若找不到新住民語文師資，可以優先申請哪種上課方式？",["遠距直播課程","只發自學講義","統一到縣府上課","以錄音作業取代課程"],0],
    ]],
    ['小組 PK', [
      ['2026 台灣燈會的「TEAM TAIWAN 大遊行」邀請哪個日本祭典的巨型燈籠？', ['京都祇園祭','青森睡魔祭','札幌雪祭','大阪天神祭'],1],
      ['2026 台灣燈會在 3 月幾日閉幕？', ['8 日','10 日','15 日','22 日'],2],
      ['2026 世界棒球經典賽，台灣隊的預賽戰績是？', ['2 勝 2 敗','3 勝 1 敗','1 勝 3 敗','4 勝 0 敗'],0],
      ['2026 世界棒球經典賽，台灣隊被分在哪一組？', ['A 組','B 組','D 組','C 組'],3],
      ['哪首歌拿下 2026 年金曲獎年度歌曲獎？', ['〈玫瑰少年〉','〈幸福在歌唱〉','〈如果可以〉','〈刻在我心底的名字〉'],1],
      ['2026 年金曲獎最佳樂團獎頒給誰？', ['告五人','八三夭','落日飛車','麋先生'],2],
      ['2026 台灣國際熱氣球嘉年華邁入第幾年？', ['第 16 年','第 10 年','第 12 年','第 20 年'],0],
      ['2026 台灣國際熱氣球嘉年華在哪一天結束？', ['7 月 20 日','7 月 31 日','8 月 10 日','8 月 20 日'],3],
      ['2026 澎湖國際海上花火節在哪個月開幕？', ['3 月','5 月','7 月','9 月'],1],
      ['2026 澎湖花火節把馬公哪處眷村打造成《七龍珠Z》主題村？', ['四四南村','建業新村','篤行十村','審計新村'],2],
      ["猜歌｜「城市顛倒」是哪一首？",["無與倫比的美麗","我好想你","小情歌","你被寫在我的歌裡"],2],
      ["猜歌｜「千個萬個」是哪一首？",["東區東區","最後的 8/31","一事無成的偉大","想見你想見你想見你"],3],
      ["猜歌｜「突如其來的美夢」是哪一首？",["披星戴月的想你","在這座城市遺失了你","愛人錯過","好不容易"],0],
      ["猜歌｜理想混蛋唱的「看得見你的軌道」出自哪一首？",["離開的一路上","不是因為天氣晴朗才愛你","行星","我就想你"],2],
      ["猜歌｜「酒一杯一杯」是哪一首？",["浪流連","閣愛妳一擺","浪子回頭","愛情你比我想的閣較偉大"],2],
      ["教育時事｜2026 年第 48 屆國際技能競賽，台灣團隊總成績排第幾？",["第 1 名","第 2 名","第 5 名","第 3 名"],3],
      ["教育時事｜國教署 115 學年度推動媒體素養，善化高中在公民課用哪種方式練習分辨事實與觀點？",["角色朗讀","桌遊","攝影比賽","校園廣播"],1],
      ["教育時事｜115 學年度，國教署補助安全教育重點學校推動哪類校訂課程？",["戶外攝影","理財投資","交通安全","電腦繪圖"],2],
      ["教育時事｜教育部 2026 年推動跨校藝術與美感先修課，由大學開課給哪個階段的學生？",["國小生","國中生","幼兒園幼生","高中生"],3],
      ["教育時事｜115 學年度本土語文「直播共學」計畫，主要協助學校解決什麼課堂需求？",["不易聘到本土語文實體授課師資","缺少校外教學交通車","缺少課後社團活動場地","找不到午餐供應商"],0],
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
    '讓對方說出「蛤？」',
    '讓對方比出「讚」的手勢',
    '讓對方摸一下自己的頭髮或臉',
    '讓對方跟你擊掌',
    '和對方交換座位',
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
  function create(giftMode) {
    return { giftMode:giftMode === 'draw' ? 'draw' : 'keyword', phase:'lobby', players:[], round:0, answers:{}, claims:{}, confirmed:{}, flips:{}, order:[], pairs:[], shown:0, deadline:0 };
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
      const teamQuestion = s.questions[s.round-duelCount].type === '小組 PK';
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
    if (s.phase !== 'pick' || id !== s.order[s.pairs.length]) return false;
    const eligible = available(s);
    if (gift === null) {
      const index = s.giftMode === 'draw' ? Math.floor(Math.random() * eligible.length) : 0;
      gift = eligible[index]?.gift;
    }
    if (!eligible.some(p=>p.gift===gift)) return false;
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
        pick(s,s.order[s.pairs.length],null,now);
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
    } else if(action === 'draw' && s.giftMode === 'draw') {
      return pick(s,id,null,now);
    } else if(action === 'pick' && s.giftMode !== 'draw' && typeof value === 'string') {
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
      phase:s.phase, giftMode:s.giftMode, round:s.round, remaining:Math.max(0,s.deadline-Date.now()),
      players:s.players.map(({name,score}) => ({name,score})),
      me:{name:p.name,gift:p.gift,score:p.score,hint:p.hint,task:p.task,target:name(p.target)},
      question:question && {type:question.type, text:question.text, options:question.options, number:question.number,total:question.total},
      team:question?.type === '小組 PK' ? teamNames[p.team] : null,
      teammates:question?.type === '小組 PK' ? s.players.filter(member=>member.team===p.team && member.id!==id).map(member=>member.name) : [],
      teamResult:s.phase === 'answer' && question?.type === '小組 PK' ? s.teamResult : null,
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
      gifts:s.phase === 'pick' && s.giftMode !== 'draw' ? available(s).map(({gift,hint}) => ({gift,hint})) : [],
      order:s.order.map(name), left:s.order.length-s.pairs.length,
      receiving:s.pairs.find(pair=>pair.id===id)?.gift,
      next:s.phase === 'reveal' ? {gift:s.pairs[s.shown].gift, receiver:name(s.pairs[s.shown].id)} : null,
      results:s.pairs.slice(0,s.shown).map(({id,gift})=>({gift,giver:s.players.find(player=>player.gift===gift).name,receiver:name(id)})),
    };
  }
  return {create,add,start,advance,shouldAdvance,act,view,available};
})();
