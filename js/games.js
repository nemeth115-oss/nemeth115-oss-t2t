// ============================================================
// TIER 2 TOOLBOX — Game Engines
// ============================================================

const GAMES = [
  { key:'quiz',     title:'Word Check',         emoji:'✅', desc:'Multiple-choice definition quiz — 10 rounds.',               fn: runQuiz },
  { key:'showdown', title:'Word Showdown',       emoji:'⚔️', desc:'Team vs. team guess-the-word battle.',                     fn: runShowdown },
  { key:'match',    title:'Match Up',            emoji:'🔗', desc:'Connect 6 words to their definitions.',                     fn: runMatch },
  { key:'context',  title:'Work Order',          emoji:'📋', desc:'Fill the blank in a shop or class sentence.',               fn: runContext },
  { key:'draw',     title:'Draw It',             emoji:'🎨', desc:'Sketch the word while your class guesses.',                 fn: runDraw },
  { key:'forms',    title:'Word Forms',          emoji:'🌀', desc:'Identify the root word from a family member.',              fn: runForms },
  { key:'describe', title:'Describe It',         emoji:'🗣️', desc:'Get your partner to say the word without saying it.',      fn: runDescribe },
  { key:'wheel',    title:'Cold-Call Wheel',     emoji:'🎲', desc:'Spin to randomly call on a word for discussion.',           fn: runWheel },
  { key:'live',     title:'Live Quiz',           emoji:'📱', desc:'Students join from their phones and answer together.',      fn: runLive },
  { key:'relay',    title:'Shop Relay',          emoji:'🏗️', desc:'Two teams race on a live tug-of-war track from student devices.', fn: runRelay },
  { key:'impostor', title:'Quality Control',     emoji:'🕵️', desc:'Spot the 1 misused word (the Impostor) out of 4 shop sentences.', fn: runImpostor }
];

// ── GAME 1: Word Check (Multiple Choice) ─
function runQuiz(stage, words) {
  const pool = shuffle(words).slice(0, 10);
  let i = 0, score = 0, picked = null;

  const draw = () => {
    if (i >= pool.length) {
      const pct = Math.round((score / pool.length) * 100);
      stage.replaceChildren(
        h('div', { style:{textAlign:'center',padding:'2rem 1rem'} },
          h('h2', { class:'condensed', style:{fontSize:'2.4rem',color:'var(--accent)'} }, `${score} / ${pool.length} CORRECT`),
          h('div', { class:'progress-bar', style:{margin:'0.75rem auto',maxWidth:'340px'} },
            h('div', { class:'progress-fill', style:{width:`${pct}%`} })
          ),
          h('p', { style:{color:'var(--ink-dim)',margin:'0.5rem 0 1.25rem'} },
            pct >= 80 ? '🌟 Excellent vocabulary recall!' : pct >= 60 ? '👍 Good work — keep reviewing!' : '📖 More practice needed. Try again!'
          ),
          h('button', { class:'btn btn-primary', onclick:() => runQuiz(stage,words) }, 'Play Again'),
          ' ',
          h('button', { class:'btn', onclick:() => { stage.dataset.exit?.(); } }, 'All Games')
        )
      );
      Scores.add({ game:'Word Check', score, total: pool.length });
      return;
    }

    const target = pool[i];
    const distractors = shuffle(WORDS.filter(x => x.w !== target.w)).slice(0, 3);
    const choices = shuffle([target, ...distractors]);

    stage.replaceChildren(
      h('div', { class:'stage-top' },
        h('div', {},
          h('strong', { class:'condensed', style:{fontSize:'1.35rem'} }, `WORD CHECK  ·  ${i+1} OF ${pool.length}`),
        ),
        h('div', { style:{display:'flex',gap:'1rem',alignItems:'center'} },
          h('span', { class:'score-badge' }, `✓ ${score}`),
          h('button', { class:'btn btn-sm', onclick:() => stage.dataset.exitFn?.() }, 'Exit')
        )
      ),
      h('div', { style:{marginBottom:'1rem'} },
        h('span', { class:'mono', style:{color:'var(--ink-dim)',fontSize:'0.82rem'} }, 'SELECT THE BEST DEFINITION FOR:'),
        h('div', { style:{display:'flex',alignItems:'center',gap:'0.75rem',marginTop:'0.25rem'} },
          h('h2', { class:'condensed', style:{fontSize:'2.5rem',color:'#FFF'} }, target.w),
          h('button', { class:'btn btn-sm', onclick:() => speak(target.w) }, '🔊')
        ),
        h('div', { class:'mono', style:{color:'var(--ink-dim)',fontSize:'0.82rem'} }, `[ ${target.p} ] · ${target.pos}`)
      ),
      h('div', { style:{display:'grid',gap:'0.6rem'} },
        ...choices.map(c => {
          let cls = 'btn';
          if (picked !== null) cls += c.w === target.w ? ' btn-good' : c.w === picked ? ' btn-bad' : '';
          return h('button', {
            class: cls,
            style: {width:'100%',justifyContent:'flex-start',textAlign:'left',padding:'0.85rem 1rem',fontSize:'0.97rem'},
            disabled: picked !== null,
            onclick: () => { picked = c.w; if (c.w === target.w) score++; draw(); }
          }, c.d);
        })
      ),
      picked !== null ? h('div', { style:{marginTop:'1rem',display:'flex',justifyContent:'flex-end'} },
        h('button', { class:'btn btn-primary', onclick:() => { i++; picked = null; draw(); } }, 'Next →')
      ) : null
    );
  };
  draw();
}

