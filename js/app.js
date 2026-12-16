// ============================================================
// TIER 2 TOOLBOX — Shared App State & Utilities
// ============================================================

// ── Storage Keys ──────────────────────────
const KEYS = {
  classSet: 't2t_class_set',
  teacherAuth: 't2t_teacher_auth',
  periods: 't2t_periods',
  periodSets: 't2t_period_sets',
  studentScores: 't2t_student_scores',
  gameScope: 't2t_game_scope'
};

// ── Teacher Auth (simple PIN per session) ─
const Auth = {
  PIN: '1234', // default; teachers set their own in teacher.html
  get isLoggedIn() { return sessionStorage.getItem(KEYS.teacherAuth) === 'ok'; },
  login(pin) {
    const stored = localStorage.getItem('t2t_pin') || this.PIN;
    if (pin === stored) { sessionStorage.setItem(KEYS.teacherAuth, 'ok'); return true; }
    return false;
  },
  logout() { sessionStorage.removeItem(KEYS.teacherAuth); },
  setPin(pin) { localStorage.setItem('t2t_pin', pin); }
};

// ── Class Set ─────────────────────────────
const ClassSet = {
  _get() { try { return new Set(JSON.parse(localStorage.getItem(KEYS.classSet) || '[]')); } catch { return new Set(); } },
  _save(set) { localStorage.setItem(KEYS.classSet, JSON.stringify([...set])); },
  get size() { return this._get().size; },
  has(w) { return this._get().has(w); },
  toggle(w) { const s = this._get(); s.has(w) ? s.delete(w) : s.add(w); this._save(s); },
  add(w) { const s = this._get(); s.add(w); this._save(s); },
  remove(w) { const s = this._get(); s.delete(w); this._save(s); },
  clear() { this._save(new Set()); },
  getAll() { return this._get(); },
  getWords() { return WORDS.filter(w => this._get().has(w.w)); }
};

// ── Periods ───────────────────────────────
const Periods = {
  default: ['Period 1','Period 2','Period 3','Period 4','Period 5'],
  get() { try { return JSON.parse(localStorage.getItem(KEYS.periods)) || this.default; } catch { return this.default; } },
  save(arr) { localStorage.setItem(KEYS.periods, JSON.stringify(arr)); },
  getSet(period) { try { const all = JSON.parse(localStorage.getItem(KEYS.periodSets) || '{}'); return new Set(all[period] || []); } catch { return new Set(); } },
  saveSet(period, set) { try { const all = JSON.parse(localStorage.getItem(KEYS.periodSets) || '{}'); all[period] = [...set]; localStorage.setItem(KEYS.periodSets, JSON.stringify(all)); } catch {} },
  getSetWords(period) { const s = this.getSet(period); return WORDS.filter(w => s.has(w.w)); }
};

// ── Student Scores ────────────────────────
const Scores = {
  get() { try { return JSON.parse(localStorage.getItem(KEYS.studentScores) || '[]'); } catch { return []; } },
  add(entry) { const arr = this.get(); arr.unshift({ ...entry, ts: Date.now() }); localStorage.setItem(KEYS.studentScores, JSON.stringify(arr.slice(0, 100))); },
  clear() { localStorage.removeItem(KEYS.studentScores); }
};

// ── Live Game Session (BroadcastChannel) ──
const LiveGame = {
  channel: null,
  _ch() { if (!this.channel) this.channel = new BroadcastChannel('t2t_live'); return this.channel; },
  send(msg) { try { this._ch().postMessage(msg); } catch(e) {} },
  onMessage(fn) { this._ch().onmessage = e => fn(e.data); },
  generateCode() { return Math.floor(1000 + Math.random() * 9000).toString(); }
};

// ── Auto word-count pills ─────────────────
// Any element with class "word-count-pill" gets WORDS.length injected.
// Runs after data.js (which defines WORDS) is loaded.
(function setWordCountPills() {
  const update = () =>
    document.querySelectorAll('.word-count-pill')
      .forEach(el => el.textContent = WORDS.length);
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', update);
  else update();
})();

