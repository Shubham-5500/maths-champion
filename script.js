let questions = [];
let userAnswers = {};
let timerEnabled = false;
let timerSeconds = 30;
let timerInterval = null;
let timeLeft = 0;
let difficulty = 'easy';
let resultsShown = false;

function toggleTimerOptions() {
  const t = document.getElementById('timer-toggle');
  timerEnabled = t.checked;
  document.getElementById('timer-options').classList.toggle('hidden', !timerEnabled);
}

function selectTime(el, secs) {
  document.querySelectorAll('.time-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  timerSeconds = secs;
}

function selectDifficulty(el, diff) {
  document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  difficulty = diff;
}

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function generateQuestion(type) {
  let a, b, answer, text, op;
  if (type === 'add') {
    op = '+';
    if (difficulty === 'easy') { a = rand(1,50); b = rand(1,50); }
    else if (difficulty === 'medium') { a = rand(25,250); b = rand(25,250); }
    else { a = rand(150,999); b = rand(150,999); }
    answer = a + b;
    text = `${a} + ${b} = ?`;
  } else if (type === 'sub') {
    op = '−';
    if (difficulty === 'easy') { a = rand(10,80); b = rand(1,a); }
    else if (difficulty === 'medium') { a = rand(100,500); b = rand(10,a); }
    else { a = rand(500,2000); b = rand(100,a); }
    answer = a - b;
    text = `${a} − ${b} = ?`;
  } else if (type === 'mul') {
    op = '×';
    if (difficulty === 'easy') { a = rand(2,10); b = rand(2,10); }
    else if (difficulty === 'medium') { a = rand(5,25); b = rand(5,25); }
    else { a = rand(12,50); b = rand(12,50); }
    answer = a * b;
    text = `${a} × ${b} = ?`;
  } else {
    op = '÷';
    if (difficulty === 'easy') { b = rand(2,9); answer = rand(2,12); }
    else if (difficulty === 'medium') { b = rand(3,15); answer = rand(5,20); }
    else { b = rand(7,25); answer = rand(10,40); }
    a = b * answer;
    text = `${a} ÷ ${b} = ?`;
  }

  const opts = new Set([answer]);
  let attempts = 0;
  while (opts.size < 4 && attempts < 100) {
    attempts++;
    const spread = difficulty === 'easy' ? rand(1,15) : difficulty === 'medium' ? rand(2,30) : rand(3,60);
    const fake = answer + (Math.random() > 0.5 ? spread : -spread);
    if (fake > 0 && fake !== answer) opts.add(Math.round(fake));
  }
  const options = shuffle([...opts].slice(0,4));
  return { text, answer, options, op };
}

function generateQuestions() {
  const pool = shuffle(['add','add','add','sub','sub','sub','mul','mul','div','div']);
  return pool.map(t => generateQuestion(t));
}

function startQuiz() {
  document.getElementById('setup-screen').style.display = 'none';
  document.getElementById('quiz-screen').style.display = 'block';
  loadNewQuestions();
}

function loadNewQuestions() {
  clearInterval(timerInterval);
  questions = generateQuestions();
  userAnswers = {};
  resultsShown = false;

  document.getElementById('results-section').style.display = 'none';
  document.getElementById('see-results-btn').style.display = 'none';
  document.getElementById('answered-num').textContent = '0';
  document.getElementById('progress-fill').style.width = '0%';

  const diffNames = { easy: 'Warm-Up 🌱', medium: 'Challenger ⚡', hard: 'Elite 🔥' };
  document.getElementById('diff-badge').textContent = diffNames[difficulty];

  renderQuestions();
  setupTimer();
}

function renderQuestions() {
  const grid = document.getElementById('questions-grid');
  grid.innerHTML = '';
  const letters = ['A','B','C','D'];
  const opColors = { '+': '#6c63ff', '−': '#ff6b6b', '×': '#43e97b', '÷': '#f7971e' };

  questions.forEach((q, idx) => {
    const card = document.createElement('div');
    card.className = 'question-card';
    card.id = `qcard-${idx}`;
    const color = opColors[q.op] || '#6c63ff';
    card.innerHTML = `
      <div class="q-top">
        <div class="q-num" id="qnum-${idx}">${idx+1}</div>
        <div class="q-text" style="color:${color}">${q.text}</div>
      </div>
      <div class="options-grid">
        ${q.options.map((opt,oi) => `
          <button class="option-btn" id="opt-${idx}-${oi}" onclick="selectAnswer(${idx},${oi},${opt})">
            <span class="option-letter">${letters[oi]}</span>${opt}
          </button>`).join('')}
      </div>`;
    grid.appendChild(card);
  });
}

function selectAnswer(qIdx, optIdx, value) {
  if (resultsShown) return;
  questions[qIdx].options.forEach((_,i) => {
    document.getElementById(`opt-${qIdx}-${i}`).classList.remove('selected');
  });
  document.getElementById(`opt-${qIdx}-${optIdx}`).classList.add('selected');
  userAnswers[qIdx] = value;
  document.getElementById(`qcard-${qIdx}`).classList.add('answered');

  const count = Object.keys(userAnswers).length;
  document.getElementById('answered-num').textContent = count;
  document.getElementById('progress-fill').style.width = `${count*10}%`;

  if (count === 10) {
    const btn = document.getElementById('see-results-btn');
    btn.style.display = 'inline-flex';
    btn.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function setupTimer() {
  const display = document.getElementById('timer-display');
  display.classList.remove('warning','danger');
  if (!timerEnabled) { display.classList.add('hidden'); return; }
  display.classList.remove('hidden');
  timeLeft = timerSeconds;
  display.textContent = formatTime(timeLeft);
  timerInterval = setInterval(() => {
    timeLeft--;
    display.textContent = formatTime(timeLeft);
    display.classList.remove('warning','danger');
    if (timeLeft <= 10) display.classList.add('danger');
    else if (timeLeft <= 20) display.classList.add('warning');
    if (timeLeft <= 0) { clearInterval(timerInterval); showResults(); }
  }, 1000);
}

function formatTime(s) {
  return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
}

function showResults() {
  if (resultsShown) return;
  resultsShown = true;
  clearInterval(timerInterval);
  document.getElementById('see-results-btn').style.display = 'none';
  document.querySelectorAll('.option-btn').forEach(b => b.disabled = true);
  questions.forEach((q, idx) => {
    q.options.forEach((opt, oi) => {
      const btn = document.getElementById(`opt-${idx}-${oi}`);
      btn.classList.remove('selected');
      if (opt === q.answer) {
        btn.classList.add('reveal-correct');
      } else if (userAnswers[idx] === opt) {
        btn.classList.add('reveal-wrong');
      }
    });
  });

  let correct = 0, wrong = 0, skipped = 0;
  questions.forEach((q, idx) => {
    if (userAnswers[idx] === undefined) skipped++;
    else if (userAnswers[idx] === q.answer) correct++;
    else wrong++;
  });
  const pct = Math.round((correct/10)*100);

  document.getElementById('score-ring').textContent = `${correct}/10`;
  document.getElementById('stat-correct').textContent = correct;
  document.getElementById('stat-wrong').textContent = wrong;
  document.getElementById('stat-skip').textContent = skipped;
  document.getElementById('stat-pct').textContent = `${pct}%`;

  const msgs = [
    {min:10, emoji:'🏆', title:'Absolutely Brilliant!', sub:'Perfect score! You are a true Math Champion.'},
    {min:8,  emoji:'🌟', title:'Outstanding Work!', sub:'You are sharp, focused, and confident with numbers.'},
    {min:6,  emoji:'💪', title:'Strong Performance!', sub:'Solid effort — keep pushing and you will reach the top.'},
    {min:4,  emoji:'🎯', title:'Good Start!', sub:'Every attempt builds a champion. Keep at it!'},
    {min:0,  emoji:'🚀', title:'Every Step Counts!', sub:'Practice is the secret weapon of all great achievers.'},
  ];
  const msg = msgs.find(m => correct >= m.min);
  document.getElementById('result-emoji').textContent = msg.emoji;
  document.getElementById('result-title').textContent = msg.title;
  document.getElementById('result-subtitle').textContent = msg.sub;

  const review = document.getElementById('answer-review');
  review.innerHTML = '';
  questions.forEach((q, idx) => {
    const ua = userAnswers[idx];
    const isCorrect = ua === q.answer;
    const isSkipped = ua === undefined;
    const item = document.createElement('div');
    item.className = `review-item ${isSkipped ? 'unanswered' : isCorrect ? 'correct' : 'wrong'}`;
    item.innerHTML = `
      <span class="review-icon">${isSkipped ? '⏭' : isCorrect ? '✅' : '❌'}</span>
      <div>
        <div class="review-q">Q${idx+1}: ${q.text}</div>
        <div class="review-detail">
          ${isSkipped
            ? `<span style="color:var(--accent4)">Not answered</span> — Correct answer: <span class="ca">${q.answer}</span>`
            : isCorrect
              ? `<span class="ca">Your answer: ${ua} ✓ Correct!</span>`
              : `Your answer: <span class="wa">${ua}</span> — Correct answer: <span class="ca">${q.answer}</span>`}
        </div>
      </div>`;
    review.appendChild(item);
  });

  document.getElementById('results-section').style.display = 'block';
  setTimeout(() => {
    document.getElementById('results-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}

function resetQuiz() {
  clearInterval(timerInterval);
  loadNewQuestions();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