// ── GAME 2: Word Showdown ─────────────────
function runShowdown(stage, words) {
  const pool = shuffle(words);
  let i = 0, a = 0, b = 0, showAns = false;

  const draw = () => {
    const w = pool[i % pool.length];
    stage.replaceChildren(
      h('div', { class:'stage-top' },
        h('strong', { class:'condensed', style:{fontSize:'1.35rem'} }, `WORD SHOWDOWN  ·  CARD ${i+1}`),
        h('button', { class:'btn btn-sm', onclick:() => stage.dataset.exitFn?.() }, 'Exit')
      ),
      h('div', { style:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem',marginBottom:'1.25rem'} },
        h('div', { style:{background:'var(--stage-soft)',padding:'1rem',borderRadius:'8px',textAlign:'center',border:'1px solid var(--stage-line)'} },
          h('div', { class:'mono', style:{color:'var(--accent)'} }, 'TEAM A'),
          h('div', { class:'condensed', style:{fontSize:'2.5rem',fontWeight:'800'} }, String(a))
        ),
        h('div', { style:{background:'var(--stage-soft)',padding:'1rem',borderRadius:'8px',textAlign:'center',border:'1px solid var(--stage-line)'} },
          h('div', { class:'mono', style:{color:'var(--blue)'} }, 'TEAM B'),
          h('div', { class:'condensed', style:{fontSize:'2.5rem',fontWeight:'800'} }, String(b))
        )
      ),
      h('div', { style:{background:'var(--stage-soft)',padding:'1.5rem',borderRadius:'8px',marginBottom:'1rem'} },
        h('div', { class:'mono', style:{fontSize:'0.82rem',color:'var(--accent)',marginBottom:'0.4rem'} }, `CLUE  (${w.pos.toUpperCase()})`),
        h('div', { style:{fontSize:'1.35rem',fontWeight:'600',marginBottom:'0.75rem'} }, w.d),
        h('div', { style:{color:'var(--ink-dim)',fontStyle:'italic'} },
          `"${w.t.replace(new RegExp(w.w,'gi'),'________')}"`
        ),
        showAns ? h('div', { class:'condensed', style:{fontSize:'2.2rem',color:'var(--good)',marginTop:'1rem'} }, `ANSWER: ${w.w}`) : null
      ),
      h('div', { style:{display:'flex',flexWrap:'wrap',gap:'0.6rem',justifyContent:'space-between'} },
        h('button', { class:'btn', onclick:() => { showAns = !showAns; draw(); } }, showAns ? 'Hide Answer' : 'Reveal Answer'),
        h('div', { style:{display:'flex',gap:'0.5rem',flexWrap:'wrap'} },
          h('button', { class:'btn btn-primary', onclick:() => { a++; i++; showAns=false; draw(); } }, '+1 Team A'),
          h('button', { class:'btn btn-good', onclick:() => { b++; i++; showAns=false; draw(); } }, '+1 Team B'),
          h('button', { class:'btn', onclick:() => { i++; showAns=false; draw(); } }, 'Skip →')
        )
      )
    );
  };
  draw();
}

// ── GAME 3: Match Up ──────────────────────
function runMatch(stage, words) {
  const sample = shuffle(words).slice(0, 6);
  const left = shuffle(sample);
  const right = shuffle(sample);
  let selW = null, matched = new Set();

  const draw = () => {
    if (matched.size === sample.length) {
      stage.replaceChildren(
        h('div', { style:{textAlign:'center',padding:'2rem'} },
          h('h2', { class:'condensed', style:{fontSize:'2.4rem',color:'var(--good)'} }, '✅ ALL 6 PAIRS MATCHED!'),
          h('button', { class:'btn btn-primary', style:{marginTop:'1rem'}, onclick:() => runMatch(stage,words) }, 'New Set'),
          ' ',
          h('button', { class:'btn', style:{marginTop:'1rem'}, onclick:() => stage.dataset.exitFn?.() }, 'All Games')
        )
      );
      return;
    }
    stage.replaceChildren(
      h('div', { class:'stage-top' },
        h('strong', { class:'condensed', style:{fontSize:'1.35rem'} }, `MATCH UP  ·  ${matched.size} / ${sample.length}`),
        h('button', { class:'btn btn-sm', onclick:() => stage.dataset.exitFn?.() }, 'Exit')
      ),
      h('p', { style:{color:'var(--ink-dim)',marginBottom:'1rem'} }, 'Click a word on the left, then its definition on the right.'),
      h('div', { style:{display:'grid',gridTemplateColumns:'1fr 1.6fr',gap:'1rem'} },
        h('div', { style:{display:'grid',gap:'0.5rem'} },
          ...left.map(item => h('button', {
            class: matched.has(item.w) ? 'btn btn-good' : selW === item.w ? 'btn btn-primary' : 'btn',
            disabled: matched.has(item.w),
            style: {justifyContent:'center',fontSize:'1.05rem',fontWeight:'700'},
            onclick: () => { selW = item.w; draw(); }
          }, item.w))
        ),
        h('div', { style:{display:'grid',gap:'0.5rem'} },
          ...right.map(item => h('button', {
            class: matched.has(item.w) ? 'btn btn-good' : 'btn',
            disabled: matched.has(item.w) || !selW,
            style: {justifyContent:'flex-start',textAlign:'left',fontSize:'0.9rem'},
            onclick: () => {
              if (selW === item.w) { matched.add(item.w); selW = null; }
              else selW = null;
              draw();
            }
          }, item.d))
        )
      )
    );
  };
  draw();
}

// ── GAME 4: Work Order (Fill-in-blank) ────
function runContext(stage, words) {
  const pool = shuffle(words).slice(0, 8);
  let i = 0, score = 0, picked = null;

  const draw = () => {
    if (i >= pool.length) {
      stage.replaceChildren(
        h('div', { style:{textAlign:'center',padding:'2rem'} },
          h('h2', { class:'condensed', style:{fontSize:'2.3rem',color:'var(--accent)'} }, `WORK ORDERS DONE: ${score} / ${pool.length}`),
          h('button', { class:'btn btn-primary', style:{marginTop:'1rem'}, onclick:() => runContext(stage,words) }, 'Play Again'),
          ' ',
          h('button', { class:'btn', style:{marginTop:'1rem'}, onclick:() => stage.dataset.exitFn?.() }, 'All Games')
        )
      );
      Scores.add({ game:'Work Order', score, total:pool.length });
      return;
    }
    const target = pool[i];
    const sentence = (i%2===0 ? target.t : target.a).replace(new RegExp(target.w,'gi'), '________');
    const opts = shuffle([target, ...shuffle(WORDS.filter(x => x.w !== target.w)).slice(0,3)]);

    stage.replaceChildren(
      h('div', { class:'stage-top' },
        h('strong', { class:'condensed', style:{fontSize:'1.35rem'} }, `WORK ORDER  ·  ${i+1} OF ${pool.length}`),
        h('div', { style:{display:'flex',gap:'0.75rem',alignItems:'center'} },
          h('span', { class:'score-badge' }, `✓ ${score}`),
          h('button', { class:'btn btn-sm', onclick:() => stage.dataset.exitFn?.() }, 'Exit')
        )
      ),
      h('div', { style:{background:'var(--stage-soft)',padding:'1.35rem',borderRadius:'8px',fontSize:'1.2rem',marginBottom:'1rem',lineHeight:'1.6'} }, sentence),
      h('div', { style:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'0.6rem'} },
        ...opts.map(o => {
          let cls = 'btn';
          if (picked !== null) cls += o.w === target.w ? ' btn-good' : o.w === picked ? ' btn-bad' : '';
          return h('button', {
            class: cls,
            disabled: picked !== null,
            style: {fontSize:'1.05rem',fontWeight:'700'},
            onclick: () => { picked = o.w; if (o.w === target.w) score++; draw(); }
          }, o.w);
        })
      ),
      picked !== null ? h('div', { style:{marginTop:'1rem',textAlign:'right'} },
        h('button', { class:'btn btn-primary', onclick:() => { i++; picked=null; draw(); } }, 'Next →')
      ) : null
    );
  };
  draw();
}