// ── Smart Voice Picker ────────────────────
// Priority list: best neural/natural voices first
const VOICE_PREFS = [
  'Google US English',         // Chrome — best free neural voice
  'Microsoft Aria Online',     // Edge — very natural neural
  'Microsoft Aria',
  'Microsoft Jenny Online',    // Edge
  'Microsoft Jenny',
  'Microsoft Guy Online',
  'Microsoft Guy',
  'Samantha',                  // macOS / Safari — clean & clear
  'Karen',                     // macOS Australian
  'Google UK English Female',
  'en-US-Neural2',
  'en-US-Wavenet',
];

let _voiceCache = null;
function getBestVoice() {
  if (_voiceCache) return _voiceCache;
  const voices = window.speechSynthesis.getVoices();
  for (const pref of VOICE_PREFS) {
    const match = voices.find(v => v.name.includes(pref));
    if (match) { _voiceCache = match; return match; }
  }
  // Fallback: any en-US, then any English, then anything
  return voices.find(v => v.lang === 'en-US')
      || voices.find(v => v.lang.startsWith('en'))
      || voices[0]
      || null;
}
// Voices load asynchronously in some browsers
if (window.speechSynthesis) {
  window.speechSynthesis.onvoiceschanged = () => { _voiceCache = null; };
}

// ── speak() — MP3 first, Web Speech fallback ──
function speak(word) {
  // 1. Try local MP3 file (audio/{word}.mp3)
  const src = `audio/${word.toLowerCase().replace(/\s+/g, '-')}.mp3`;
  const audio = new Audio(src);

  const tryWebSpeech = () => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word);
    u.rate  = 0.82;   // slightly slower = clearer for vocabulary
    u.pitch = 1.0;
    u.volume = 1.0;
    const voice = getBestVoice();
    if (voice) u.voice = voice;
    window.speechSynthesis.speak(u);
  };

  audio.addEventListener('error', tryWebSpeech);
  audio.play().catch(tryWebSpeech);
}

// ── DOM Helpers ───────────────────────────
function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') el.className = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (v !== null && v !== undefined && v !== false) el.setAttribute(k, v);
  }
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined) continue;
    el.append(typeof child === 'string' || typeof child === 'number' ? String(child) : child);
  }
  return el;
}
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

// ── Nav active state ──────────────────────
function setNavActive(page) {
  $$('.nav-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.page === page);
  });
}

// ── Smartboard Presentation ───────────────
function present(words, startIdx = 0) {
  if (!words.length) return;
  let idx = startIdx;
  const overlay = h('div', { class: 'pr-overlay' });
  const inner = h('div', { class: 'pr-inner' });
  overlay.append(inner);
  document.body.append(overlay);

  const render = () => {
    const w = words[idx];
    const cog = typeof SPANISH_MAP !== 'undefined' ? SPANISH_MAP[w.w] : w.cog;
    const isCog = typeof COGNATE_SET !== 'undefined' && COGNATE_SET.has(w.w);
    const acad = w.a ? w.a.split(':') : [];
    const acadLabel = acad.length > 1 ? acad[0].trim() : 'In Class';
    const acadText = acad.length > 1 ? acad.slice(1).join(':').trim() : w.a;

    inner.replaceChildren(
      h('div', { class: 'pr-top' },
        h('div', { style: { display:'flex', alignItems:'center', gap:'1rem', flexWrap:'wrap' } },
          h('div', { class: 'brand' },
            h('span', { class: 'brand-badge' }, 'T2T'),
            h('span', {}, 'TIER 2 TOOLBOX')
          ),
          h('span', { class: 'mono', style: { color:'var(--ink-dim)', fontSize:'0.85rem' } }, `${idx+1} / ${words.length}`)
        ),
        h('button', { class: 'btn btn-sm', onclick: () => overlay.remove() }, '✕ Exit')
      ),
      h('div', { class: 'pr-word' }, w.w),
      h('div', { class: 'mono', style: { color:'var(--ink-dim)', fontSize:'1.1rem' } },
        `[ ${w.p} ] · ${w.pos}`
      ),
      cog ? h('div', { class: 'cognate-tag', style: { fontSize:'1.05rem', padding:'0.25rem 0.75rem', marginTop:'0.35rem' } },
        `🇪🇸 Español: ${cog}${isCog ? ' (cognate)' : ''}`
      ) : null,
      h('div', { class: 'pr-def' }, w.d),
      h('div', { class: 'pr-ex' },
        h('strong', { style:{color:'var(--accent)'} }, '🔧 On the job: '), w.t
      ),
      w.a ? h('div', { class: 'pr-ex' },
        h('strong', { style:{color:'var(--blue)'} }, `📚 ${acadLabel}: `), acadText
      ) : null,
      w.f ? h('div', { class: 'mono', style:{ color:'var(--ink-dim)', fontSize:'0.9rem' } },
        `Word family: ${w.f}`
      ) : null,
      h('div', { class: 'pr-nav' },
        h('button', { class: 'btn btn-lg', disabled: idx <= 0, onclick: () => { idx--; render(); } }, '← Prev'),
        h('button', { class: 'btn btn-sm', onclick: () => speak(w.w) }, '🔊'),
        h('button', { class: 'btn btn-primary btn-lg', disabled: idx >= words.length-1, onclick: () => { idx++; render(); } }, 'Next →')
      )
    );
  };

  render();
  document.addEventListener('keydown', function kb(e) {
    if (e.key === 'ArrowRight' && idx < words.length-1) { idx++; render(); }
    if (e.key === 'ArrowLeft'  && idx > 0)              { idx--; render(); }
    if (e.key === 'Escape')  { overlay.remove(); document.removeEventListener('keydown', kb); }
  });
}

