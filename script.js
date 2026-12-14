// Общий прогресс диагностики (0-100)
let DIAGNOSTIC_PROGRESS = 0;

const screenLogin   = document.getElementById('screen-login');
const screenDossier = document.getElementById('screen-dossier');

const enterBtn     = document.getElementById('enterBtn');
const loadingBlock = document.getElementById('loadingBlock');
const loadPercent  = document.getElementById('loadPercent');
const loadText     = document.getElementById('loadText');
const welcomeText  = document.getElementById('welcomeText');
const LOAD_TEXTS = ['собираем лучшие моменты', 'считаем поводы гордиться', 'готовим сюрприз'];

let isUnlocked = false;

enterBtn.addEventListener('click', () => {
  if (isUnlocked) return;
  isUnlocked = true;
  startLoading();
});

function startLoading() {
  enterBtn.style.display = 'none';
  loadingBlock.classList.add('active');

  let percent = 0;
  const interval = setInterval(() => {
    percent += Math.floor(Math.random() * 3) + 2;
    if (percent >= 100) {
      percent = 100;
      clearInterval(interval);
      loadPercent.textContent = '100%';
      setTimeout(() => {
        welcomeText.classList.add('show');
        setTimeout(goToDossier, 900);
      }, 300);
    }
    loadPercent.textContent = percent + '%';
    loadText.textContent = LOAD_TEXTS[Math.min(2, Math.floor(percent / 34))];
  }, 110);
}

/* ===== ЭКРАН ДОСЬЕ ===== */

function startDossierAnimation() {
  const portrait = document.querySelector('.portrait');
  const stats = document.querySelectorAll('#screen-dossier .stat');
  const statusBlock = document.querySelector('.dossier-status');
  const progressFill = document.getElementById('dossierProgress');
  const progressLabel = document.getElementById('dossierProgressLabel');
  const btnContinue = document.getElementById('btnContinueDossier');

  portrait.classList.remove('show');
  stats.forEach(s => s.classList.remove('show'));
  statusBlock.classList.remove('show');
  progressLabel.classList.remove('show');
  btnContinue.classList.remove('show');
  progressFill.style.width = '0%';

  setTimeout(() => portrait.classList.add('show'), 200);

  stats.forEach(stat => {
    const delay = parseInt(stat.dataset.delay || 0, 10);
    setTimeout(() => stat.classList.add('show'), 500 + delay * 260);
  });

  const totalStatsTime = 500 + 11 * 260;
  setTimeout(() => {
    statusBlock.classList.add('show');
    let percent = 0;
    const interval = setInterval(() => {
      percent += Math.random() * 6 + 3;
      if (percent >= 100) {
        percent = 100;
        clearInterval(interval);
        progressLabel.classList.add('show');
        setTimeout(() => btnContinue.classList.add('show'), 300);
      }
      progressFill.style.width = percent + '%';
    }, 80);
  }, totalStatsTime);
}

function goToDossier() {
  screenLogin.classList.remove('active');
  screenDossier.classList.add('active');
  startDossierAnimation();
}

/* ===== ДИАГНОСТИКА — СТАРТ ===== */

const screenDiagStart = document.getElementById('screen-diag-start');

function startDiagIntroAnimation() {
  const blocks = document.querySelectorAll('#screen-diag-start .diag-block');
  const btn = document.getElementById('btnLaunchDiag');

  blocks.forEach(b => b.classList.remove('show'));
  btn.classList.remove('show');

  blocks.forEach((b, i) => {
    setTimeout(() => b.classList.add('show'), 300 + i * 350);
  });

  setTimeout(() => btn.classList.add('show'), 300 + blocks.length * 350 + 300);
}

document.getElementById('btnContinueDossier').addEventListener('click', () => {
  screenDossier.classList.remove('active');
  screenDiagStart.classList.add('active');
  startDiagIntroAnimation();
});

/* ===== СОПОСТАВЛЕНИЕ ПАР ===== */