// ── GAME 5: Draw It ───────────────────────
function runDraw(stage, words) {
  const pool = shuffle(words);
  let idx = 0, score = 0, revealed = false, timerId = null, timeLeft = 60;
  let color = '#FFC400', brushSize = 7, isEraser = false;

  const stopTimer = () => { if (timerId) { clearInterval(timerId); timerId = null; } };

  const renderRound = () => {
    stopTimer(); timeLeft = 60; revealed = false; isEraser = false;
    const w = pool[idx % pool.length];
    const secretBox = h('div', { style:{background:'var(--stage-soft)',border:'1px dashed var(--accent)',borderRadius:'8px',padding:'0.85rem 1rem',display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:'0.75rem'} });

    const updateSecretBox = () => {
      secretBox.replaceChildren(
        revealed
          ? h('div', {},
              h('div', { class:'condensed', style:{fontSize:'1.6rem',color:'var(--accent)'} }, w.w),
              h('div', { style:{fontSize:'0.92rem',color:'var(--ink)'} }, w.d)
            )
          : h('div', { style:{color:'var(--ink-dim)',fontSize:'0.95rem'} }, '🙈 Word hidden — Drawer: tap "Show" to peek, then hide it!'),
        h('button', { class: revealed ? 'btn btn-sm' : 'btn btn-primary btn-sm', onclick:() => { revealed=!revealed; updateSecretBox(); } },
          revealed ? 'Hide' : '👁 Show Word')
      );
    };
    updateSecretBox();

    const timerBadge = h('span', { class:'mono', style:{fontSize:'1.1rem',fontWeight:'700',color:'var(--accent)'} }, '60s');
    timerId = setInterval(() => {
      if (!document.body.contains(timerBadge)) { stopTimer(); return; }
      timeLeft--;
      if (timeLeft <= 0) { timerBadge.textContent = "TIME'S UP!"; timerBadge.style.color='var(--bad)'; stopTimer(); }
      else { timerBadge.textContent = `${timeLeft}s`; if (timeLeft<=10) timerBadge.style.color='var(--bad)'; }
    }, 1000);

    const canvas = h('canvas', { style:{width:'100%',height:'360px',background:'#080B0D',border:'2px solid var(--stage-line)',borderRadius:'8px',display:'block',touchAction:'none'} });
    const colorBtns = ['#FFC400','#EDF0F2','#34C26B','#5BA4FF','#F0645A'].map(hex =>
      h('button', { class:'btn', style:{background:hex,width:'30px',height:'30px',padding:0,borderRadius:'50%',border:!isEraser&&color===hex?'3px solid #FFF':'2px solid #222'},
        onclick:() => { color=hex; isEraser=false; buildBar(); } })
    );

    const buildBar = () => {
      toolbar.replaceChildren(
        h('div', { style:{display:'flex',gap:'0.4rem',alignItems:'center'} }, ...colorBtns),
        h('div', { style:{display:'flex',gap:'0.4rem',flexWrap:'wrap'} },
          ...[{l:'Thin',px:3},{l:'Med',px:7},{l:'Thick',px:16}].map(s =>
            h('button', { class:`btn btn-sm${!isEraser&&brushSize===s.px?' btn-primary':''}`,
              onclick:() => { brushSize=s.px; isEraser=false; buildBar(); } }, s.l)
          ),
          h('button', { class:`btn btn-sm${isEraser?' btn-primary':''}`, onclick:() => { isEraser=!isEraser; buildBar(); } }, '🧽 Erase'),
          h('button', { class:'btn btn-sm', onclick:() => { const c=canvas.getContext('2d'); c.clearRect(0,0,canvas.width,canvas.height); } }, '🗑️ Clear')
        )
      );
    };
    const toolbar = h('div', { style:{display:'flex',flexWrap:'wrap',gap:'0.5rem',alignItems:'center',justifyContent:'space-between',margin:'0.75rem 0'} });
    buildBar();

    stage.replaceChildren(
      h('div', { class:'stage-top' },
        h('div', {},
          h('strong', { class:'condensed', style:{fontSize:'1.35rem'} }, `DRAW IT  ·  ROUND ${idx+1}`),
          h('span', { class:'score-badge', style:{marginLeft:'1rem'} }, `Class: ${score}`)
        ),
        h('div', { style:{display:'flex',alignItems:'center',gap:'0.75rem'} },
          timerBadge,
          h('button', { class:'btn btn-sm', onclick:() => { stopTimer(); stage.dataset.exitFn?.(); } }, 'Exit')
        )
      ),
      secretBox, toolbar, canvas,
      h('div', { style:{display:'flex',justifyContent:'space-between',marginTop:'1rem',flexWrap:'wrap',gap:'0.6rem'} },
        h('button', { class:'btn', onclick:() => { idx++; renderRound(); } }, 'Skip →'),
        h('button', { class:'btn btn-good', onclick:() => { score++; idx++; renderRound(); } }, '✓ Guessed It! (+1)')
      )
    );

    requestAnimationFrame(() => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width || 700; canvas.height = rect.height || 360;
      const ctx = canvas.getContext('2d');
      ctx.lineCap='round'; ctx.lineJoin='round';
      let drawing = false;
      const pos = e => { const r=canvas.getBoundingClientRect(); const x=e.touches?e.touches[0].clientX:e.clientX; const y=e.touches?e.touches[0].clientY:e.clientY; return {x:(x-r.left)*(canvas.width/r.width),y:(y-r.top)*(canvas.height/r.height)}; };
      canvas.addEventListener('mousedown',  e=>{e.preventDefault();drawing=true;const p=pos(e);ctx.beginPath();ctx.moveTo(p.x,p.y);});
      canvas.addEventListener('mousemove',  e=>{if(!drawing)return;e.preventDefault();const p=pos(e);ctx.strokeStyle=isEraser?'#080B0D':color;ctx.lineWidth=isEraser?brushSize*4:brushSize;ctx.lineTo(p.x,p.y);ctx.stroke();});
      window.addEventListener('mouseup',    ()=>drawing=false);
      canvas.addEventListener('touchstart', e=>{e.preventDefault();drawing=true;const p=pos(e);ctx.beginPath();ctx.moveTo(p.x,p.y);},{passive:false});
      canvas.addEventListener('touchmove',  e=>{if(!drawing)return;e.preventDefault();const p=pos(e);ctx.strokeStyle=isEraser?'#080B0D':color;ctx.lineWidth=isEraser?brushSize*4:brushSize;ctx.lineTo(p.x,p.y);ctx.stroke();},{passive:false});
      canvas.addEventListener('touchend',   ()=>drawing=false);
    });
  };
  renderRound();
}

// ── GAME 6: Word Forms ────────────────────
function runForms(stage, words) {
  const pool = shuffle(words.filter(w => w.f && w.f.includes(','))).slice(0, 8);
  let i = 0, picked = null;

  const draw = () => {
    const target = pool[i % pool.length];
    const member = target.f.split(',')[0].trim();
    const opts = shuffle([target, ...shuffle(WORDS.filter(x => x.w!==target.w)).slice(0,3)]);
    stage.replaceChildren(
      h('div', { class:'stage-top' },
        h('strong', { class:'condensed', style:{fontSize:'1.35rem'} }, `WORD FORMS  ·  CARD ${i+1}`),
        h('button', { class:'btn btn-sm', onclick:() => stage.dataset.exitFn?.() }, 'Exit')
      ),
      h('p', { style:{color:'var(--ink-dim)',marginBottom:'0.5rem'} }, 'Which root Tier 2 word belongs to the same word family as:'),
      h('h2', { class:'condensed', style:{fontSize:'2.4rem',color:'var(--accent)',margin:'0.4rem 0 1rem'} }, member),
      h('div', { style:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'0.6rem'} },
        ...opts.map(o => h('button', {
          class: picked===null ? 'btn' : o.w===target.w ? 'btn btn-good' : o.w===picked ? 'btn btn-bad' : 'btn',
          disabled: picked !== null,
          onclick: () => { picked=o.w; draw(); }
        }, o.w))
      ),
      picked !== null ? h('div', { style:{marginTop:'1rem',display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:'0.5rem'} },
        h('span', { class:'mono', style:{color:'var(--ink-dim)',fontSize:'0.85rem'} }, `Full family: ${target.f}`),
        h('button', { class:'btn btn-primary', onclick:() => { i++; picked=null; draw(); } }, 'Next →')
      ) : null
    );
  };
  draw();
}

