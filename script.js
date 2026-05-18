const STORAGE_KEY = 'siwoohoy-state';
function loadState() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
  catch (e) { return {}; }
}
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
let state = {
  cur: 0,
  selectedConnector: null,
  builder: { sIdx: 0, built: [] },
  quiz: { qIdx: 0, score: 0 }
};
const slides = document.querySelectorAll('.slide');
const dotsEl = document.getElementById('dots');
const prog = document.getElementById('progress-bar');
let cur = 0;
const storedState = loadState();
if (storedState.cur !== undefined) state.cur = storedState.cur;
if (storedState.selectedConnector !== undefined) state.selectedConnector = storedState.selectedConnector;
if (storedState.builder !== undefined) state.builder = storedState.builder;
if (storedState.quiz !== undefined) state.quiz = storedState.quiz;
slides.forEach((_, i) => {
  const d = document.createElement('div');
  d.className = 'dot' + (i === 0 ? ' active' : '');
  d.onclick = () => goTo(i);
  dotsEl.appendChild(d);
});
function goTo(n) {
  slides[cur].classList.remove('active');
  document.querySelectorAll('.dot')[cur].classList.remove('active');
  cur = Math.max(0, Math.min(n, slides.length - 1));
  slides[cur].classList.add('active');
  document.querySelectorAll('.dot')[cur].classList.add('active');
  prog.style.width = ((cur + 1) / slides.length * 100) + '%';
  state.cur = cur;
  saveState();
}
document.getElementById('next').onclick = () => goTo(cur + 1);
document.getElementById('prev').onclick = () => goTo(cur - 1);
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') goTo(cur + 1);
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') goTo(cur - 1);
});
goTo(state.cur);
const connectors = {
  'Cuando': { meaning: '⏰ When — used for a specific moment', ex: '"Cuando era niño, jugaba afuera todos los días."' },
  'Mientras': { meaning: '⏩ While — two things at the same time', ex: '"Mientras tú dormías, yo hacía la tarea."' },
  'Al tiempo que': { meaning: '🔀 At the same time as', ex: '"Al tiempo que llovía, nosotros cantábamos adentro."' },
  'Mientras que': { meaning: '🔀 While / whereas (emphasizes contrast)', ex: '"Mientras que ella estudiaba, él jugaba videojuegos."' },
  'En aquel entonces': { meaning: '📅 Back then / in those days', ex: '"En aquel entonces no existían los celulares."' }
};
const chipsEl = document.getElementById('con-chips');
const meaningEl = document.getElementById('chip-meaning');
Object.entries(connectors).forEach(([k, v]) => {
  const c = document.createElement('div');
  c.className = 'chip';
  c.textContent = k;
  c.onclick = function() {
    document.querySelectorAll('.chip').forEach(x => x.classList.remove('sel'));
    this.classList.add('sel');
    state.selectedConnector = k;
    saveState();
    meaningEl.innerHTML = `<div><div style="font-weight:700;font-size:15px;margin-bottom:4px;">${v.meaning}</div><div style="font-size:14px;color:#94a3b8;font-style:italic;">${v.ex}</div></div>`;
  };
  chipsEl.appendChild(c);
});
if (state.selectedConnector) {
  const selectedChip = Array.from(document.querySelectorAll('.chip')).find(x => x.textContent === state.selectedConnector);
  if (selectedChip) selectedChip.click();
}
const tlData = [
  { color: '#6366f1', label: '📵  Sin celulares', text: 'La gente no tenía teléfonos inteligentes ni redes sociales. Usaban teléfonos de casa.' },
  { color: '#10b981', label: '✈️  Transporte', text: 'Muchas personas viajaban en tren o barco para ir a otros países. Los vuelos eran muy caros.' },
  { color: '#f59e0b', label: '📺  Entretenimiento', text: 'Los niños jugaban afuera, leían libros y veían televisión en familia. No había Netflix.' },
  { color: '#ef4444', label: '📚  Educación', text: 'Los estudiantes escribían todo a mano y usaban enciclopedias de papel, no internet.' }
];
const tlEl = document.getElementById('timeline');
tlData.forEach((item, i) => {
  tlEl.innerHTML += `
    <div class="tl-row">
      <div class="tl-line">
        <div class="tl-dot-big" style="background:${item.color};"></div>
        ${i < tlData.length - 1 ? '<div class="tl-vline"></div>' : ''}
      </div>
      <div class="tl-content">
        <div class="tl-label" style="color:${item.color};">${item.label}</div>
        <div class="tl-text">${item.text}</div>
      </div>
    </div>`;
});
const sentences = [
  { words: ['Estábamos', 'jugando', 'en', 'el', 'patio', 'cuando', 'empezó', 'a', 'llover', '.'], correct: ['Estábamos', 'jugando', 'en', 'el', 'patio', 'cuando', 'empezó', 'a', 'llover', '.'] },
  { words: ['Yo', 'leía', 'mi', 'libro', 'cuando', 'sonó', 'el', 'teléfono', '.'], correct: ['Yo', 'leía', 'mi', 'libro', 'cuando', 'sonó', 'el', 'teléfono', '.'] },
  { words: ['Mientras', 'tú', 'dormías', ',', 'yo', 'hacía', 'la', 'tarea', '.'], correct: ['Mientras', 'tú', 'dormías', ',', 'yo', 'hacía', 'la', 'tarea', '.'] },
  { words: ['Sebastián', 'estaba', 'comiendo', 'cuando', 'llegó', 'Valentina', '.'], correct: ['Sebastián', 'estaba', 'comiendo', 'cuando', 'llegó', 'Valentina', '.'] }
];
let sIdx = state.builder.sIdx || 0, built = [];
function saveBuilderState() { state.builder = { sIdx, built }; saveState(); }
function createBuiltSpan(w, btn) {
  const b = document.getElementById('builder');
  const span = document.createElement('span');
  span.textContent = w + ' ';
  span.onclick = () => {
    const idx = built.indexOf(w);
    if (idx > -1) {
      built.splice(idx, 1);
      span.remove();
      btn.disabled = false;
      btn.style.opacity = '1';
      saveBuilderState();
    }
  };
  b.appendChild(span);
}
function loadSentence() {
  const s = sentences[sIdx % sentences.length];
  const restore = state.builder && state.builder.sIdx === sIdx;
  built = restore ? [...state.builder.built] : [];
  document.getElementById('builder').innerHTML = '';
  document.getElementById('build-feedback').textContent = '';
  document.getElementById('build-counter').textContent = `Sentence ${(sIdx % sentences.length) + 1} of ${sentences.length}`;
  const bank = document.getElementById('word-bank');
  bank.innerHTML = '';
  const shuffled = [...s.words].sort(() => Math.random() - .5);
  shuffled.forEach(w => {
    const btn = document.createElement('button');
    btn.textContent = w;
    btn.style.cssText = 'background:rgba(255,255,255,.08);border:1.5px solid rgba(255,255,255,.18);border-radius:10px;padding:8px 14px;color:#fff;font-size:15px;font-family:Nunito,sans-serif;font-weight:700;cursor:pointer;transition:all .15s;';
    btn.onmouseenter = () => btn.style.background = 'rgba(99,102,241,.3)';
    btn.onmouseleave = () => btn.style.background = btn.disabled ? 'rgba(99,102,241,.3)' : 'rgba(255,255,255,.08)';
    const selected = restore && built.includes(w);
    if (selected) {
      btn.disabled = true;
      btn.style.opacity = '.3';
      createBuiltSpan(w, btn);
    }
    btn.onclick = () => {
      if (btn.disabled) return;
      built.push(w);
      btn.disabled = true;
      btn.style.opacity = '.3';
      createBuiltSpan(w, btn);
      saveBuilderState();
    };
    bank.appendChild(btn);
  });
  saveBuilderState();
}
function checkSentence() {
  const s = sentences[sIdx % sentences.length];
  const fb = document.getElementById('build-feedback');
  if (JSON.stringify(built) === JSON.stringify(s.correct)) {
    fb.innerHTML = '<span class="fb-ok">✅ ¡Perfecto! That\'s correct!</span>';
  } else {
    fb.innerHTML = `<span class="fb-no">❌ Not quite. Correct: <em>${s.correct.join(' ')}</em></span>`;
  }
}
function resetSentence() { built = []; loadSentence(); }
function nextSentence() { sIdx++; loadSentence(); }
function saveSentenceProgress() { state.builder = { sIdx, built }; saveState(); }
document.getElementById('check-btn').onclick = checkSentence;
document.getElementById('reset-btn').onclick = resetSentence;
document.getElementById('next-sent-btn').onclick = nextSentence;
loadSentence();
const questions = [
  { q: 'Choose the correct form:\n"Mientras ___ en el parque, ___ a llover."', opts: ['jugaba / empezó','jugué / empezaba','juego / empezó','jugaba / empezaba'], correct: 0, explain: '✅ Jugaba (imperfecto) + empezó (indefinido) — the action in progress was interrupted.' },
  { q: 'Which connector goes with TWO verbs in imperfecto?', opts: ['Cuando (to interrupt)','Mientras (simultaneous)','Llegué y después salí','Ayer por la mañana'], correct: 1, explain: '✅ Mientras connects two simultaneous imperfecto actions.' },
  { q: '"___ las escaleras cuando me caí."\nWhich form is correct?', opts: ['Bajé','Bajaba','Bajaré','Bajo'], correct: 1, explain: '✅ Bajaba (imperfecto) — this was the ongoing action that got interrupted.' },
  { q: 'Which sentence is correct?', opts: ['Estaba durmiendo cuando me llamaste.','Dormí cuando me llamabas.','Dormía cuando me llamé.','Dormí cuando me llamaste.'], correct: 0, explain: '✅ Estaba durmiendo (in progress) + cuando + llamaste (interruption).' },
  { q: '"Estábamos ___." — which gerundio is correct for "comer"?', opts: ['comido','comer','comiendo','comemos'], correct: 2, explain: '✅ Comiendo — gerundio of -er verbs: stem + -iendo.' },
  { q: '"En aquel entonces la gente no ___ internet."\nWhat tense is this?', opts: ['Indefinido','Imperfecto','Perfecto','Futuro'], correct: 1, explain: '✅ Imperfecto — "en aquel entonces" describes ongoing past conditions.' },
  { q: 'Choose the correct translation:\n"While I was studying, my brother was playing."', opts: ['Mientras estudiaba, mi hermano jugaba.','Mientras estudié, mi hermano jugó.','Cuando estudiaba, mi hermano jugó.','Estudiaba cuando mi hermano jugó.'], correct: 0, explain: '✅ Mientras + imperfecto + imperfecto — both actions were happening simultaneously.' },
  { q: 'Which sentence describes an INTERRUPTED action?', opts: ['Cuando era niño, siempre jugaba fútbol.','Leía un libro cuando sonó el teléfono.','Mientras ella cantaba, yo bailaba.','En aquella época no había celulares.'], correct: 1, explain: '✅ Leía (in progress) + sonó (interruption). The reading was interrupted by the phone.' },
  { q: '"Mi mamá ___ cuando yo ___  a casa."\nChoose the right pair:', opts: ['cocinaba / llegué','cocinó / llegaba','cocinaba / llegaba','cocinó / llegué'], correct: 0, explain: '✅ Cocinaba (in progress) + llegué (the interruption — I arrived).' },
  { q: 'What is the gerundio of "dormir"?', opts: ['dormiendo','durmiendo','dormido','dormirando'], correct: 1, explain: '✅ Durmiendo — irregular: the "o" changes to "u" in the gerundio.' },
  { q: '"___ veía televisión, mi papá leía el periódico."\nWhich connector fits best?', opts: ['Cuando','Mientras','Ayer','Llegué'], correct: 1, explain: '✅ Mientras — two simultaneous ongoing actions.' },
  { q: 'Complete: "Sebastián ___ comiendo cuando Valentina ___."\nRight pair:', opts: ['estaba / llegó','estuvo / llegaba','estaba / llegaba','estuvo / llegó'], correct: 0, explain: '✅ Estaba comiendo (in progress, estar + gerundio) + llegó (interruption, indefinido).' }
];
let qIdx = state.quiz.qIdx || 0, score = state.quiz.score || 0, answered = false;
function saveQuizProgress() { state.quiz = { qIdx, score }; saveState(); }
function showQ() {
  if (qIdx >= questions.length) {
    document.getElementById('quiz-area').style.display = 'none';
    document.getElementById('quiz-done').style.display = 'block';
    document.getElementById('quiz-score').textContent = `${score} / ${questions.length}`;
    return;
  }
  const q = questions[qIdx];
  document.getElementById('quiz-area').style.display = 'block';
  document.getElementById('quiz-done').style.display = 'none';
  document.getElementById('quiz-counter').textContent = `Question ${qIdx + 1} of ${questions.length}`;
  document.getElementById('quiz-q').textContent = q.q;
  document.getElementById('quiz-feedback').textContent = '';
  const optsEl = document.getElementById('quiz-opts');
  optsEl.innerHTML = '';
  answered = false;
  q.opts.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-opt';
    btn.textContent = opt;
    btn.onclick = function() {
      if (answered) return;
      answered = true;
      optsEl.querySelectorAll('.quiz-opt').forEach(b => b.style.pointerEvents = 'none');
      if (i === q.correct) {
        this.classList.add('correct');
        score++;
        document.getElementById('quiz-feedback').innerHTML = `<span class="fb-ok">${q.explain}</span>`;
      } else {
        this.classList.add('wrong');
        optsEl.querySelectorAll('.quiz-opt')[q.correct].classList.add('correct');
        document.getElementById('quiz-feedback').innerHTML = `<span class="fb-no">❌ ${q.explain}</span>`;
      }
      saveQuizProgress();
      setTimeout(() => {
        qIdx++;
        saveQuizProgress();
        showQ();
      }, 2400);
    };
    optsEl.appendChild(btn);
  });
}
function restartQuiz() {
  qIdx = 0;
  score = 0;
  saveQuizProgress();
  document.getElementById('quiz-area').style.display = 'block';
  document.getElementById('quiz-done').style.display = 'none';
  showQ();
}
document.getElementById('restart-quiz').onclick = restartQuiz;
showQ();