const screenDiagPairs = document.getElementById('screen-diag-pairs');
const pairsSvg = document.getElementById('pairsSvg');
const pairsStatus = document.getElementById('pairsStatus');
const pairsProgress = document.getElementById('pairsProgress');
const btnContinuePairs = document.getElementById('btnContinuePairs');

const CORRECT_PAIRS = {
  lucky: '11', coffee: '4', alarm: '8', movie: '9', age: '28', tabs: '63'
};

let selectedLeft = null;
let matchedCount = 0;
const MATCHED = new Set();

let pairsMistakeShown = false;

function initPairsScreen() {
  pairsMistakeShown = false;
  selectedLeft = null;
  matchedCount = 0;
  MATCHED.clear();
  pairsSvg.innerHTML = '';
  pairsStatus.textContent = '';
  pairsStatus.className = 'pairs-status';
  pairsProgress.style.width = DIAGNOSTIC_PROGRESS + '%';
  btnContinuePairs.classList.remove('show');

  document.querySelectorAll('#screen-diag-pairs .pair-item').forEach(el => {
    el.classList.remove('active', 'error', 'matched');
  });

  attachPairHandlers();
}

function attachPairHandlers() {
  const leftItems  = document.querySelectorAll('#pairsLeft .pair-item');
  const rightItems = document.querySelectorAll('#pairsRight .pair-item');
  leftItems.forEach(el => { el.onclick = () => handleLeftClick(el); });
  rightItems.forEach(el => { el.onclick = () => handleRightClick(el); });
}

function handleLeftClick(el) {
  if (el.classList.contains('matched')) return;
  document.querySelectorAll('#screen-diag-pairs .pair-item.active').forEach(i => i.classList.remove('active'));
  el.classList.add('active');
  selectedLeft = el;
}

function handleRightClick(el) {
  if (el.classList.contains('matched')) return;
  if (!selectedLeft) return;

  const key = selectedLeft.dataset.key;
  const value = el.dataset.value;
  // первая попытка всегда «Ошибка» (для живости), дальше засчитывается любая пара
  const isCorrect = pairsMistakeShown;
  pairsMistakeShown = true;

  if (isCorrect) {
    drawLine(selectedLeft, el, false);
    selectedLeft.classList.remove('active');
    selectedLeft.classList.add('matched');
    el.classList.add('matched');
    MATCHED.add(key);
    matchedCount++;

    DIAGNOSTIC_PROGRESS = (matchedCount / 6) * 25;
    pairsProgress.style.width = DIAGNOSTIC_PROGRESS + '%';

    selectedLeft = null;

    if (matchedCount === 6) {
      showStatus('Коннект', 'success');
      setTimeout(() => { btnContinuePairs.classList.add('show'); }, 700);
    }
  } else {
    drawLine(selectedLeft, el, true);
    el.classList.add('error');
    selectedLeft.classList.add('error');
    showStatus('Ошибка', 'error');

    const leftEl = selectedLeft;
    setTimeout(() => {
      leftEl.classList.remove('error', 'active');
      el.classList.remove('error');
      pairsStatus.classList.remove('show');
      const errorLine = pairsSvg.querySelector('.pair-line-error');
      if (errorLine) errorLine.remove();
    }, 800);

    selectedLeft = null;
  }
}

function drawLine(leftEl, rightEl, isError) {
  const area = document.getElementById('pairsArea');
  const areaRect = area.getBoundingClientRect();
  const lRect = leftEl.getBoundingClientRect();
  const rRect = rightEl.getBoundingClientRect();

  const x1 = lRect.right - areaRect.left;
  const y1 = lRect.top - areaRect.top + lRect.height / 2;
  const x2 = rRect.left - areaRect.left;
  const y2 = rRect.top - areaRect.top + rRect.height / 2;

  const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  line.setAttribute('x1', x1);
  line.setAttribute('y1', y1);
  line.setAttribute('x2', x2);
  line.setAttribute('y2', y2);
  line.setAttribute('class', isError ? 'pair-line-error' : 'pair-line');
  pairsSvg.appendChild(line);
}