// ── GAME 7: Describe It ───────────────────
function runDescribe(stage, words) {
  const pool = shuffle(words);
  let i = 0;
  const draw = () => {
    const w = pool[i % pool.length];
    stage.replaceChildren(
      h('div', { class:'stage-top' },
        h('strong', { class:'condensed', style:{fontSize:'1.35rem'} }, 'DESCRIBE IT  ·  PARTNER CLUES'),
        h('button', { class:'btn btn-sm', onclick:() => stage.dataset.exitFn?.() }, 'Exit')
      ),
      h('div', { style:{background:'var(--stage-soft)',padding:'1.5rem',borderRadius:'8px',textAlign:'center'} },
        h('div', { class:'mono', style:{color:'var(--accent)',marginBottom:'0.35rem',fontSize:'0.85rem'} }, 'GET YOUR TEAM TO SAY THIS WORD:'),
        h('div', { class:'condensed', style:{fontSize:'3rem',fontWeight:'800',color:'#FFF'} }, w.w),
        h('div', { class:'mono', style:{color:'var(--ink-dim)',fontSize:'0.88rem',marginTop:'0.25rem'} }, `[ ${w.p} ] · ${w.pos}`),
        h('div', { style:{color:'var(--bad)',fontWeight:'600',marginTop:'0.75rem',fontSize:'0.95rem'} },
          `🚫 Do NOT say: ${w.w}${w.f ? ', '+w.f : ''}`)
      ),
      h('div', { style:{marginTop:'1rem',textAlign:'right'} },
        h('button', { class:'btn btn-primary', onclick:() => { i++; draw(); } }, 'Next Card →')
      )
    );
  };
  draw();
}

// ── GAME 8: Cold-Call Wheel ───────────────
function runWheel(stage, words) {
  let current = words[0], spinning = false;

  const spin = () => {
    if (spinning) return;
    spinning = true;
    let ticks = 0;
    const iv = setInterval(() => {
      current = words[Math.floor(Math.random()*words.length)];
      draw();
      if (++ticks > 18) { clearInterval(iv); spinning = false; draw(); }
    }, 65);
  };

  const draw = () => {
    stage.replaceChildren(
      h('div', { class:'stage-top' },
        h('strong', { class:'condensed', style:{fontSize:'1.35rem'} }, 'COLD-CALL WORD WHEEL'),
        h('button', { class:'btn btn-sm', onclick:() => stage.dataset.exitFn?.() }, 'Exit')
      ),
      h('div', { style:{textAlign:'center',padding:'2rem 1rem',background:'var(--stage-soft)',borderRadius:'8px'} },
        h('div', { class:'condensed', style:{fontSize:'3.4rem',fontWeight:'800',color:'var(--accent)',transition:'all 0.1s'} }, current.w),
        h('div', { class:'mono', style:{color:'var(--ink-dim)',marginTop:'0.25rem'} }, `[ ${current.p} ] · ${current.pos}`),
        h('div', { style:{display:'flex',gap:'0.75rem',justifyContent:'center',marginTop:'1.5rem',flexWrap:'wrap'} },
          h('button', { class:'btn btn-primary btn-lg', onclick:spin, disabled:spinning }, '🎲 Spin Wheel'),
          h('button', { class:'btn btn-lg', onclick:() => present([current],0) }, '🖥️ Show on Board')
        )
      )
    );
  };
  draw();
}