// ── Game Word Resolver ────────────────────
function getGameWords(scope) {
  if (!scope || scope === 'all') return [...WORDS];
  if (scope === 'set') return ClassSet.getWords();
  if (scope.startsWith('acad:')) { const c = scope.slice(5); return WORDS.filter(w => w.c.includes(c)); }
  if (scope.startsWith('shop:')) { const s = scope.slice(5); return WORDS.filter(w => w.s.includes(s)); }
  if (scope.startsWith('period:')) { const p = scope.slice(7); return Periods.getSetWords(p); }
  return [...WORDS];
}

// ── Word Suggestion (Teacher Word Submission) ─
const WordSuggest = {
  EMAIL: 'andrew.nemeth@cttech.org',

  createEmailData({ word, pos, def, trade, example, teacher }) {
    const w = (word || '').trim();
    const subject = `[Tier 2 Toolbox] Word Suggestion: ${w}`;
    const lines = [
      `Hi Andy,`,
      ``,
      `I would like to suggest a new Tier 2 vocabulary word to add to the website:`,
      ``,
      `• Word: ${w}`,
      pos ? `• Part of Speech: ${pos}` : `• Part of Speech: (not specified)`,
      def ? `• Meaning / Definition: ${def}` : `• Meaning / Definition: (not specified)`,
      trade ? `• CTE Trade or Academic Area: ${trade}` : `• CTE Trade or Subject: (not specified)`,
      example ? `• Example Sentence: ${example}` : `• Example Sentence: (not specified)`,
      teacher ? `• Suggested By: ${teacher}` : `• Suggested By: CTE / Academic Educator`,
      ``,
      `---`,
      `Sent via Tier 2 Toolbox`
    ];
    const body = lines.join('\n');
    const mailto = `mailto:${this.EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return { to: this.EMAIL, subject, body, mailto, word: w };
  },

  renderForm(container, opts = {}) {
    const { prefillWord = '', isModal = false, onClose = null } = opts;

    const showInputView = (initialWord = prefillWord) => {
      container.replaceChildren(
        isModal ? h('div', { class: 'modal-head' },
          h('div', {},
            h('h3', { class: 'condensed', style: { fontSize: '1.5rem', color: '#FFF', margin: 0 } }, '💡 SUGGEST A NEW WORD'),
            h('p', { style: { color: 'var(--ink-dim)', fontSize: '0.85rem', margin: '0.2rem 0 0' } },
              `Sends email directly to Andy Nemeth (${WordSuggest.EMAIL})`
            )
          ),
          h('button', { class: 'btn btn-sm', onclick: () => onClose?.(), title: 'Close' }, '✕')
        ) : null,

        h('form', {
          class: isModal ? 'modal-body' : '',
          onsubmit: (e) => {
            e.preventDefault();
            const word = container.querySelector('#suggest-word-input').value.trim();
            if (!word) {
              alert('Please enter a word to suggest.');
              return;
            }
            const pos = container.querySelector('#suggest-pos-input').value.trim();
            const def = container.querySelector('#suggest-def-input').value.trim();
            const trade = container.querySelector('#suggest-trade-input').value.trim();
            const example = container.querySelector('#suggest-ex-input').value.trim();
            const teacher = container.querySelector('#suggest-teacher-input').value.trim();

            const data = WordSuggest.createEmailData({ word, pos, def, trade, example, teacher });

            // Launch mailto
            window.location.href = data.mailto;

            // Render success screen
            showSuccessView(data);
          }
        },
          !isModal ? h('div', { style: { marginBottom: '1.25rem' } },
            h('h3', { class: 'condensed', style: { fontSize: '1.5rem', color: '#FFF', margin: '0 0 0.25rem' } }, '💡 SUGGEST A NEW WORD'),
            h('p', { style: { color: 'var(--ink-dim)', fontSize: '0.9rem', margin: 0 } },
              `Use this short form to recommend new Tier 2 academic words. Submissions will be formatted and emailed directly to `,
              h('strong', { class: 'mono', style: { color: 'var(--accent)' } }, WordSuggest.EMAIL),
              '.'
            )
          ) : null,

          h('div', { class: 'form-group' },
            h('label', { for: 'suggest-word-input' }, 'Word to Add *'),
            h('input', {
              id: 'suggest-word-input',
              type: 'text',
              required: true,
              value: initialWord,
              placeholder: 'e.g. fluctuate, calibrate, synthesize, resilient…'
            }),
            h('div', { class: 'form-help' }, 'Enter the base form of the Tier 2 academic word.')
          ),

          h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' } },
            h('div', { class: 'form-group' },
              h('label', { for: 'suggest-pos-input' }, 'Part of Speech'),
              h('select', { id: 'suggest-pos-input' },
                h('option', { value: '' }, 'Select (optional)…'),
                h('option', { value: 'verb' }, 'Verb'),
                h('option', { value: 'adjective' }, 'Adjective'),
                h('option', { value: 'noun' }, 'Noun'),
                h('option', { value: 'adverb' }, 'Adverb')
              )
            ),
            h('div', { class: 'form-group' },
              h('label', { for: 'suggest-trade-input' }, 'CTE Trade or Subject'),
              h('input', {
                id: 'suggest-trade-input',
                type: 'text',
                placeholder: 'e.g. Automotive, Welding, Science…'
              })
            )
          ),

          h('div', { class: 'form-group' },
            h('label', { for: 'suggest-def-input' }, 'Student-Friendly Definition'),
            h('input', {
              id: 'suggest-def-input',
              type: 'text',
              placeholder: 'Clear, concise meaning in plain language…'
            })
          ),

          h('div', { class: 'form-group' },
            h('label', { for: 'suggest-ex-input' }, 'Example Sentence (Shop or Classroom Context)'),
            h('textarea', {
              id: 'suggest-ex-input',
              rows: '2',
              placeholder: 'How would students hear or use this word on the job or in class?'
            })
          ),

          h('div', { class: 'form-group' },
            h('label', { for: 'suggest-teacher-input' }, 'Your Name & School (Optional)'),
            h('input', {
              id: 'suggest-teacher-input',
              type: 'text',
              placeholder: 'e.g. Jane Doe, Platt Tech'
            })
          ),

          h('div', { style: { display: 'flex', gap: '0.75rem', justifyContent: isModal ? 'flex-end' : 'flex-start', marginTop: '1.25rem', flexWrap: 'wrap' } },
            isModal ? h('button', { type: 'button', class: 'btn', onclick: () => onClose?.() }, 'Cancel') : null,
            h('button', { type: 'submit', class: 'btn btn-primary' }, '✉️ Send Email to Andy Nemeth →')
          )
        )
      );
    };

    const showSuccessView = (data) => {
      container.replaceChildren(
        isModal ? h('div', { class: 'modal-head' },
          h('h3', { class: 'condensed', style: { fontSize: '1.5rem', color: 'var(--good)', margin: 0 } }, '✅ EMAIL PREPARED'),
          h('button', { class: 'btn btn-sm', onclick: () => onClose?.() }, '✕')
        ) : null,

        h('div', { class: isModal ? 'modal-body' : 'card card-gold', style: { textAlign: 'center', padding: isModal ? '1.5rem' : '2rem' } },
          h('div', { style: { fontSize: '2.5rem', marginBottom: '0.5rem' } }, '📬'),
          h('h4', { class: 'condensed', style: { fontSize: '1.6rem', color: '#FFF', margin: '0 0 0.5rem' } }, `Ready to Email: "${data.word}"`),
          h('p', { style: { color: 'var(--ink-dim)', fontSize: '0.92rem', marginBottom: '1.25rem', lineHeight: '1.5', maxWidth: '500px', margin: '0 auto 1.25rem' } },
            'Your default email app has been opened with this suggestion addressed to ',
            h('strong', { class: 'mono', style: { color: 'var(--accent)' } }, WordSuggest.EMAIL),
            '. Just press Send in your email client!'
          ),
          h('div', { style: { background: 'var(--surface-soft)', border: '1px solid var(--line)', borderRadius: '6px', padding: '0.85rem 1rem', textAlign: 'left', marginBottom: '1.25rem', fontSize: '0.82rem', whiteSpace: 'pre-wrap', maxHeight: '150px', overflowY: 'auto', color: 'var(--ink)', fontFamily: 'IBM Plex Mono, monospace' } },
            `To: ${data.to}\nSubject: ${data.subject}\n\n${data.body}`
          ),
          h('div', { style: { display: 'flex', gap: '0.65rem', justifyContent: 'center', flexWrap: 'wrap' } },
            h('button', { class: 'btn btn-primary', onclick: () => { window.location.href = data.mailto; } }, '✉️ Open Email App Again'),
            h('button', { class: 'btn', id: 'suggest-copy-btn', onclick: function() {
              const fullText = `To: ${data.to}\nSubject: ${data.subject}\n\n${data.body}`;
              if (navigator.clipboard?.writeText) {
                navigator.clipboard.writeText(fullText).then(() => {
                  this.textContent = '✓ Copied to Clipboard!';
                  setTimeout(() => { this.textContent = '📋 Copy Details'; }, 2500);
                }).catch(() => {
                  prompt('Copy details below:', fullText);
                });
              } else {
                prompt('Copy details below:', fullText);
              }
            }}, '📋 Copy Details'),
            h('button', { class: 'btn', onclick: () => showInputView('') }, 'Suggest Another Word'),
            isModal ? h('button', { class: 'btn', onclick: () => onClose?.() }, 'Done') : null
          )
        )
      );
    };

    showInputView();
  },

  openModal(prefillWord = '') {
    document.getElementById('suggest-modal-overlay')?.remove();

    const overlay = h('div', {
      id: 'suggest-modal-overlay',
      class: 'modal-overlay',
      onclick: (e) => { if (e.target === overlay) overlay.remove(); }
    });

    const box = h('div', { class: 'modal-box' });
    overlay.append(box);

    const closeModal = () => {
      overlay.remove();
      document.removeEventListener('keydown', onEsc);
    };

    const onEsc = (e) => {
      if (e.key === 'Escape') closeModal();
    };
    document.addEventListener('keydown', onEsc);

    this.renderForm(box, { prefillWord, isModal: true, onClose: closeModal });
    document.body.append(overlay);

    setTimeout(() => {
      box.querySelector('#suggest-word-input')?.focus();
    }, 60);
  }
};

window.WordSuggest = WordSuggest;
window.openSuggestModal = (prefillWord = '') => WordSuggest.openModal(prefillWord);