function showStatus(text, type) {
  pairsStatus.textContent = text;
  pairsStatus.className = 'pairs-status show ' + type;
}

document.getElementById('btnLaunchDiag').addEventListener('click', () => {
  screenDiagStart.classList.remove('active');
  screenDiagPairs.classList.add('active');
  setTimeout(initPairsScreen, 100);
});

/* ===== УЯЗВИМОСТЬ ===== */

const screenVuln = document.getElementById('screen-vuln');
const vulnStatus = document.getElementById('vulnStatus');
const vulnProgress = document.getElementById('vulnProgress');
const btnContinueVuln = document.getElementById('btnContinueVuln');
const CORRECT_VULN = 'all';

let vulnSolved = false;

function initVulnScreen() {
  vulnSolved = false;
  vulnStatus.textContent = '';
  vulnStatus.className = 'vuln-status';
  vulnProgress.style.width = DIAGNOSTIC_PROGRESS + '%';
  btnContinueVuln.classList.remove('show');

  document.querySelectorAll('#screen-vuln .vuln-card').forEach(card => {
    card.classList.remove('correct', 'error', 'locked');
  });

  document.querySelectorAll('#screen-vuln .vuln-card').forEach(card => {
    card.onclick = () => handleVulnClick(card);
  });
}

function handleVulnClick(card) {
  if (vulnSolved) return;
  const key = card.dataset.key;

  if (key === CORRECT_VULN) {
    card.classList.add('correct');
    vulnStatus.textContent = 'Верно';
    vulnStatus.className = 'vuln-status show success';
    DIAGNOSTIC_PROGRESS = 50;
    vulnProgress.style.width = DIAGNOSTIC_PROGRESS + '%';
    vulnSolved = true;

    document.querySelectorAll('#screen-vuln .vuln-card').forEach(c => {
      if (c !== card) c.classList.add('locked');
    });

    setTimeout(() => { btnContinueVuln.classList.add('show'); }, 600);
  } else {
    card.classList.add('error');
    vulnStatus.textContent = 'Ошибка';
    vulnStatus.className = 'vuln-status show error';

    setTimeout(() => {
      card.classList.remove('error');
      vulnStatus.classList.remove('show');
    }, 900);
  }
}

btnContinuePairs.addEventListener('click', () => {
  screenDiagPairs.classList.remove('active');
  screenVuln.classList.add('active');
  setTimeout(initVulnScreen, 100);
});

/* ===== АСТРО ===== */

const screenAstro = document.getElementById('screen-astro');
const astroFigure1 = document.getElementById('astroFigure1');
const astroFigure2 = document.getElementById('astroFigure2');
const astroSvg1 = document.getElementById('astroSvg1');
const astroSvg2 = document.getElementById('astroSvg2');
const astroResult = document.getElementById('astroResult');
const astroName = document.getElementById('astroName');
const astroProgress = document.getElementById('astroProgress');
const astroHint = document.getElementById('astroHint');
const btnContinueAstro = document.getElementById('btnContinueAstro');

const ASTRO_ORDER = [0, 1, 2, 3, 4];
let astroNext = 0;
let astroSolved = false;
let astroRedrawInterval = null;

const W_POSITIONS = {
  0: { top: '12%', left: '10%' },
  1: { top: '42%', left: '26%' },
  2: { top: '30%', left: '50%' },
  3: { top: '68%', left: '64%' },
  4: { top: '44%', left: '92%' }
};

const M_POSITIONS = {
  0: { top: '75%', left: '10%' },
  1: { top: '15%', left: '30%' },
  2: { top: '45%', left: '50%' },
  3: { top: '15%', left: '70%' },
  4: { top: '75%', left: '90%' }
};