// ── GAME 9: Live Quiz ─────────────────────
function runLive(stage, words) {
  // Teacher host view — uses BroadcastChannel to sync with student.html tabs
  const code = LiveGame.generateCode();
  let players = {}, questionIdx = 0, phase = 'lobby'; // lobby | question | results | end
  const pool = shuffle(words).slice(0, 10);
  let answerMap = {}; // playerName -> answer
  let currentChoices = [];

  const getPlayerScores = () => Object.fromEntries(Object.entries(players).map(([n, p]) => [n, p.score]));
  const getLeaderboard = () => Object.entries(players).map(([n, p]) => ({ name: n, score: p.score })).sort((a, b) => b.score - a.score);

  const broadcast = (msg) => LiveGame.send({ ...msg, code });

  const prepareQuestion = () => {
    const target = pool[questionIdx];
    const distractors = shuffle(WORDS.filter(x => x.w !== target.w)).slice(0, 3);
    currentChoices = shuffle([target, ...distractors]);
    answerMap = {};
  };

  const drawHost = () => {
    if (phase === 'lobby') {
      stage.replaceChildren(
        h('div', { class:'stage-top' },
          h('strong', { class:'condensed', style:{fontSize:'1.35rem'} }, '📱 LIVE QUIZ  ·  LOBBY'),
          h('button', { class:'btn btn-sm', onclick:() => { broadcast({type:'end'}); stage.dataset.exitFn?.(); } }, 'Exit')
        ),
        h('div', { style:{textAlign:'center',padding:'1.5rem',background:'var(--stage-soft)',borderRadius:'8px',marginBottom:'1rem'} },
          h('p', { style:{color:'var(--ink-dim)',marginBottom:'0.5rem'} }, 'Students: open student.html and enter this room code'),
          h('div', { class:'live-code', style:{display:'inline-block',margin:'0.5rem auto'} }, code),
          h('p', { class:'mono', style:{color:'var(--ink-dim)',fontSize:'0.85rem',marginTop:'0.5rem'} }, `${Object.keys(players).length} player(s) joined`)
        ),
        h('div', { id:'player-list', style:{display:'flex',gap:'0.5rem',flexWrap:'wrap',marginBottom:'1rem'} },
          ...Object.keys(players).map(n => h('span', { class:'chip active' }, n))
        ),
        h('button', {
          class: 'btn btn-primary btn-lg',
          disabled: Object.keys(players).length === 0,
          onclick: () => {
            phase = 'question';
            prepareQuestion();
            broadcast({
              type: 'question',
              q: questionIdx,
              word: pool[questionIdx],
              choices: currentChoices,
              totalQ: pool.length,
              scores: getPlayerScores()
            });
            drawHost();
          }
        }, Object.keys(players).length === 0 ? 'Waiting for players...' : `Start Game (${Object.keys(players).length} players) →`)
      );
    } else if (phase === 'question') {
      const target = pool[questionIdx];
      const answered = Object.keys(answerMap).length;
      const total = Object.keys(players).length;

      stage.replaceChildren(
        h('div', { class:'stage-top' },
          h('strong', { class:'condensed', style:{fontSize:'1.35rem'} }, `Q ${questionIdx+1} OF ${pool.length}`),
          h('div', { style:{display:'flex',gap:'0.75rem',alignItems:'center'} },
            h('span', { class:'mono', style:{color:'var(--accent)'} }, `${answered}/${total} answered`),
            h('button', { class:'btn btn-sm', onclick:() => {
              phase = 'results';
              broadcast({
                type: 'reveal',
                answer: target.w,
                choices: currentChoices,
                scores: getPlayerScores()
              });
              drawHost();
            } }, 'Reveal →')
          )
        ),
        h('div', { style:{textAlign:'center',padding:'1.5rem',background:'var(--stage-soft)',borderRadius:'8px',marginBottom:'1rem'} },
          h('p', { class:'mono', style:{color:'var(--ink-dim)',fontSize:'0.82rem'} }, 'WHAT WORD MEANS:'),
          h('div', { style:{fontSize:'1.5rem',fontWeight:'600',marginTop:'0.25rem'} }, target.d)
        ),
        h('div', { style:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'0.75rem'} },
          ...currentChoices.map((c,ci) => h('div', {
            style:{padding:'1rem',borderRadius:'8px',fontWeight:'700',fontSize:'1.1rem',background:['#E53E3E','#3182CE','#D69E2E','#38A169'][ci],color:'#fff'}
          }, c.w))
        )
      );
    } else if (phase === 'results') {
      const target = pool[questionIdx];
      const scores = getLeaderboard();
      stage.replaceChildren(
        h('div', { class:'stage-top' },
          h('strong', { class:'condensed', style:{fontSize:'1.35rem'} }, `RESULTS  ·  Q ${questionIdx+1}`),
          h('button', { class:'btn btn-primary', onclick:() => {
            questionIdx++;
            if (questionIdx >= pool.length) {
              phase = 'end';
              broadcast({
                type: 'end',
                scores: getPlayerScores(),
                leaderboard: getLeaderboard()
              });
              drawHost();
            } else {
              phase = 'question';
              prepareQuestion();
              broadcast({
                type: 'question',
                q: questionIdx,
                word: pool[questionIdx],
                choices: currentChoices,
                totalQ: pool.length,
                scores: getPlayerScores()
              });
              drawHost();
            }
          } }, questionIdx+1 >= pool.length ? 'Show Final Scores →' : 'Next Question →')
        ),
        h('p', { style:{color:'var(--accent)',fontWeight:'700',marginBottom:'0.75rem'} }, `Answer: ${target.w} — ${target.d}`),
        h('div', { style:{display:'grid',gap:'0.4rem'} },
          ...(scores.length === 0
            ? [h('div', { style:{padding:'1rem',textAlign:'center',color:'var(--ink-dim)',fontStyle:'italic'} }, 'No student responses recorded yet.')]
            : scores.slice(0,8).map((p,i) => h('div', {
                style:{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'0.5rem 0.75rem',background:'var(--stage-soft)',borderRadius:'6px',border:'1px solid var(--stage-line)'}
              },
                h('span', {}, `${i+1}. ${p.name}`),
                h('span', { class:'mono', style:{color:'var(--accent)'} }, String(p.score))
              ))
          )
        )
      );
    } else {
      const scores = getLeaderboard();
      stage.replaceChildren(
        h('div', { class:'stage-top' },
          h('strong', { class:'condensed', style:{fontSize:'1.35rem'} }, '🏆 FINAL SCORES'),
          h('button', { class:'btn btn-sm', onclick:() => stage.dataset.exitFn?.() }, 'Exit')
        ),
        h('div', { style:{display:'grid',gap:'0.4rem'} },
          ...(scores.length === 0
            ? [h('div', { style:{padding:'1rem',textAlign:'center',color:'var(--ink-dim)',fontStyle:'italic'} }, 'No student scores recorded.')]
            : scores.map((p,i) => h('div', {
                style:{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'0.65rem 1rem',background:i===0?'rgba(255,196,0,0.12)':'var(--stage-soft)',borderRadius:'6px',border:`1px solid ${i===0?'var(--accent)':'var(--stage-line)'}`}
              },
                h('span', { style:{fontWeight:'700',fontSize:'1.1rem'} }, `${i===0?'🥇':i===1?'🥈':i===2?'🥉':String(i+1)+'.'} ${p.name}`),
                h('span', { class:'condensed', style:{fontSize:'1.6rem',color:'var(--accent)'} }, String(p.score))
              ))
          )
        )
      );
    }
  };

  LiveGame.onMessage(msg => {
    if (msg.code !== code) return;
    if (msg.type === 'join') {
      if (!players[msg.name]) players[msg.name] = { score: 0 };
      drawHost();
    }
    if (msg.type === 'answer' && phase === 'question') {
      const target = pool[questionIdx];
      answerMap[msg.name] = msg.answer;
      if (msg.answer === target.w && players[msg.name]) {
        players[msg.name].score += 100;
      }
      drawHost();
    }
  });

  broadcast({ type:'open', code });
  drawHost();
}