function initAstroScreen() {
  astroNext = 0;
  astroSolved = false;
  astroSvg1.innerHTML = '';
  astroSvg2.innerHTML = '';
  astroResult.textContent = '';
  astroResult.className = 'astro-result';
  astroName.textContent = '';
  astroName.className = 'astro-name';
  astroProgress.style.width = DIAGNOSTIC_PROGRESS + '%';
  btnContinueAstro.classList.remove('show');
  astroHint.classList.remove('hidden');

  if (astroRedrawInterval) {
    clearInterval(astroRedrawInterval);
    astroRedrawInterval = null;
  }

  const stars1 = astroFigure1.querySelectorAll('.astro-star');
  stars1.forEach(star => {
    const idx = parseInt(star.dataset.index, 10);
    star.style.top = W_POSITIONS[idx].top;
    star.style.left = W_POSITIONS[idx].left;
    star.classList.remove('connected', 'error');
    star.onclick = () => handleAstroClick(star);
  });

  astroFigure1.style.transform = 'none';
  astroFigure2.style.opacity = '0';
  astroFigure2.style.transform = 'translateY(60px)';

  const stars2 = astroFigure2.querySelectorAll('.astro-star');
  stars2.forEach(star => {
    const idx = parseInt(star.dataset.index, 10);
    star.style.top = M_POSITIONS[idx].top;
    star.style.left = M_POSITIONS[idx].left;
  });
}

function handleAstroClick(star) {
  if (astroSolved) return;
  if (star.classList.contains('connected')) return;

  const idx = parseInt(star.dataset.index, 10);

  if (idx === ASTRO_ORDER[astroNext]) {
    star.classList.add('connected');

    if (astroNext > 0) {
      const prevIdx = ASTRO_ORDER[astroNext - 1];
      const prevStar = astroFigure1.querySelector(`.astro-star[data-index="${prevIdx}"]`);
      requestAnimationFrame(() => {
        drawAstroLine(astroSvg1, astroFigure1, prevStar, star);
      });
    }

    astroNext++;
    DIAGNOSTIC_PROGRESS = 50 + (astroNext / 5) * 25;
    astroProgress.style.width = DIAGNOSTIC_PROGRESS + '%';

    if (astroNext === 5) {
      astroSolved = true;
      astroHint.classList.add('hidden');
      startAstroSequence();
    }
  } else {
    star.classList.add('error');
    setTimeout(() => star.classList.remove('error'), 600);
  }
}

function drawAstroLine(svg, container, fromStar, toStar) {
  const x1 = fromStar.offsetLeft;
  const y1 = fromStar.offsetTop;
  const x2 = toStar.offsetLeft;
  const y2 = toStar.offsetTop;

  const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  line.setAttribute('x1', x1);
  line.setAttribute('y1', y1);
  line.setAttribute('x2', x2);
  line.setAttribute('y2', y2);
  line.setAttribute('class', 'astro-line');
  svg.appendChild(line);
}

function redrawFigure1Lines() {
  astroSvg1.innerHTML = '';
  for (let i = 0; i < ASTRO_ORDER.length - 1; i++) {
    const fromStar = astroFigure1.querySelector(`.astro-star[data-index="${ASTRO_ORDER[i]}"]`);
    const toStar = astroFigure1.querySelector(`.astro-star[data-index="${ASTRO_ORDER[i + 1]}"]`);
    drawAstroLine(astroSvg1, astroFigure1, fromStar, toStar);
  }
}

function startAstroSequence() {
  const hide = () => { astroResult.classList.remove('show'); astroName.classList.remove('show'); };
  const move = positions => {
    astroFigure1.querySelectorAll('.astro-star').forEach(star => {
      const [top, left] = positions[parseInt(star.dataset.index, 10)];
      star.style.top = top;
      star.style.left = left;
    });
    clearInterval(astroRedrawInterval);
    astroRedrawInterval = setInterval(redrawFigure1Lines, 30);
    setTimeout(() => { clearInterval(astroRedrawInterval); astroRedrawInterval = null; redrawFigure1Lines(); }, 500);
  };
  const M = [0, 1, 2, 3, 4].map(i => [M_POSITIONS[i].top, M_POSITIONS[i].left]);
  const STAR = [['95%','22%'], ['2%','50%'], ['95%','78%'], ['38%','19%'], ['38%','81%']];

  setTimeout(() => showAstro('Верно', 'Cassiopeia'), 150);
  setTimeout(() => { hide(); astroFigure1.style.transform = 'rotate(-35deg)'; }, 900);
  setTimeout(() => showAstro('W ?', 'wow..?'), 1100);
  setTimeout(() => { hide(); astroFigure1.style.transform = 'none'; move(M); }, 1700);
  setTimeout(() => showAstro('M !', 'мы..?'), 2000);
  setTimeout(() => { hide(); astroFigure1.style.transform = 'translateY(70px) scale(1.15)'; move(STAR); }, 2600);
  setTimeout(() => {
    const s = i => astroFigure1.querySelector(`.astro-star[data-index="${i}"]`);
    drawAstroLine(astroSvg1, astroFigure1, s(4), s(0));
    showAstro('Коннект', 'звезда 2027 года');
    btnContinueAstro.classList.add('show');
  }, 3200);
}

function showAstro(resultText, nameText) {
  astroResult.textContent = resultText;
  astroResult.classList.add('show');
  astroName.textContent = nameText;
  astroName.classList.add('show');
}

btnContinueVuln.addEventListener('click', () => {
  screenVuln.classList.remove('active');
  screenAstro.classList.add('active');
  setTimeout(initAstroScreen, 100);
});

/* ===== КВИЗ ===== */

const screenQuiz = document.getElementById('screen-quiz');
const quizQuestionText = document.getElementById('quizQuestionText');
const quizOptions = document.getElementById('quizOptions');
const quizResult = document.getElementById('quizResult');
const quizProgress = document.getElementById('quizProgress');

const QUIZ_QUESTIONS = [
  { text: 'Дима говорит: «Я сам починю». Чем всё закончится?', options: ['Починит за пять минут', 'Вызовет мастера через неделю', 'Сразу вызовет мастера', 'Купит новое в тот же день'], correct: 1 },
  { text: 'Друг звонит ночью: заглохла машина. Что сделает Дима?', options: ['Не возьмёт трубку', 'Напишет утром', 'Посоветует эвакуатор', 'Уже едет'], correct: 3 },
  { text: 'Дима сказал: «Одна катка и спать». Сколько будет каток?', options: ['Семь', 'Одна', 'Ни одной', 'Две'], correct: 0 },
  { text: 'У Димы выдался тяжёлый день. Что он скажет?', options: ['Всё расскажет сразу', 'Будет жаловаться всем', '«Да нормально всё»', 'Отменит все планы'], correct: 2 },
  { text: 'Диму спросили, что ему подарить. Ответ объекта?', options: ['Подробный список', '«Ничего не надо»', '«Сюрприз»', '«Свечку»'], correct: 1 }
];

let quizIndex = 0;
let quizLocked = false;

function initQuizScreen() {
  quizIndex = 0;
  quizLocked = false;
  quizProgress.style.width = DIAGNOSTIC_PROGRESS + '%';
  quizResult.textContent = '';
  quizResult.className = 'quiz-result';
  quizOptions.classList.remove('blurred');
  renderQuizQuestion();
}

function renderQuizQuestion() {
  const q = QUIZ_QUESTIONS[quizIndex];
  quizQuestionText.textContent = q.text;
  quizOptions.innerHTML = '';
  quizResult.textContent = '';
  quizResult.className = 'quiz-result';
  quizOptions.classList.remove('blurred');
  quizLocked = false;

  q.options.forEach((optText, i) => {
    const opt = document.createElement('div');
    opt.className = 'quiz-option';
    opt.innerHTML = `
      <span class="quiz-option-num">${i + 1}</span>
      <span class="quiz-option-text">${optText}</span>
    `;
    opt.onclick = () => handleQuizAnswer(i, opt);
    quizOptions.appendChild(opt);
  });
}