// ── GAME 10: Shop Relay (Team Tug-of-War) ─
function runRelay(stage, words) {
  const code = LiveGame.generateCode();
  const pool = shuffle(words).slice(0, 10);
  let players = {}; // name -> { team: 'red'|'blue', score: 0, streak: 0 }
  let teamScores = { red: 0, blue: 0 };
  let questionIdx = 0;
  let phase = 'lobby'; // lobby | question | results | end
  let answerMap = {};
  let currentChoices = [];
  let roundMeta = null;

  const broadcast = (msg) => LiveGame.send({ ...msg, game: 'relay', code });
  const getPlayerScores = () => Object.fromEntries(Object.entries(players).map(([n, p]) => [n, p.score]));
  const getTeamsMap = () => Object.fromEntries(Object.entries(players).map(([n, p]) => [n, p.team]));
  const getLeaderboard = () => Object.entries(players).map(([n, p]) => ({ name: n, team: p.team, score: p.score })).sort((a, b) => b.score - a.score);

  const makeBlankRegex = (w) => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\w*\\b`, 'i');

  const prepareQuestion = () => {
    const target = pool[questionIdx];
    const distractors = shuffle(WORDS.filter(x => x.w !== target.w)).slice(0, 3);
    currentChoices = shuffle([target, ...distractors]);
    answerMap = {};
    const useWorkOrder = (questionIdx % 2 === 1) && target.t && makeBlankRegex(target.w).test(target.t);
    roundMeta = {
      promptLabel: useWorkOrder ? 'COMPLETE THE WORK ORDER:' : 'WHAT WORD MEANS:',
      promptText: useWorkOrder ? target.t.replace(makeBlankRegex(target.w), '______') : target.d
    };
  };

  const drawTugTrack = () => {
    const total = teamScores.red + teamScores.blue;
    const redPct = total === 0 ? 50 : Math.round((teamScores.red / total) * 100);
    return h('div', { style:{background:'var(--stage-soft)',border:'1px solid var(--stage-line)',borderRadius:'8px',padding:'0.9rem 1rem',marginBottom:'1rem'} },
      h('div', { style:{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'0.45rem',fontWeight:'700'} },
        h('span', { style:{color:'#F56565'} }, `🔧 RED CREW: ${teamScores.red}`),
        h('span', { class:'mono', style:{color:'var(--ink-dim)',fontSize:'0.78rem'} }, 'TUG-OF-WAR TRACK'),
        h('span', { style:{color:'#63B3ED'} }, `⚡ BLUE CREW: ${teamScores.blue}`)
      ),
      h('div', { style:{height:'14px',background:'#2D3748',borderRadius:'999px',overflow:'hidden',display:'flex',border:'1px solid var(--stage-line)'} },
        h('div', { style:{width:`${redPct}%`,background:'linear-gradient(90deg,#C53030,#F56565)',transition:'width 0.4s ease'} }),
        h('div', { style:{width:`${100 - redPct}%`,background:'linear-gradient(90deg,#3182CE,#63B3ED)',transition:'width 0.4s ease'} })
      )
    );
  };

  const drawHost = () => {
    if (phase === 'lobby') {
      const entries = Object.entries(players);
      const redList = entries.filter(([, p]) => p.team === 'red').map(([n]) => n);
      const blueList = entries.filter(([, p]) => p.team === 'blue').map(([n]) => n);
      stage.replaceChildren(
        h('div', { class:'stage-top' },
          h('strong', { class:'condensed', style:{fontSize:'1.35rem'} }, '🏗️ SHOP RELAY (TEAM TUG-OF-WAR)'),
          h('button', { class:'btn btn-sm', onclick:() => stage.dataset.exitFn?.() }, 'Exit')
        ),
        h('div', { style:{textAlign:'center',padding:'1rem 1rem 1.25rem'} },
          h('p', { style:{color:'var(--ink-dim)',marginBottom:'0.4rem'} }, 'Students: open student.html and enter this room code (auto-assigned to Red or Blue Crew):'),
          h('div', { class:'live-code' }, code),
          h('div', { style:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'0.75rem',margin:'1rem 0',textAlign:'left'} },
            h('div', { style:{background:'rgba(229,62,62,0.12)',border:'1px solid rgba(229,62,62,0.45)',borderRadius:'8px',padding:'0.75rem'} },
              h('div', { style:{fontWeight:'700',color:'#F56565',marginBottom:'0.4rem'} }, `🔧 RED CREW (${redList.length})`),
              h('div', { style:{display:'flex',gap:'0.4rem',flexWrap:'wrap'} },
                ...(redList.length === 0
                  ? [h('span', { style:{color:'var(--ink-dim)',fontSize:'0.85rem'} }, 'Waiting…')]
                  : redList.map(n => h('button', {
                      class:'score-badge',
                      title:'Click to swap to Blue Crew',
                      style:{cursor:'pointer',border:'1px solid rgba(255,255,255,0.2)'},
                      onclick:() => {
                        players[n].team = 'blue';
                        broadcast({ type:'team', name:n, team:'blue', teams:getTeamsMap() });
                        drawHost();
                      }
                    }, `${n} ⇄`)))
              )
            ),
            h('div', { style:{background:'rgba(49,130,206,0.12)',border:'1px solid rgba(49,130,206,0.45)',borderRadius:'8px',padding:'0.75rem'} },
              h('div', { style:{fontWeight:'700',color:'#63B3ED',marginBottom:'0.4rem'} }, `⚡ BLUE CREW (${blueList.length})`),
              h('div', { style:{display:'flex',gap:'0.4rem',flexWrap:'wrap'} },
                ...(blueList.length === 0
                  ? [h('span', { style:{color:'var(--ink-dim)',fontSize:'0.85rem'} }, 'Waiting…')]
                  : blueList.map(n => h('button', {
                      class:'score-badge',
                      title:'Click to swap to Red Crew',
                      style:{cursor:'pointer',border:'1px solid rgba(255,255,255,0.2)'},
                      onclick:() => {
                        players[n].team = 'red';
                        broadcast({ type:'team', name:n, team:'red', teams:getTeamsMap() });
                        drawHost();
                      }
                    }, `${n} ⇄`)))
              )
            )
          ),
          h('p', { class:'mono', style:{color:'var(--ink-dim)',fontSize:'0.78rem',marginBottom:'0.75rem'} }, 'Tip: click any student name to swap teams before starting.'),
          h('button', {
            class:'btn btn-primary btn-lg',
            onclick:() => {
              phase = 'question';
              prepareQuestion();
              broadcast({
                type: 'question',
                q: questionIdx,
                word: pool[questionIdx],
                promptLabel: roundMeta.promptLabel,
                promptText: roundMeta.promptText,
                choices: currentChoices,
                totalQ: pool.length,
                scores: getPlayerScores(),
                teams: getTeamsMap(),
                teamScores
              });
              drawHost();
            }
          }, `Start Relay (${entries.length} players) →`)
        )
      );
    } else if (phase === 'question') {
      const target = pool[questionIdx];
      const answered = Object.keys(answerMap).length;
      const total = Object.keys(players).length;
      stage.replaceChildren(
        h('div', { class:'stage-top' },
          h('strong', { class:'condensed', style:{fontSize:'1.35rem'} }, `RELAY ROUND ${questionIdx + 1} OF ${pool.length}`),
          h('div', { style:{display:'flex',gap:'0.75rem',alignItems:'center'} },
            h('span', { class:'mono', style:{color:'var(--accent)'} }, `${answered}/${total} answered`),
            h('button', { class:'btn btn-sm', onclick:() => {
              phase = 'results';
              broadcast({
                type: 'reveal',
                answer: target.w,
                choices: currentChoices,
                scores: getPlayerScores(),
                teams: getTeamsMap(),
                teamScores
              });
              drawHost();
            } }, 'Reveal →')
          )
        ),
        drawTugTrack(),
        h('div', { style:{textAlign:'center',padding:'1.5rem',background:'var(--stage-soft)',borderRadius:'8px',marginBottom:'1rem'} },
          h('p', { class:'mono', style:{color:'var(--ink-dim)',fontSize:'0.82rem'} }, roundMeta.promptLabel),
          h('div', { style:{fontSize:'1.45rem',fontWeight:'600',marginTop:'0.25rem'} }, roundMeta.promptText)
        ),
        h('div', { style:{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'0.75rem'} },
          ...currentChoices.map((c, ci) => h('div', {
            style:{padding:'1rem',borderRadius:'8px',fontWeight:'700',fontSize:'1.1rem',background:['#E53E3E','#3182CE','#D69E2E','#38A169'][ci],color:'#fff'}
          }, c.w))
        )
      );
    } else if (phase === 'results') {
      const target = pool[questionIdx];
      const scores = getLeaderboard();
      stage.replaceChildren(
        h('div', { class:'stage-top' },
          h('strong', { class:'condensed', style:{fontSize:'1.35rem'} }, `ROUND ${questionIdx + 1} RESULTS`),
          h('button', { class:'btn btn-primary', onclick:() => {
            questionIdx++;
            if (questionIdx >= pool.length) {
              phase = 'end';
              const winner = teamScores.red === teamScores.blue ? 'tie' : (teamScores.red > teamScores.blue ? 'red' : 'blue');
              broadcast({
                type: 'end',
                winner,
                teamScores,
                scores: getPlayerScores(),
                leaderboard: getLeaderboard(),
                teams: getTeamsMap()
              });
              drawHost();
            } else {
              phase = 'question';
              prepareQuestion();
              broadcast({
                type: 'question',
                q: questionIdx,
                word: pool[questionIdx],
                promptLabel: roundMeta.promptLabel,
                promptText: roundMeta.promptText,
                choices: currentChoices,
                totalQ: pool.length,
                scores: getPlayerScores(),
                teams: getTeamsMap(),
                teamScores
              });
              drawHost();
            }
          } }, questionIdx + 1 >= pool.length ? 'Show Final Results →' : 'Next Round →')
        ),
        drawTugTrack(),
        h('p', { style:{color:'var(--accent)',fontWeight:'700',marginBottom:'0.75rem'} }, `Answer: ${target.w} — ${target.d}`),
        h('div', { style:{display:'grid',gap:'0.4rem'} },
          ...(scores.length === 0
            ? [h('div', { style:{padding:'1rem',textAlign:'center',color:'var(--ink-dim)',fontStyle:'italic'} }, 'No student responses recorded yet.')]
            : scores.slice(0, 8).map((p, i) => h('div', {
                style:{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'0.5rem 0.75rem',background:'var(--stage-soft)',borderRadius:'6px',border:'1px solid var(--stage-line)'}
              },
                h('span', {}, `${i + 1}. ${p.team === 'red' ? '🔧' : '⚡'} ${p.name}`),
                h('span', { class:'mono', style:{color:'var(--accent)'} }, String(p.score))
              ))
          )
        )
      );
    } else {
      const scores = getLeaderboard();
      const winnerTxt = teamScores.red === teamScores.blue
        ? '🤝 TIE GAME!'
        : (teamScores.red > teamScores.blue ? '🏆 🔧 RED CREW WINS!' : '🏆 ⚡ BLUE CREW WINS!');
      stage.replaceChildren(
        h('div', { class:'stage-top' },
          h('strong', { class:'condensed', style:{fontSize:'1.35rem'} }, winnerTxt),
          h('button', { class:'btn btn-sm', onclick:() => stage.dataset.exitFn?.() }, 'Exit')
        ),
        drawTugTrack(),
        h('p', { class:'mono', style:{color:'var(--ink-dim)',fontSize:'0.82rem',marginBottom:'0.5rem'} }, 'TOP CONTRIBUTORS (MVPs):'),
        h('div', { style:{display:'grid',gap:'0.4rem'} },
          ...(scores.length === 0
            ? [h('div', { style:{padding:'1rem',textAlign:'center',color:'var(--ink-dim)',fontStyle:'italic'} }, 'No student scores recorded.')]
            : scores.map((p, i) => h('div', {
                style:{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'0.65rem 1rem',background:i===0?'rgba(255,196,0,0.12)':'var(--stage-soft)',borderRadius:'6px',border:`1px solid ${i===0?'var(--accent)':'var(--stage-line)'}`}
              },
                h('span', { style:{fontWeight:'700',fontSize:'1.1rem'} }, `${i===0?'🥇':i===1?'🥈':i===2?'🥉':String(i+1)+'.'} ${p.team === 'red' ? '🔧' : '⚡'} ${p.name}`),
                h('span', { class:'condensed', style:{fontSize:'1.6rem',color:'var(--accent)'} }, String(p.score))
              ))
          )
        )
      );
    }
  };

  LiveGame.onMessage(msg => {
    if (msg.code !== code) return;
    if (msg.type === 'join') {
      if (!players[msg.name]) {
        const redCount = Object.values(players).filter(p => p.team === 'red').length;
        const blueCount = Object.values(players).filter(p => p.team === 'blue').length;
        const team = redCount <= blueCount ? 'red' : 'blue';
        players[msg.name] = { team, score: 0, streak: 0 };
        broadcast({ type:'team', name:msg.name, team, teams:getTeamsMap() });
      }
      drawHost();
    }
    if (msg.type === 'answer' && phase === 'question') {
      const target = pool[questionIdx];
      if (answerMap[msg.name] !== undefined) return;
      answerMap[msg.name] = msg.answer;
      const p = players[msg.name];
      if (p) {
        if (msg.answer === target.w) {
          p.streak += 1;
          const pts = p.streak >= 2 ? 150 : 100;
          p.score += pts;
          teamScores[p.team] += pts;
        } else {
          p.streak = 0;
        }
      }
      drawHost();
    }
  });

  broadcast({ type:'open', code });
  drawHost();
}

// ── GAME 11: Quality Control (Find the Impostor) ─
function runImpostor(stage, words) {
  const code = LiveGame.generateCode();
  const pool = shuffle(words).slice(0, 10);
  let players = {}; // name -> { score: 0 }
  let questionIdx = 0;
  let phase = 'lobby'; // lobby | question | results | end
  let answerMap = {};
  let roundData = null;

  const broadcast = (msg) => LiveGame.send({ ...msg, game: 'impostor', code });
  const getPlayerScores = () => Object.fromEntries(Object.entries(players).map(([n, p]) => [n, p.score]));
  const getLeaderboard = () => Object.entries(players).map(([n, p]) => ({ name: n, score: p.score })).sort((a, b) => b.score - a.score);

  const makeRegex = (w) => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\w*\\b`, 'i');

  const prepareRound = () => {
    const impostorWord = pool[questionIdx];
    const samePos = WORDS.filter(x => x.w !== impostorWord.w && x.pos === impostorWord.pos && x.t && makeRegex(x.w).test(x.t));
    const anyDonor = WORDS.filter(x => x.w !== impostorWord.w && x.t && makeRegex(x.w).test(x.t));
    const donorWord = shuffle(samePos.length > 0 ? samePos : anyDonor)[0];

    const impostorText = donorWord.t.replace(makeRegex(donorWord.w), impostorWord.w.toUpperCase());
    const validWords = shuffle(WORDS.filter(x => x.w !== impostorWord.w && x.w !== donorWord.w && x.t)).slice(0, 3);

    const rawItems = shuffle([
      { isImpostor: true, word: impostorWord.w, text: impostorText },
      ...validWords.map(vw => ({
        isImpostor: false,
        word: vw.w,
        text: vw.t.replace(makeRegex(vw.w), m => m.toUpperCase())
      }))
    ]);

    const keys = ['A', 'B', 'C', 'D'];
    const options = rawItems.map((item, idx) => ({ ...item, key: keys[idx] }));
    const correct = options.find(o => o.isImpostor);

    roundData = {
      options,
      correctKey: correct.key,
      impostorWord,
      donorWord,
      choices: options.map(o => ({ w: o.key, label: `${o.key}. ${o.text}` }))
    };
    answerMap = {};
  };

  const drawHost = () => {
    if (phase === 'lobby') {
      const names = Object.keys(players);
      stage.replaceChildren(
        h('div', { class:'stage-top' },
          h('strong', { class:'condensed', style:{fontSize:'1.35rem'} }, '🕵️ QUALITY CONTROL (FIND THE IMPOSTOR)'),
          h('button', { class:'btn btn-sm', onclick:() => stage.dataset.exitFn?.() }, 'Exit')
        ),
        h('div', { style:{textAlign:'center',padding:'1.5rem'} },
          h('p', { style:{color:'var(--ink-dim)',marginBottom:'0.5rem'} }, 'Students: open student.html and enter this room code:'),
          h('div', { class:'live-code' }, code),
          h('div', { style:{display:'flex',gap:'0.5rem',flexWrap:'wrap',justifyContent:'center',margin:'1rem 0'} },
            ...(names.length === 0
              ? [h('p', { style:{color:'var(--ink-dim)',fontStyle:'italic'} }, 'Waiting for inspectors to join…')]
              : names.map(n => h('span', { class:'score-badge' }, n)))
          ),
          h('button', {
            class:'btn btn-primary btn-lg',
            onclick:() => {
              phase = 'question';
              prepareRound();
              broadcast({
                type: 'question',
                q: questionIdx,
                word: roundData.impostorWord,
                promptLabel: 'QUALITY CONTROL — SPOT THE IMPOSTOR:',
                promptText: 'Which sentence uses the highlighted word INCORRECTLY?',
                choices: roundData.choices,
                totalQ: pool.length,
                scores: getPlayerScores()
              });
              drawHost();
            }
          }, `Start Inspection (${names.length} joined) →`)
        )
      );
    } else if (phase === 'question') {
      const answered = Object.keys(answerMap).length;
      const total = Object.keys(players).length;
      stage.replaceChildren(
        h('div', { class:'stage-top' },
          h('strong', { class:'condensed', style:{fontSize:'1.35rem'} }, `INSPECTION ${questionIdx + 1} OF ${pool.length}`),
          h('div', { style:{display:'flex',gap:'0.75rem',alignItems:'center'} },
            h('span', { class:'mono', style:{color:'var(--accent)'} }, `${answered}/${total} answered`),
            h('button', { class:'btn btn-sm', onclick:() => {
              phase = 'results';
              broadcast({
                type: 'reveal',
                answer: roundData.correctKey,
                choices: roundData.choices,
                scores: getPlayerScores()
              });
              drawHost();
            } }, 'Reveal Impostor →')
          )
        ),
        h('div', { style:{textAlign:'center',padding:'1rem',background:'var(--stage-soft)',borderRadius:'8px',marginBottom:'1rem'} },
          h('p', { class:'mono', style:{color:'var(--ink-dim)',fontSize:'0.82rem'} }, 'QUALITY CONTROL — SPOT THE IMPOSTOR:'),
          h('div', { style:{fontSize:'1.25rem',fontWeight:'600',marginTop:'0.2rem'} }, '3 sentences use their word properly. 1 is the Impostor!')
        ),
        h('div', { style:{display:'grid',gap:'0.65rem'} },
          ...roundData.options.map((opt, ci) => h('div', {
            style:{padding:'0.9rem 1rem',borderRadius:'8px',fontWeight:'600',fontSize:'1rem',lineHeight:'1.4',background:['#E53E3E','#3182CE','#D69E2E','#38A169'][ci],color:ci===2?'#111':'#fff'}
          }, `${opt.key}. ${opt.text}`))
        )
      );
    } else if (phase === 'results') {
      const scores = getLeaderboard();
      const imp = roundData.impostorWord;
      const don = roundData.donorWord;
      stage.replaceChildren(
        h('div', { class:'stage-top' },
          h('strong', { class:'condensed', style:{fontSize:'1.35rem'} }, `RESULTS · INSPECTION ${questionIdx + 1}`),
          h('button', { class:'btn btn-primary', onclick:() => {
            questionIdx++;
            if (questionIdx >= pool.length) {
              phase = 'end';
              broadcast({
                type: 'end',
                scores: getPlayerScores(),
                leaderboard: getLeaderboard()
              });
              drawHost();
            } else {
              phase = 'question';
              prepareRound();
              broadcast({
                type: 'question',
                q: questionIdx,
                word: roundData.impostorWord,
                promptLabel: 'QUALITY CONTROL — SPOT THE IMPOSTOR:',
                promptText: 'Which sentence uses the highlighted word INCORRECTLY?',
                choices: roundData.choices,
                totalQ: pool.length,
                scores: getPlayerScores()
              });
              drawHost();
            }
          } }, questionIdx + 1 >= pool.length ? 'Show Final Scores →' : 'Next Inspection →')
        ),
        h('div', { style:{padding:'0.9rem 1rem',background:'rgba(255,196,0,0.12)',border:'1px solid var(--accent)',borderRadius:'8px',marginBottom:'0.85rem'} },
          h('div', { style:{color:'var(--accent)',fontWeight:'700',marginBottom:'0.25rem'} }, `🕵️ Impostor was ${roundData.correctKey}: "${imp.w.toUpperCase()}"`),
          h('div', { style:{fontSize:'0.95rem',color:'#FFF'} }, `"${imp.w}" means: ${imp.d}. (The word that belonged there was "${don.w}".)`)
        ),
        h('div', { style:{display:'grid',gap:'0.4rem'} },
          ...(scores.length === 0
            ? [h('div', { style:{padding:'1rem',textAlign:'center',color:'var(--ink-dim)',fontStyle:'italic'} }, 'No student responses recorded yet.')]
            : scores.slice(0, 8).map((p, i) => h('div', {
                style:{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'0.5rem 0.75rem',background:'var(--stage-soft)',borderRadius:'6px',border:'1px solid var(--stage-line)'}
              },
                h('span', {}, `${i + 1}. ${p.name}`),
                h('span', { class:'mono', style:{color:'var(--accent)'} }, String(p.score))
              ))
          )
        )
      );
    } else {
      const scores = getLeaderboard();
      stage.replaceChildren(
        h('div', { class:'stage-top' },
          h('strong', { class:'condensed', style:{fontSize:'1.35rem'} }, '🏆 TOP INSPECTORS'),
          h('button', { class:'btn btn-sm', onclick:() => stage.dataset.exitFn?.() }, 'Exit')
        ),
        h('div', { style:{display:'grid',gap:'0.4rem'} },
          ...(scores.length === 0
            ? [h('div', { style:{padding:'1rem',textAlign:'center',color:'var(--ink-dim)',fontStyle:'italic'} }, 'No student scores recorded.')]
            : scores.map((p, i) => h('div', {
                style:{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'0.65rem 1rem',background:i===0?'rgba(255,196,0,0.12)':'var(--stage-soft)',borderRadius:'6px',border:`1px solid ${i===0?'var(--accent)':'var(--stage-line)'}`}
              },
                h('span', { style:{fontWeight:'700',fontSize:'1.1rem'} }, `${i===0?'🥇':i===1?'🥈':i===2?'🥉':String(i+1)+'.'} ${p.name}`),
                h('span', { class:'condensed', style:{fontSize:'1.6rem',color:'var(--accent)'} }, String(p.score))
              ))
          )
        )
      );
    }
  };

  LiveGame.onMessage(msg => {
    if (msg.code !== code) return;
    if (msg.type === 'join') {
      if (!players[msg.name]) players[msg.name] = { score: 0 };
      drawHost();
    }
    if (msg.type === 'answer' && phase === 'question') {
      if (answerMap[msg.name] !== undefined) return;
      answerMap[msg.name] = msg.answer;
      if (msg.answer === roundData.correctKey && players[msg.name]) {
        players[msg.name].score += 100;
      }
      drawHost();
    }
  });

  broadcast({ type:'open', code });
  drawHost();
}