function handleQuizAnswer(idx, optEl) {
  if (quizLocked) return;
  const q = QUIZ_QUESTIONS[quizIndex];

  if (idx === q.correct) {
    quizLocked = true;
    optEl.classList.add('correct');
    quizResult.textContent = 'Верно !';
    quizResult.className = 'quiz-result show success';
    quizOptions.classList.add('blurred');

    DIAGNOSTIC_PROGRESS = 75 + ((quizIndex + 1) / QUIZ_QUESTIONS.length) * 25;
    quizProgress.style.width = DIAGNOSTIC_PROGRESS + '%';

    quizOptions.querySelectorAll('.quiz-option').forEach(o => {
      if (o !== optEl) o.classList.add('locked');
    });

    setTimeout(() => {
      quizIndex++;
      if (quizIndex < QUIZ_QUESTIONS.length) {
        renderQuizQuestion();
      } else {
        quizResult.textContent = 'Коннект';
        quizResult.className = 'quiz-result show success';
        quizOptions.classList.add('blurred');
        setTimeout(() => {
          screenQuiz.classList.remove('active');
          screenDiagEnd.classList.add('active');
          initDiagEndScreen();
        }, 1400);
      }
    }, 1400);
  } else {
    optEl.classList.add('error');
    quizResult.textContent = 'Ошибка';
    quizResult.className = 'quiz-result show error';
    quizOptions.classList.add('blurred');

    setTimeout(() => {
      optEl.classList.remove('error');
      quizResult.className = 'quiz-result';
      quizOptions.classList.remove('blurred');
    }, 1000);
  }
}

btnContinueAstro.addEventListener('click', () => {
  screenAstro.classList.remove('active');
  screenQuiz.classList.add('active');
  setTimeout(initQuizScreen, 100);
});

/* ===== ФИНАЛ ДИАГНОСТИКИ ===== */

const screenDiagEnd = document.getElementById('screen-diag-end');
const diagEndMatch = document.getElementById('diagEndMatch');
const diagEndDeviation = document.getElementById('diagEndDeviation');
const diagEndMystery = document.getElementById('diagEndMystery');
const diagEndMysteryText = document.getElementById('diagEndMysteryText');
const btnContinueDiagEnd = document.getElementById('btnContinueDiagEnd');

function initDiagEndScreen() {
  document.querySelectorAll('#screen-diag-end .diag-end-block').forEach(b => b.classList.remove('show'));
  diagEndMysteryText.classList.remove('show');
  btnContinueDiagEnd.classList.remove('show');
  diagEndMatch.textContent = '0%';
  diagEndDeviation.textContent = '0%';
  diagEndMystery.textContent = '0';

  document.querySelectorAll('#screen-diag-end .diag-end-block').forEach(b => {
    const delay = parseInt(b.dataset.delay || 0, 10);
    setTimeout(() => b.classList.add('show'), 300 + delay * 350);
  });

  setTimeout(() => {
    let p = 0;
    const matchInterval = setInterval(() => {
      p += Math.floor(Math.random() * 12) + 6;
      if (p >= 100) { p = 100; clearInterval(matchInterval); }
      diagEndMatch.textContent = p + '%';
    }, 50);

    let n = 0;
    const mysteryInterval = setInterval(() => {
      n += Math.floor(Math.random() * 5) + 1;
      if (n >= 12) { n = 12; clearInterval(mysteryInterval); }
      diagEndMystery.textContent = n;
    }, 60);
  }, 600);

  const totalBlocksTime = 300 + 5 * 350;
  setTimeout(() => { diagEndMysteryText.classList.add('show'); }, totalBlocksTime + 800);
  setTimeout(() => { btnContinueDiagEnd.classList.add('show'); }, totalBlocksTime + 1600);
}

/* ===== 23 ВЕЩИ ===== */

const screen23Things = document.getElementById('screen-23things');
const thingsList = document.getElementById('thingsList');
const btnContinueThings = document.getElementById('btnContinueThings');

const THINGS = [
  'Январь: начал год с честного разговора.',
  'Февраль: выслушал и не стал перебивать.',
  'Март: поверил в меня раньше, чем я.',
  'Апрель: рассмешил, когда было не до смеха.',
  'Май: помог, хотя никто не просил дважды.',
  'Июнь: сказал честно, а не удобно.',
  'Июль: пережил жару и мои плейлисты.',
  'Август: довёз всех и не ворчал. Почти.',
  'Сентябрь: взялся за новое.',
  'Октябрь: молча принёс лекарства.',
  'Ноябрь: держался, когда было тяжело.',
  'Декабрь: ты всё ещё рядом.'
];

function init23ThingsScreen() {
  screen23Things.scrollTop = 0;
  thingsList.innerHTML = '';

  THINGS.forEach((text, i) => {
    const item = document.createElement('div');
    item.className = 'things-item';
    item.dataset.index = i;
    item.innerHTML = `
      <div class="things-num">${String(i + 1).padStart(2, '0')}</div>
      <div class="things-text">${text}</div>
    `;
    thingsList.appendChild(item);
  });

  const footerText = document.querySelector('.things-footer-text');
  if (footerText) footerText.classList.remove('show');
  btnContinueThings.classList.remove('show');

  setupThingsObserver();

  screen23Things.onscroll = () => {
    const scrollBottom = screen23Things.scrollTop + screen23Things.clientHeight;
    const scrollHeight = screen23Things.scrollHeight;
    if (scrollBottom >= scrollHeight - 100) {
      if (footerText) footerText.classList.add('show');
      setTimeout(() => { btnContinueThings.classList.add('show'); }, 300);
    }
  };
}

let thingsObserver = null;

function setupThingsObserver() {
  if (thingsObserver) thingsObserver.disconnect();

  thingsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
        thingsObserver.unobserve(entry.target);
      }
    });
  }, {
    root: screen23Things,
    threshold: 0.15,
    rootMargin: '0px 0px -40px 0px'
  });

  document.querySelectorAll('#screen-23things .things-item').forEach(item => {
    thingsObserver.observe(item);
  });
}

btnContinueDiagEnd.addEventListener('click', () => {
  screenDiagEnd.classList.remove('active');
  screen23Things.classList.add('active');
  setTimeout(init23ThingsScreen, 100);
});

/* ===== АРХИВ ===== */

const screenBoard = document.getElementById('screen-board');
const btnContinueBoard = document.getElementById('btnContinueBoard');

function initBoardScreen() {
  screenBoard.scrollTop = 0;

  document.querySelectorAll('.board-censored').forEach(el => {
    const plate = el.querySelector('.censor-plate');
    if (plate) {
      plate.onclick = () => plate.classList.add('hidden');
    }
  });

  const btn = document.getElementById('btnContinueBoard');
  if (btn) btn.classList.add('show');
}

btnContinueThings.addEventListener('click', () => {
  screen23Things.classList.remove('active');
  screenBoard.classList.add('active');
  setTimeout(initBoardScreen, 100);
});

/* ===== ПИСЬМО ===== */

const screenLetter = document.getElementById('screen-letter');

btnContinueBoard.addEventListener('click', () => {
  screenBoard.classList.remove('active');
  screenLetter.classList.add('active');
  screenLetter.scrollTop = 0;

  const letterTopbar = screenLetter.querySelector('.topbar');
  if (letterTopbar) {
    letterTopbar.classList.remove('fade-out');
    setTimeout(() => {
      letterTopbar.classList.add('fade-out');
    }, 2500);
  }
});