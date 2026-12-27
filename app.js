/* 一个星期速刷江理高数 — small, dependency-light offline study app. */
(function () {
  'use strict';

  const DATA = window.QUIZ_DATA;
  const QUIZ_TITLE = '一个星期速刷江理高数';
  const STORAGE_KEY = 'jxust-calc-week:progress:v1';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  if (!DATA || !window.katex) {
    const view = $('#view');
    if (view) {
      view.innerHTML = '<section class="empty-state"><h2>页面没有完整加载</h2><p>请刷新后再试。若已离线，请重新联网打开一次，让题库与离线资源安装完成。</p></section>';
    }
    return;
  }

  const questions = DATA.questions;
  const days = DATA.days;
  const questionById = new Map(questions.map(q => [q.id, q]));
  const TYPE_META = {
    choice: { label: '选择题', short: '选', letter: 'A', result: '自动判定' },
    fill: { label: '填空题', short: '填', result: '自动判定' },
    calc: { label: '计算题', short: '算', result: '自主评分' },
    solution: { label: '解答题', short: '解', result: '自主评分' }
  };
  const TYPE_ORDER = ['choice', 'fill', 'calc', 'solution'];
  const NUMERALS = ['一', '二', '三', '四'];
  const LETTERS = ['A', 'B', 'C', 'D'];
  const FILL_SYMBOLS = ['π', 'ln', 'e', '^', '/', '(', ')', '−'];
  const MASTERED = new Set(['correct', 'independent']);
  const NEEDS_FIX = new Set(['wrong', 'assisted', 'unsolved']);
  const VALID_RESULTS = new Set([...MASTERED, ...NEEDS_FIX]);

  const ICONS = {
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
    arrowLeft: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg>',
    arrowUpRight: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.2 4.2L19 6.5"/></svg>',
    checkCircle: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="m8.3 12.2 2.5 2.5 4.9-5.1"/></svg>',
    circle: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7.5"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 8V4m0 0h-4m4 0-3.2 3.2a6.5 6.5 0 1 0 .9 8.2"/></svg>',
    pen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 20 4.2-1 10.6-10.6-3.2-3.2L5 15.8zM14 6.8l3.2 3.2"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 5.2c2.7-.8 5.1-.4 7.5 1.2v13c-2.4-1.6-4.8-2-7.5-1.2zM19.5 5.2c-2.7-.8-5.1-.4-7.5 1.2v13c2.4-1.6 4.8-2 7.5-1.2z"/></svg>',
    spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></svg>',
    layers: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 4 8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4"/></svg>',
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 19 6v5.5c0 4.1-2.6 7-7 9-4.4-2-7-4.9-7-9V6z"/><path d="m8.5 12 2.4 2.4 4.6-4.9"/></svg>',
    flag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4v16M6.5 4c3-1.6 6 1.6 9 0l2.5 1v7l-2.5-1c-3 1.6-6-1.6-9 0"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2.4"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10M12 14v2.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 1.8"/></svg>',
    list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r=".9" fill="currentColor" stroke="none"/><circle cx="4.5" cy="12" r=".9" fill="currentColor" stroke="none"/><circle cx="4.5" cy="18" r=".9" fill="currentColor" stroke="none"/></svg>',
    bulb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 15.2a6 6 0 1 1 7 0c-.9.7-1.3 1.4-1.4 2.3h-4.2c-.1-.9-.5-1.6-1.4-2.3Z"/><path d="M9.8 20h4.4M10.3 17.5h3.4"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 7.7v.1"/></svg>',
    external: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 5h6v6M19 5l-8 8M11 7H6.5A1.5 1.5 0 0 0 5 8.5v9A1.5 1.5 0 0 0 6.5 19h9a1.5 1.5 0 0 0 1.5-1.5V13"/></svg>'
  };

  const freshState = () => ({
    version: 1,
    records: {},
    hintUsed: {},
    studyDates: [],
    startedAt: null,
    updatedAt: null
  });

  function loadState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (!parsed || parsed.version !== 1 || typeof parsed.records !== 'object' || parsed.records === null) {
        return freshState();
      }
      const clean = freshState();
      clean.startedAt = typeof parsed.startedAt === 'string' ? parsed.startedAt : null;
      clean.updatedAt = typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null;
      clean.studyDates = Array.isArray(parsed.studyDates) ? parsed.studyDates.filter(x => typeof x === 'string') : [];
      clean.hintUsed = parsed.hintUsed && typeof parsed.hintUsed === 'object' ? parsed.hintUsed : {};
      Object.entries(parsed.records).forEach(([id, record]) => {
        if (!questionById.has(id) || !record || typeof record !== 'object') return;
        const history = Array.isArray(record.history) ? record.history.filter(attempt => attempt && VALID_RESULTS.has(attempt.result)).map(attempt => ({
          result: attempt.result,
          input: attempt.input === undefined ? null : attempt.input,
          at: typeof attempt.at === 'string' ? attempt.at : null,
          hintUsed: Boolean(attempt.hintUsed)
        })) : [];
        const lastResult = VALID_RESULTS.has(record.lastResult) ? record.lastResult : (history.length ? history[history.length - 1].result : null);
        clean.records[id] = {
          firstResult: VALID_RESULTS.has(record.firstResult) ? record.firstResult : (history.length ? history[0].result : null),
          lastResult,
          history,
          draft: typeof record.draft === 'string' ? record.draft : ''
        };
      });
      return clean;
    } catch (_error) {
      return freshState();
    }
  }

  let state = loadState();
  const ui = {
    choice: null,
    formError: '',
    retryId: null,
    selfOpenId: null,
    reviewFilter: 'pending',
    toastTimer: null
  };

  function persistState() {
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (_error) {
      showToast('这台设备暂时无法保存进度，请检查浏览器存储空间。');
      return false;
    }
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function pad2(number) {
    return String(number).padStart(2, '0');
  }

  function localDateKey(date = new Date()) {
    return [date.getFullYear(), pad2(date.getMonth() + 1), pad2(date.getDate())].join('-');
  }

  function renderRich(source) {
    const parts = String(source).split('$');
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        try {
          return '<span class="math-inline">' + window.katex.renderToString(part, {
            displayMode: false,
            throwOnError: true,
            strict: 'ignore',
            trust: false
          }) + '</span>';
        } catch (error) {
          return '<span class="math-error">[公式 ' + escapeHtml(part) + ']</span>';
        }
      }
      return escapeHtml(part).replace(/\n/g, '<br>');
    }).join('');
  }

  function normalizeAnswer(value) {
    let text = String(value == null ? '' : value);
    // Normalize superscript notation before NFKC folds digits and operators together.
    text = text.replace(/⁻/g, '^-').replace(/⁺/g, '^+');
    text = text.replace(/[−–—‒﹣]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/');
    text = text.normalize('NFKC');
    text = text.replace(/[πΠ]/g, 'pi').replace(/√/g, 'sqrt');
    text = text.replace(/\\left|\\right|\\,|\\;|\\!|\\displaystyle/g, '');
    text = text.replace(/[“”"'‘’\s]/g, '');
    text = text.replace(/\*/g, '').toLowerCase();
    text = text.replace(/[{}]/g, (brace) => brace === '{' ? '(' : ')');
    return text;
  }

  function numericValue(text) {
    if (/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)\/\d+$/.test(text)) {
      const halves = text.split('/');
      const denominator = Number(halves[1]);
      return denominator === 0 ? null : Number(halves[0]) / denominator;
    }
    if (/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return Number(text);
    return null;
  }

  const acceptedFillCache = new Map();
  function acceptedFill(q) {
    if (!acceptedFillCache.has(q.id)) {
      acceptedFillCache.set(q.id, (q.accept || []).map(item => ({ raw: item, norm: normalizeAnswer(item) })));
    }
    return acceptedFillCache.get(q.id);
  }

  function gradeFill(q, input) {
    const norm = normalizeAnswer(input);
    if (!norm) return false;
    const accepted = acceptedFill(q);
    if (accepted.some(item => item.norm === norm)) return true;
    const numericInput = numericValue(norm);
    if (numericInput !== null) {
      return accepted.some(item => {
        const candidate = numericValue(item.norm);
        return candidate !== null && Math.abs(candidate - numericInput) < 1e-9;
      });
    }
    return false;
  }

  function recordOf(id) {
    return state.records[id] || null;
  }

  function isAnswered(id) {
    const record = recordOf(id);
    return Boolean(record && record.history && record.history.length);
  }

  function isMastered(id) {
    const record = recordOf(id);
    return Boolean(record && MASTERED.has(record.lastResult));
  }

  function isNeedsFix(id) {
    const record = recordOf(id);
    return Boolean(record && NEEDS_FIX.has(record.lastResult));
  }

  function everWrong(id) {
    const record = recordOf(id);
    return Boolean(record && record.history && record.history.some(attempt => NEEDS_FIX.has(attempt.result)));
  }

  function addStudyDate() {
    const today = localDateKey();
    if (!state.studyDates.includes(today)) state.studyDates.push(today);
    if (!state.startedAt) state.startedAt = new Date().toISOString();
  }

  function recordResult(q, result, extra = {}) {
    const previous = recordOf(q.id) || { firstResult: null, lastResult: null, history: [], draft: '' };
    const attempt = {
      result,
      input: extra.input === undefined ? null : extra.input,
      at: new Date().toISOString(),
      hintUsed: Boolean(state.hintUsed[q.id])
    };
    const record = {
      firstResult: previous.firstResult || result,
      lastResult: result,
      history: previous.history.concat([attempt]),
      draft: extra.draft !== undefined ? extra.draft : (previous.draft || '')
    };
    state.records[q.id] = record;
    addStudyDate();
    persistState();
  }

  function updateDraft(id, value) {
    const previous = recordOf(id);
    if (!previous && !value) return;
    const record = previous || { firstResult: null, lastResult: null, history: [], draft: '' };
    record.draft = value;
    state.records[id] = record;
    persistState();
  }

  function questionsForDay(dayNumber) {
    return questions.filter(q => q.day === dayNumber);
  }

  function statsForDay(dayNumber) {
    const list = questionsForDay(dayNumber);
    const mastered = list.filter(q => isMastered(q.id)).length;
    const needsFix = list.filter(q => isNeedsFix(q.id)).length;
    const answered = list.filter(q => isAnswered(q.id)).length;
    const next = list.find(q => !isAnswered(q.id)) || null;
    return { day: dayNumber, list, mastered, needsFix, answered, next, done: answered === list.length };
  }

  function overallStats() {
    const perDay = days.map(day => statsForDay(day.day));
    const mastered = questions.filter(q => isMastered(q.id)).length;
    const needsFix = questions.filter(q => isNeedsFix(q.id)).length;
    const answered = questions.filter(q => isAnswered(q.id)).length;
    const completedDays = perDay.filter(day => day.done).length;
    const recommendedDay = perDay.find(day => !day.done) || null;
    return { perDay, mastered, needsFix, answered, completedDays, recommendedDay };
  }

  function typeMinutes(list) {
    return list.reduce((sum, q) => sum + Number(q.minutes || 0), 0);
  }

  function difficultyMarkup(level) {
    return '<span class="difficulty">' +
      '<span class="difficulty-dots" aria-hidden="true">' +
      [1, 2, 3].map(n => '<i class="' + (n <= level ? 'on' : '') + '"></i>').join('') +
      '</span><span>难度 ' + level + ' / 3</span></span>';
  }

  function stateForQuestion(q) {
    if (!isAnswered(q.id)) return { kind: 'todo', label: '未作答' };
    const record = recordOf(q.id);
    if (MASTERED.has(record.lastResult)) return { kind: 'mastered', label: '已拿下' };
    if (record.lastResult === 'wrong') return { kind: 'fix', label: '待订正' };
    if (record.lastResult === 'assisted') return { kind: 'fix', label: '需巩固' };
    return { kind: 'fix', label: '待攻克' };
  }

  function stateIcon(kind) {
    if (kind === 'mastered') return ICONS.checkCircle;
    if (kind === 'fix') return ICONS.refresh;
    return ICONS.circle;
  }

  function showToast(message) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(ui.toastTimer);
    ui.toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2600);
  }

  // ---------- Home ----------

  function renderHome() {
    const stats = overallStats();
    const recommended = stats.recommendedDay;
    const allDone = !recommended;
    let ctaHref = '#/final';
    let ctaText = '去完成结业体验';
    if (recommended) {
      const dayInfo = days[recommended.day - 1];
      if (recommended.next) {
        const nextIndex = recommended.list.findIndex(q => q.id === recommended.next.id) + 1;
        ctaHref = '#/day/' + recommended.day;
        ctaText = recommended.answered > 0
          ? '继续 Day ' + pad2(recommended.day) + ' · 第 ' + nextIndex + ' 题'
          : '开始 Day ' + pad2(recommended.day) + ' · ' + dayInfo.title;
      } else {
        ctaHref = '#/day/' + recommended.day;
        ctaText = '查看 Day ' + pad2(recommended.day) + ' 记录';
      }
    }
    const ringValue = (stats.completedDays / days.length) * 100;
    const secondary = stats.needsFix > 0
      ? '<a class="hero-secondary" href="#/review">错题本有 ' + stats.needsFix + ' 题待攻克，去回看 <span aria-hidden="true">↗</span></a>'
      : '';
    const dayCards = stats.perDay.map(dayStats => {
      const day = days[dayStats.day - 1];
      const active = recommended && recommended.day === day.day;
      const classes = ['day-card', 'tone-' + day.tone, dayStats.done ? 'is-done' : '', active ? 'is-active' : ''].filter(Boolean).join(' ');
      let status;
      if (dayStats.done) status = ICONS.check + '已完成';
      else if (active && dayStats.answered === 0) status = '今天从这里开始';
      else if (dayStats.answered > 0) status = '进行中';
      else status = '待开启';
      const percent = Math.round((dayStats.answered / dayStats.list.length) * 100);
      return '<a class="' + classes + '" href="#/day/' + day.day + '" style="--tone: var(--day-tone-' + day.tone + ');">' +
        '<span class="day-card-top"><span class="day-card-num">' + pad2(day.day) + '<small>/ 07</small></span><span class="day-status">' + status + '</span></span>' +
        '<span class="day-card-body"><span><h3>' + escapeHtml(day.title) + '</h3><p>' + escapeHtml(day.kicker) + '</p></span><span class="day-glyph" aria-hidden="true">' + escapeHtml(day.glyph) + '</span></span>' +
        '<span class="day-card-progress"><span class="meter" aria-hidden="true"><span style="width:' + percent + '%"></span></span><span>' + dayStats.answered + ' / ' + dayStats.list.length + '</span></span>' +
        '<span class="day-card-foot"><span>10 题</span><i></i><span>约 ' + typeMinutes(dayStats.list) + ' 分钟</span><span class="day-go" aria-hidden="true">→</span></span>' +
      '</a>';
    }).join('');

    return '<div class="home-view">' +
      '<section class="hero">' +
        '<div class="hero-copy">' +
          '<p class="eyebrow"><span class="eyebrow-dot"></span>JXUST · 高等数学（一）· 第一学期</p>' +
          '<h1>一个星期<br><span class="hero-em">速刷</span>江理高数</h1>' +
          '<p class="hero-lead">不是把答案背下来，而是用七天，把常考题型练成自己的手感。</p>' +
          '<div class="hero-pills"><span>7 天主线</span><span>70 道原创变式</span><span>每天 45–60 分钟</span></div>' +
          '<div class="hero-actions"><a class="button sun large" href="' + ctaHref + '">' + escapeHtml(ctaText) + '<span class="arrow" aria-hidden="true">→</span></a>' + secondary + '</div>' +
        '</div>' +
        '<div class="hero-art" role="img" aria-label="七日进度：已完成 ' + stats.completedDays + ' 天，共 7 天">' +
          '<span class="orbit orbit-b" aria-hidden="true"></span><span class="orbit orbit-a" aria-hidden="true"></span>' +
          '<span class="formula-tag f-one" aria-hidden="true">∫</span><span class="formula-tag f-two" aria-hidden="true">dx</span><span class="formula-tag f-three" aria-hidden="true">lim</span>' +
          '<span class="tape" aria-hidden="true">坚持七天</span>' +
          '<div class="seal" aria-hidden="true"><svg viewBox="0 0 120 120"><circle class="seal-track" cx="60" cy="60" r="52" pathLength="100"/><circle class="seal-value" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="100" stroke-dashoffset="' + (100 - ringValue).toFixed(2) + '"/></svg>' +
            '<div class="seal-center"><strong>' + stats.completedDays + '<small>/7</small></strong><span>天已走完</span></div>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<section class="metrics" aria-label="学习概况">' +
        '<div class="metric"><span class="metric-icon">' + ICONS.checkCircle + '</span><div class="metric-copy"><span>已经拿下</span><strong>' + stats.mastered + '<small> / 70 题</small></strong></div></div>' +
        '<div class="metric"><span class="metric-icon">' + ICONS.refresh + '</span><div class="metric-copy"><span>待攻克</span><strong>' + stats.needsFix + '<small> 题</small></strong></div></div>' +
        '<div class="metric"><span class="metric-icon">' + ICONS.pen + '</span><div class="metric-copy"><span>已经动笔</span><strong>' + stats.answered + '<small> / 70 题</small></strong></div></div>' +
      '</section>' +
      '<section class="roadmap" aria-labelledby="roadmapTitle">' +
        '<header class="section-head"><div><p class="section-kicker">YOUR 7-DAY ROUTE</p><h2 id="roadmapTitle">七日路线图</h2></div><p>从极限到微分方程，每天三选、三填、三计算、一解答。按顺序走最稳，也可以直接点开任意一天。</p></header>' +
        '<div class="day-grid">' + dayCards + '</div>' +
      '</section>' +
      '<section aria-label="学习方式">' +
        '<div class="method-grid">' +
          '<div class="method-card"><span class="method-icon">' + ICONS.layers + '</span><div><strong>练原创变式，不照抄原卷</strong><p>题型规律参考公开 A/B 卷，题目重新编写；原卷留到结业时完整自测。</p></div></div>' +
          '<div class="method-card"><span class="method-icon">' + ICONS.bulb + '</span><div><strong>前三天可看提示，之后收起</strong><p>提示只给知识点与公式。第 4 天起独立作答，卡住的位置由错题本接住。</p></div></div>' +
          '<div class="method-card"><span class="method-icon">' + ICONS.shield + '</span><div><strong>不直接给答案，诚实自评</strong><p>选择、填空当场判定但不显示正确选项；计算、解答由你记录是否独立做出。</p></div></div>' +
        '</div>' +
      '</section>' +
    '</div>';
  }

  // ---------- Day plan ----------

  function renderDay(dayNumber) {
    const day = days.find(item => item.day === dayNumber);
    if (!day) return renderNotFound();
    const stats = statsForDay(dayNumber);
    const overall = overallStats();
    const nextId = stats.next ? stats.next.id : null;
    const percent = Math.round(stats.answered / stats.list.length * 100);
    const hasHints = day.day <= 3;
    const tip = hasHints
      ? '<div class="tip-strip"><span class="tip-strip-icon" aria-hidden="true">?</span><div><strong>今天可以看提示</strong><p>卡住时点“给我一点提示”：只给知识点和公式，不替你作答。看完提示仍按真实情况自评。</p></div></div>'
      : '<div class="tip-strip no-hint"><span class="tip-strip-icon" aria-hidden="true">!</span><div><strong>从今天起，收起提示</strong><p>先独立思考，把完整过程写下来。没做出来就诚实标记，它会进入错题本等你回头攻克。</p></div></div>';
    const groups = TYPE_ORDER.map((type, groupIndex) => {
      const list = stats.list.filter(q => q.type === type);
      const meta = TYPE_META[type];
      const rows = list.map(q => {
        const index = stats.list.findIndex(item => item.id === q.id) + 1;
        const viewState = stateForQuestion(q);
        const isNext = q.id === nextId;
        const kind = isNext && !isAnswered(q.id) ? 'next' : viewState.kind;
        const label = isNext && !isAnswered(q.id) ? (stats.answered ? '从这里继续' : '从这里开始') : viewState.label;
        return '<li><a class="question-row is-' + kind + '" href="#/day/' + day.day + '/q/' + q.id + '" aria-label="第 ' + index + ' 题，' + escapeHtml(q.topic) + '，' + escapeHtml(label) + '">' +
          '<span class="row-num">' + pad2(index) + '</span>' +
          '<span class="row-main"><strong>' + escapeHtml(q.topic) + '</strong><small>建议 ' + q.minutes + ' 分钟 · 难度 ' + q.difficulty + ' / 3</small></span>' +
          '<span class="row-state">' + stateIcon(kind) + label + '</span>' + ICONS.arrow.replace('<svg ', '<svg class="row-arrow" ') +
        '</a></li>';
      }).join('');
      return '<section class="question-group type-' + type + '" aria-label="' + meta.label + '">' +
        '<header class="group-head"><span class="group-icon" aria-hidden="true">' + meta.short + '</span><h3>' + NUMERALS[groupIndex] + '、' + meta.label + '<small>' + list.length + ' 题 · 约 ' + typeMinutes(list) + ' 分钟</small></h3><span class="group-line"></span></header>' +
        '<ol class="question-list">' + rows + '</ol>' +
      '</section>';
    }).join('');
    const previousDay = days.find(d => d.day === day.day - 1);
    const nextDay = days.find(d => d.day === day.day + 1);
    const prevLink = previousDay
      ? '<a class="day-switch-link" href="#/day/' + previousDay.day + '">' + ICONS.arrowLeft + '<span><small>上一天</small>' + escapeHtml(previousDay.title) + '</span></a>'
      : '<a class="day-switch-link" href="#/home">' + ICONS.arrowLeft + '<span><small>返回</small>七日路线图</span></a>';
    let nextLink;
    if (nextDay) {
      nextLink = '<a class="day-switch-link next" href="#/day/' + nextDay.day + '"><span><small>下一天</small>' + escapeHtml(nextDay.title) + '</span>' + ICONS.arrow + '</a>';
    } else if (overall.completedDays === days.length) {
      nextLink = '<a class="day-switch-link next" href="#/final"><span><small>七天主线已完成</small>去结业体验</span>' + ICONS.flag + '</a>';
    } else {
      nextLink = '<a class="day-switch-link next" href="#/home"><span><small>收好今天</small>返回路线图</span>' + ICONS.arrow + '</a>';
    }

    return '<section class="day-page tone-' + day.tone + '" style="--tone: var(--day-tone-' + day.tone + ');">' +
      '<a class="back-link" href="#/home">' + ICONS.arrowLeft + '返回七日路线</a>' +
      '<header class="day-banner">' +
        '<div class="day-banner-top"><span class="day-kicker">DAY ' + pad2(day.day) + ' / 07 · 今日主线</span><span class="day-banner-glyph" aria-hidden="true">' + escapeHtml(day.glyph) + '</span></div>' +
        '<h1>' + escapeHtml(day.title) + '</h1><p class="day-banner-kicker">「' + escapeHtml(day.kicker) + '」</p>' +
        '<p class="day-banner-intro">' + escapeHtml(day.intro) + '</p>' +
        '<div class="day-tags" aria-label="今日考点">' + day.points.map(point => '<span>' + escapeHtml(point) + '</span>').join('') + '</div>' +
        '<div class="day-banner-meta"><span>' + ICONS.list + '10 道原创变式</span><span>' + ICONS.clock + '建议 ' + typeMinutes(stats.list) + ' 分钟</span><span>' + ICONS.shield + (hasHints ? '今日可有提示' : '今日独立作答') + '</span></div>' +
        '<div class="day-progress"><span class="day-progress-label"><strong>' + stats.answered + '</strong><span>/ 10 已完成</span></span><span class="meter" aria-hidden="true"><span style="width:' + percent + '%"></span></span><span class="day-progress-label"><span>已拿下 <strong>' + stats.mastered + '</strong></span></span></div>' +
      '</header>' +
      tip +
      '<div class="day-list-head"><div><p class="section-kicker">TODAY\'S SET</p><h2>今日题单</h2></div><span>点击任意题目直接作答</span></div>' +
      '<div class="question-groups">' + groups + '</div>' +
      '<div class="day-switcher">' + prevLink + nextLink + '</div>' +
    '</section>';
  }

  // ---------- One-question session ----------

  function renderHintArea(q) {
    if (q.day > 3 || !q.hint) return '';
    if (state.hintUsed[q.id]) {
      return '<div class="hint-box" role="note"><div class="hint-head">' + ICONS.bulb + '一点提示 · 只给方向与公式</div><p class="hint-knowledge">' + escapeHtml(q.hint.knowledge) + '</p><div class="hint-formula">' + renderRich(q.hint.formula) + '</div></div>';
    }
    if (isAnswered(q.id) && ui.retryId !== q.id) return '';
    return '<div class="hint-trigger-row"><button class="button ghost small" id="showHintBtn" type="button">' + ICONS.bulb + '用一点提示（不直接给答案）</button></div>';
  }

  function feedbackContent(q, record) {
    const result = record.lastResult;
    const attemptCount = record.history.length;
    const lastAttempt = record.history[attemptCount - 1];
    if (q.type === 'choice' || q.type === 'fill') {
      if (result === 'correct') {
        return {
          kind: '',
          icon: ICONS.check,
          title: attemptCount > 1 ? '订正成功，这题拿下了。' : '答对了，这题拿下了。',
          text: attemptCount > 1
            ? '这次判断正确，已从“待攻克”移到“已拿下”。第一次没答对也没关系，隔天再复现一次，手感才会留下来。'
            : '判定正确。这里不展示答案或解析，继续把下一题也做稳。'
        };
      }
      const source = q.type === 'choice'
        ? '你的选择是 ' + LETTERS[Number(lastAttempt.input)] + '，这次没有选对。'
        : '你填写的是「' + escapeHtml(lastAttempt.input || '') + '」，这次没有匹配到正确结果。';
      return {
        kind: 'is-wrong',
        icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7v6M12 16.5v.1"/><circle cx="12" cy="12" r="8.5"/></svg>',
        title: '这次没答对，先不剧透答案。',
        text: source + '已放进错题本。回看知识点后，换个思路再做一次；如果能独立订正，它会转入“已拿下”。'
      };
    }
    if (result === 'independent') {
      return {
        kind: '',
        icon: ICONS.check,
        title: attemptCount > 1 ? '这次独立拿下，漂亮。' : '稳，独立拿下。',
        text: '已标记为「已拿下」。这不是自动判卷，而是你对自己是否独立完成的诚实记录；隔天再复现一次，手感才会留住。'
      };
    }
    if (result === 'assisted') {
      const hintText = q.day <= 3 ? '看过提示或公式后才走通' : '想了很久，或回看例题、方法后才完成';
      return {
        kind: 'is-partial',
        icon: ICONS.refresh,
        title: '做出来了，就是进展。',
        text: '自评记录为“' + hintText + '”，已进入错题本标为「需巩固」。过一天遮住辅助，再独立做一遍；能独立完成就会转入“已拿下”。'
      };
    }
    return {
      kind: 'is-wrong',
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7v6M12 16.5v.1"/><circle cx="12" cy="12" r="8.5"/></svg>',
      title: '先记住它，不丢人。',
      text: '已放进错题本标为「待攻克」。回看对应知识点，改天再来独立做一遍；重做时选择“独立做出”，这题会转入“已拿下”。'
    };
  }

  function renderFeedback(q, record, nextQuestion) {
    const content = feedbackContent(q, record);
    const last = questionsForDay(q.day);
    const idx = last.findIndex(item => item.id === q.id);
    const next = nextQuestion || last[idx + 1] || null;
    const nextHref = next ? '#/day/' + q.day + '/q/' + next.id : '#/day/' + q.day;
    const nextLabel = next ? '下一题' : '回到今日题单';
    const retryLabel = MASTERED.has(record.lastResult) ? '再练一次' : (q.type === 'choice' || q.type === 'fill' ? '再想一次' : '重新自评');
    return '<div class="feedback ' + content.kind + '" role="status" aria-live="polite" tabindex="-1">' +
      '<span class="feedback-icon" aria-hidden="true">' + content.icon + '</span>' +
      '<div class="feedback-body"><p class="feedback-title">' + content.title + '</p><p class="feedback-text">' + content.text + '</p>' +
        '<div class="answer-actions"><button class="button small ghost" id="retryBtn" type="button">' + retryLabel + '</button><a class="button primary small" href="' + nextHref + '">' + nextLabel + '<span class="arrow" aria-hidden="true">→</span></a></div>' +
      '</div>' +
    '</div>';
  }

  function renderChoiceZone(q, record, showSaved) {
    const type = TYPE_META.choice;
    let chosen = null;
    if (showSaved) chosen = Number(record.history[record.history.length - 1].input);
    else if (ui.choice !== null) chosen = ui.choice;
    const options = q.options.map((option, index) => {
      let classes = 'choice';
      if (showSaved && index === chosen) classes += record.lastResult === 'correct' ? ' is-correct is-locked' : ' is-wrong is-locked';
      else if (showSaved) classes += ' is-locked';
      else if (index === chosen) classes += ' is-selected';
      return '<button class="' + classes + '" type="button" role="radio" aria-checked="' + (index === chosen ? 'true' : 'false') + '" data-choice="' + index + '">' +
        '<span class="choice-letter">' + LETTERS[index] + '</span><span class="choice-copy">' + renderRich(option) + '</span></button>';
    }).join('');
    return '<div class="answer-zone"><div class="zone-label"><span>' + type.label + ' · 选出唯一答案</span><span>' + (showSaved ? '本题已判定' : '可改选，确认后提交') + '</span></div>' +
      '<div class="choices" role="radiogroup" aria-label="' + escapeHtml(q.topic) + '选项">' + options + '</div>' +
      (showSaved ? '' : '<p class="form-error" id="formError" role="alert">' + escapeHtml(ui.formError) + '</p><div class="answer-actions"><button class="button primary large" id="submitChoice" type="button"' + (chosen === null ? ' disabled' : '') + '>确认选择<span class="arrow" aria-hidden="true">→</span></button></div>') +
    '</div>';
  }

  function renderFillZone(q, record, showSaved) {
    const type = TYPE_META.fill;
    const symbols = FILL_SYMBOLS.map(symbol => '<button class="symbol-key" type="button" data-symbol="' + escapeHtml(symbol) + '" aria-label="输入 ' + escapeHtml(symbol) + '">' + escapeHtml(symbol) + '</button>').join('');
    if (showSaved) {
      const last = record.history[record.history.length - 1];
      const cls = record.lastResult === 'correct' ? ' is-correct' : ' is-wrong';
      if (ui.retryId === q.id) return '';
      return '<div class="answer-zone"><div class="zone-label"><span>' + type.label + ' · 最终结果</span><span>本题已判定</span></div>' +
        '<input class="text-input' + cls + '" value="' + escapeHtml(last.input || '') + '" aria-label="你提交的答案" disabled>' +
        '<p class="form-hint">只比较最终结果，不展示正确填写形式或解析。</p></div>';
    }
    return '<div class="answer-zone"><div class="zone-label"><span>' + type.label + ' · 写出最终结果</span><span>不需要写全推导过程</span></div>' +
      '<form id="fillForm" class="fill-form" novalidate><input class="text-input" id="fillInput" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="在这里填写最终结果" aria-label="最终结果"><button class="button primary" type="submit">确认答案</button></form>' +
      '<div class="symbol-row" aria-label="答案符号快捷输入">' + symbols + '</div>' +
      '<p class="form-hint">可写分数、小数或常见键盘写法，例如 <b>3/2</b>、<b>6pi</b>、<b>1+e^-1</b>；点上方符号可快捷插入。</p>' +
      '<p class="form-error" id="formError" role="alert">' + escapeHtml(ui.formError) + '</p></div>';
  }

  function renderWrittenZone(q, record, showSaved) {
    const type = TYPE_META[q.type];
    const draft = record && typeof record.draft === 'string' ? record.draft : '';
    if (showSaved) {
      return '<div class="answer-zone"><div class="zone-label"><span>' + type.label + ' · 过程与自评</span><span>不自动判分</span></div>' +
        '<textarea class="draft-area" aria-label="提交时保留的本机草稿" readonly>' + escapeHtml(draft || '（这次没有留下草稿，只记录了自评结果。）') + '</textarea>' +
        '<div class="draft-meta"><span>没有展示标准答案或解析</span><span class="draft-status">' + ICONS.check + '已保存在本机</span></div></div>';
    }
    const isOpen = ui.selfOpenId === q.id;
    const retryNote = record && record.history.length ? '<p class="form-hint">这是重做记录，原来的首次结果仍保留在本机历史中。</p>' : '';
    const draftArea = '<div class="answer-zone"><div class="zone-label"><span>' + type.label + ' · 过程与自评</span><span>建议用时 ' + q.minutes + ' 分钟</span></div>' +
      '<textarea class="draft-area" id="draftArea" aria-label="写下你的思路、关键步骤或结果（仅保存在本机）" placeholder="在纸上演算也可以。这里可以记下关键步骤、最后结果或卡住的位置……">' + escapeHtml(draft) + '</textarea>' +
      '<div class="draft-meta"><span>草稿只保存在当前设备，不会上传</span><span class="draft-status" id="draftStatus">' + ICONS.check + '已自动保存</span></div>' + retryNote +
      (!isOpen ? '<div class="answer-actions"><button class="button primary large" id="finishDraftBtn" type="button">' + (draft ? '写好了，开始自评' : '我已尝试，开始自评') + '<span class="arrow" aria-hidden="true">→</span></button></div>' : '') +
      (isOpen ? '<div class="self-eval"><p class="self-eval-title">回头对照时，这题更像哪一种？</p><p class="self-eval-desc">按真实情况选，不追求好看。选择“独立做出”转为已拿下；其余结果会进入错题本，之后重做可以更新。</p><div class="self-options">' +
        '<button class="self-option" type="button" data-eval="independent"><span class="self-option-icon" aria-hidden="true">✓</span><span><strong>独立做出</strong><small>没有看提示或例题，自己完成</small></span></button>' +
        '<button class="self-option" type="button" data-eval="assisted"><span class="self-option-icon" aria-hidden="true">↻</span><span><strong>' + (q.day <= 3 ? '看提示后做出' : '卡住后做出') + '</strong><small>' + (q.day <= 3 ? '看过提示或公式才走通' : '回看方法或例题后才完成') + '</small></span></button>' +
        '<button class="self-option" type="button" data-eval="unsolved"><span class="self-option-icon" aria-hidden="true">…</span><span><strong>还没做出来</strong><small>先标记，改天再来独立攻克</small></span></button>' +
      '</div></div>' : '') +
    '</div>';
    return draftArea;
  }

  function renderQuestion(dayNumber, qid) {
    const day = days.find(item => item.day === dayNumber);
    const q = questionById.get(qid);
    if (!day || !q || q.day !== dayNumber) return renderNotFound();
    const list = questionsForDay(dayNumber);
    const index = list.findIndex(item => item.id === q.id);
    const prevQuestion = list[index - 1] || null;
    const nextQuestion = list[index + 1] || null;
    const record = recordOf(q.id);
    const answered = isAnswered(q.id);
    const retry = ui.retryId === q.id;
    const showSaved = answered && !retry;
    const type = TYPE_META[q.type];
    let zone = '';
    if (q.type === 'choice') zone = renderChoiceZone(q, record, showSaved);
    else if (q.type === 'fill') zone = showSaved && retry ? '' : renderFillZone(q, record, showSaved);
    else zone = renderWrittenZone(q, record, showSaved);

    let footerNav = '';
    if (prevQuestion) footerNav += '<a class="button ghost small" href="#/day/' + dayNumber + '/q/' + prevQuestion.id + '">' + ICONS.arrowLeft + '上一题</a>';
    else footerNav += '<a class="button ghost small" href="#/day/' + dayNumber + '">' + ICONS.list + '今日题单</a>';
    if (nextQuestion) footerNav += '<a class="button ghost small" href="#/day/' + dayNumber + '/q/' + nextQuestion.id + '">下一题' + ICONS.arrow + '</a>';
    else footerNav += '<a class="button ghost small" href="#/day/' + dayNumber + '">今日题单' + ICONS.list + '</a>';

    return '<section class="session-page tone-' + day.tone + '" style="--tone: var(--day-tone-' + day.tone + ');">' +
      '<div class="session-top"><a class="back-link" href="#/day/' + day.day + '">' + ICONS.arrowLeft + 'Day ' + pad2(day.day) + ' · ' + escapeHtml(day.title) + '</a><span class="session-count"><strong>' + pad2(index + 1) + '</strong> / ' + pad2(list.length) + '</span></div>' +
      '<div class="session-progress" aria-hidden="true"><span style="width:' + Math.round((index + 1) / list.length * 100) + '%"></span></div>' +
      '<article class="question-card type-' + q.type + '">' +
        '<header class="question-card-head"><div class="question-tags"><span class="q-pill">' + type.short + ' · ' + type.label + '</span><span class="q-pill neutral">建议 ' + q.minutes + ' 分钟</span><span class="q-pill neutral">' + type.result + '</span></div>' + difficultyMarkup(q.difficulty) + '</header>' +
        '<h1 class="question-title">第 ' + (index + 1) + ' 题 · ' + escapeHtml(q.topic) + '</h1>' +
        '<div class="question-stem" lang="zh-CN">' + renderRich(q.stem) + '</div>' +
        renderHintArea(q) +
        zone +
        (showSaved ? renderFeedback(q, record, nextQuestion) : '') +
      '</article>' +
      '<div class="session-footer">' + footerNav + '</div>' +
      '<p class="session-tip">70 道主线题均为原创变式，不是历年原题。判定与自评记录只保存在这台设备。</p>' +
    '</section>';
  }

  // ---------- Review book ----------

  function reviewReason(q) {
    const record = recordOf(q.id);
    if (!record) return '';
    if (record.lastResult === 'wrong') return '待订正 · 再想一次';
    if (record.lastResult === 'assisted') return q.day <= 3 ? '需巩固 · 提示后做出' : '需巩固 · 卡住后做出';
    if (record.lastResult === 'unsolved') return '待攻克 · 尚未做出';
    if (record.lastResult === 'independent') return '已独立做出';
    return '已订正正确';
  }

  function renderReview() {
    const all = questions.filter(q => isNeedsFix(q.id) || (everWrong(q.id) && isMastered(q.id)));
    const pending = all.filter(q => isNeedsFix(q.id));
    const fixed = all.filter(q => isMastered(q.id));
    const filter = ui.reviewFilter === 'fixed' ? 'fixed' : 'pending';
    const visible = filter === 'pending' ? pending : fixed;
    let listHtml;
    if (visible.length) {
      listHtml = '<div class="review-list">' + visible.map(q => {
        const record = recordOf(q.id);
        const fixedState = MASTERED.has(record.lastResult);
        const day = days[q.day - 1];
        return '<a class="review-item ' + (fixedState ? 'is-fixed' : '') + '" href="#/day/' + q.day + '/q/' + q.id + '">' +
          '<span class="review-badge">D' + pad2(q.day) + '</span>' +
          '<span class="review-main"><small>' + TYPE_META[q.type].label + ' · ' + escapeHtml(day.title) + '</small><h3>' + escapeHtml(q.topic) + '</h3><span class="review-reason">' + reviewReason(q) + '</span></span>' +
          '<span class="review-go">' + (fixedState ? '再练' : '重做') + ICONS.arrow + '</span>' +
        '</a>';
      }).join('') + '</div>';
    } else if (filter === 'pending' && all.length === 0) {
      listHtml = '<div class="empty-state"><span class="empty-art">' + ICONS.spark + '</span><h2>错题本还空着。</h2><p>等你在题单里认真尝试之后，选择、填空做错的题，以及计算、解答里标记为“未独立完成”的题，都会自动出现在这里。</p><a class="button primary" href="#/home">去七日路线图<span class="arrow" aria-hidden="true">→</span></a></div>';
    } else if (filter === 'pending') {
      listHtml = '<div class="empty-state"><span class="empty-art">' + ICONS.check + '</span><h2>待攻克的题，暂时清零。</h2><p>已经订正或后来独立做出的题，都收在“已拿下”里。过几天可以再练一次，确认手感还在。</p><button class="button ghost" id="showFixed" type="button">看看已拿下的 ' + fixed.length + ' 题</button></div>';
    } else {
      listHtml = '<div class="empty-state"><span class="empty-art">' + ICONS.book + '</span><h2>还没有订正记录。</h2><p>错题或需要巩固的题重新做对、或后来能独立做出后，会在这里留下足迹。</p><button class="button ghost" id="showPending" type="button">回到待攻克</button></div>';
    }
    return '<section class="review-page">' +
      '<header class="review-hero"><div><p class="section-kicker">REVIEW NOTEBOOK</p><h1>错题本</h1><p>把卡住的地方，变成下一次的得分点。这里不展示答案或解析，只记录待攻克的题和你已经订正回来的足迹。</p></div><div class="review-stat"><strong>' + pending.length + '</strong><span>道待攻克<br>已拿下 ' + fixed.length + ' 道</span></div></header>' +
      '<div class="review-toolbar"><div class="filter-tabs" role="tablist" aria-label="错题本筛选"><button class="filter-tab ' + (filter === 'pending' ? 'active' : '') + '" id="tabPending" type="button" role="tab" aria-selected="' + (filter === 'pending') + '">待攻克 <span>' + pending.length + '</span></button><button class="filter-tab ' + (filter === 'fixed' ? 'active' : '') + '" id="tabFixed" type="button" role="tab" aria-selected="' + (filter === 'fixed') + '">已拿下 <span>' + fixed.length + '</span></button></div><p class="review-note">重做后状态会更新；同一题可以反复练。</p></div>' +
      listHtml +
    '</section>';
  }

  // ---------- Graduation experience ----------

  function renderFinal() {
    const stats = overallStats();
    const unlocked = stats.completedDays === days.length;
    const dots = stats.perDay.map(day => '<i class="' + (day.done ? 'done' : '') + '">' + pad2(day.day) + '</i>').join('');
    const missingDays = days.length - stats.completedDays;
    let body;
    if (!unlocked) {
      body = '<div class="locked-panel"><span class="locked-icon">' + ICONS.lock + '</span><div class="locked-copy"><h2>结业原卷，还在等你走完主线。</h2><p>完成全部 7 天、每天都把 10 道题动手做一遍后，这里会解锁两套公开原卷。还差 <strong>' + missingDays + ' 天</strong>；已作答 ' + stats.answered + ' / 70 题。</p><a class="text-link" href="#/home">回到七日路线图 ' + ICONS.arrow + '</a></div></div>';
    } else {
      const rules = '<div class="paper-rules">' +
        '<div class="paper-rule"><span>STEP 01</span><strong>先独立，限时做</strong><p>挑一个安静的 120 分钟，不翻书、不看笔记，按考场节奏完成一套。</p></div>' +
        '<div class="paper-rule"><span>STEP 02</span><strong>再核对，找差距</strong><p>原卷只提供题目。做完后再和同学讨论、请老师答疑，或回到错题本补对应题型。</p></div>' +
        '<div class="paper-rule"><span>STEP 03</span><strong>最后回看主线</strong><p>把卡住的题对应到七天题单，遮住笔记重做。原卷是用来体检的，不是用来背的。</p></div>' +
      '</div>';
      body = '<div class="paper-intro"><div><p class="section-kicker">THE ORIGINAL PAPERS</p><h2>选一套原卷，完整走一遍</h2></div><p>两套均来自公开的江西理工大学高等数学（一）第一学期期终试卷。只提供题目卷，不含答案或解析。</p></div>' +
        '<div class="paper-grid">' +
          '<article class="paper-card"><a class="paper-thumb-wrap" href="papers/gaoshu-A.pdf" target="_blank" rel="noopener" aria-label="打开高等数学（一）期终 A 卷原卷 PDF"><img class="paper-thumb" src="assets/paper-a-thumb.png" alt="高等数学（一）期终考试 A 卷第一页"><span class="paper-tag">A 卷</span></a><div class="paper-copy"><small>GAOSHU · PAPER A</small><h3>高等数学（一）期终 A 卷</h3><p>正考 · 闭卷 · 四大题<br>选择 30 分 + 填空 30 分 + 计算 30 分 + 解答 10 分</p><div class="paper-actions"><a class="button primary small" href="papers/gaoshu-A.pdf" target="_blank" rel="noopener">打开原卷 ' + ICONS.arrowUpRight + '</a><a class="button ghost small" href="papers/gaoshu-A.pdf" download>保存 PDF</a></div></div></article>' +
          '<article class="paper-card"><a class="paper-thumb-wrap" href="papers/gaoshu-B.pdf" target="_blank" rel="noopener" aria-label="打开高等数学（一）期终 B 卷原卷 PDF"><img class="paper-thumb" src="assets/paper-b-thumb.png" alt="高等数学（一）期终考试 B 卷第一页"><span class="paper-tag">B 卷</span></a><div class="paper-copy"><small>GAOSHU · PAPER B</small><h3>高等数学（一）期终 B 卷</h3><p>正考 · 闭卷 · 四大题<br>与 A 卷同次考试的不同变式，适合用来做二次体检</p><div class="paper-actions"><a class="button primary small" href="papers/gaoshu-B.pdf" target="_blank" rel="noopener">打开原卷 ' + ICONS.arrowUpRight + '</a><a class="button ghost small" href="papers/gaoshu-B.pdf" download>保存 PDF</a></div></div></article>' +
        '</div>' + rules +
        '<div class="honest-note">' + ICONS.info + '<span><strong>使用前说明：</strong>公开原卷由学校官网公开资料渠道整理，仅题目卷，未附参考答案。两份卷子属同一次考试，大量题目同模换数，适合熟悉卷面与题型，不代表下一次命题。训练题均为独立编写的原创变式。</span></div>';
    }
    return '<section class="final-page">' +
      '<header class="final-hero ' + (unlocked ? 'unlocked' : '') + '"><div><p class="eyebrow"><span class="eyebrow-dot"></span>GRADUATION CHECK · 结业体验</p><h1>' + (unlocked ? '七天主线走通了。<br>现在，独立做一遍。' : '先走完七天，<br>再去碰原卷。') + '</h1><p>' + (unlocked ? '原创变式练的是手感，原卷检验的是你能不能在没有提示的情况下，把会做的题稳稳拿下来。' : '为什么现在不解锁？因为直接写原卷容易变成“看一题、会一题”。先把题型一个个练熟，再用整套卷子检验。') + '</p></div><div class="final-progress"><strong>' + stats.completedDays + '<small> / 7 天</small></strong><span>' + (unlocked ? '主线已完成，原卷已解锁' : '每天 10 题全部动手作答后完成') + '</span><div class="final-dots" aria-label="各天完成情况">' + dots + '</div></div></header>' +
      body +
    '</section>';
  }

  function renderNotFound() {
    return '<section class="empty-state"><span class="empty-art">' + ICONS.info + '</span><h2>这个页面没有找到。</h2><p>可能是链接写错了。回到学习计划，继续今天的十道题。</p><a class="button primary" href="#/home">返回学习计划<span class="arrow" aria-hidden="true">→</span></a></section>';
  }

  // ---------- Routing and events ----------

  function parseRoute() {
    const clean = (location.hash || '#/home').replace(/^#\/?/, '').replace(/\/+$/, '');
    const parts = clean.split('/').filter(Boolean);
    if (!parts.length || parts[0] === 'home') return { name: 'home' };
    if (parts[0] === 'review') return { name: 'review' };
    if (parts[0] === 'final') return { name: 'final' };
    if (parts[0] === 'day' && parts.length === 2 && /^[1-7]$/.test(parts[1])) return { name: 'day', day: Number(parts[1]) };
    if (parts[0] === 'day' && parts.length === 4 && parts[2] === 'q' && /^[1-7]$/.test(parts[1])) return { name: 'question', day: Number(parts[1]), id: parts[3] };
    return { name: 'notfound' };
  }

  function updateChrome(route) {
    const stats = overallStats();
    const section = route.name === 'home' || route.name === 'day' || route.name === 'question' ? 'home' : route.name;
    $$('[data-nav]').forEach(link => {
      const active = link.dataset.nav === section;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    $$('[data-badge="review"]').forEach(badge => {
      badge.textContent = String(stats.needsFix);
      badge.hidden = stats.needsFix === 0;
    });
    $$('[data-lock-mini]').forEach(lock => { lock.hidden = stats.completedDays === days.length; });
  }

  function ensureHomeHash() {
    if (!location.hash) history.replaceState(null, '', '#/home');
  }

  function renderRoute(options = {}) {
    ensureHomeHash();
    const route = parseRoute();
    const view = $('#view');
    let html;
    let title;
    if (route.name === 'home') {
      html = renderHome();
      title = '学习计划 · ' + QUIZ_TITLE;
    } else if (route.name === 'day') {
      html = renderDay(route.day);
      const day = days.find(item => item.day === route.day);
      title = day ? 'Day ' + pad2(day.day) + ' ' + day.title + ' · ' + QUIZ_TITLE : '页面未找到 · ' + QUIZ_TITLE;
    } else if (route.name === 'question') {
      const q = questionById.get(route.id);
      html = renderQuestion(route.day, route.id);
      title = q && q.day === route.day ? '第 ' + (questionsForDay(route.day).findIndex(item => item.id === q.id) + 1) + ' 题 ' + q.topic + ' · ' + QUIZ_TITLE : '页面未找到 · ' + QUIZ_TITLE;
    } else if (route.name === 'review') {
      html = renderReview();
      title = '错题本 · ' + QUIZ_TITLE;
    } else if (route.name === 'final') {
      html = renderFinal();
      title = '结业体验 · ' + QUIZ_TITLE;
    } else {
      html = renderNotFound();
      title = '页面未找到 · ' + QUIZ_TITLE;
    }
    view.innerHTML = html;
    document.title = title;
    updateChrome(route);
    enhance(route);
    if (!options.keepScroll) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
  }

  function handleRouteChange() {
    // A return to the same question starts with a clean input, not a stale selection.
    ui.choice = null;
    ui.formError = '';
    ui.retryId = null;
    ui.selfOpenId = null;
    if (state && typeof state === 'object') {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_error) { /* no-op */ }
    }
    renderRoute();
  }

  function enhanceQuestion(route, q) {
    const record = recordOf(q.id);
    const showSaved = isAnswered(q.id) && ui.retryId !== q.id;

    const hintButton = $('#showHintBtn');
    if (hintButton) {
      hintButton.addEventListener('click', () => {
        state.hintUsed[q.id] = true;
        persistState();
        renderRoute({ keepScroll: true });
        const hint = $('.hint-box');
        if (hint) hint.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
    }

    if ($('#retryBtn')) {
      $('#retryBtn').addEventListener('click', () => {
        ui.retryId = q.id;
        ui.choice = null;
        ui.formError = '';
        ui.selfOpenId = null;
        renderRoute({ keepScroll: true });
        const card = $('.question-card');
        if (card) card.scrollIntoView({ block: 'start', behavior: 'smooth' });
      });
    }

    if (q.type === 'choice' && !showSaved) {
      $$('.choice', $('.choices')).forEach(button => {
        button.addEventListener('click', () => {
          ui.choice = Number(button.dataset.choice);
          ui.formError = '';
          $$('.choice', $('.choices')).forEach(other => {
            const selected = Number(other.dataset.choice) === ui.choice;
            other.classList.toggle('is-selected', selected);
            other.setAttribute('aria-checked', selected ? 'true' : 'false');
          });
          const submit = $('#submitChoice');
          if (submit) submit.disabled = false;
          const error = $('#formError');
          if (error) error.textContent = '';
        });
      });
      const submitChoice = $('#submitChoice');
      if (submitChoice) {
        submitChoice.addEventListener('click', () => {
          if (ui.choice === null) {
            ui.formError = '先选一个选项，再确认。';
            const error = $('#formError');
            if (error) error.textContent = ui.formError;
            return;
          }
          const chosen = ui.choice;
          recordResult(q, chosen === q.answer ? 'correct' : 'wrong', { input: String(chosen) });
          ui.choice = null;
          ui.retryId = null;
          ui.formError = '';
          renderRoute({ keepScroll: true });
        });
      }
    }

    if (q.type === 'fill' && !showSaved) {
      const form = $('#fillForm');
      const input = $('#fillInput');
      if (form && input) {
        form.addEventListener('submit', event => {
          event.preventDefault();
          const value = input.value.trim();
          if (!value) {
            ui.formError = '先写下你的答案，再确认。';
            const error = $('#formError');
            if (error) error.textContent = ui.formError;
            input.focus();
            return;
          }
          const correct = gradeFill(q, value);
          recordResult(q, correct ? 'correct' : 'wrong', { input: value });
          ui.formError = '';
          ui.retryId = null;
          renderRoute({ keepScroll: true });
        });
        $$('.symbol-key', $('.symbol-row')).forEach(button => {
          button.addEventListener('click', () => {
            const symbol = button.dataset.symbol || '';
            const start = typeof input.selectionStart === 'number' ? input.selectionStart : input.value.length;
            const end = typeof input.selectionEnd === 'number' ? input.selectionEnd : start;
            input.value = input.value.slice(0, start) + symbol + input.value.slice(end);
            const position = start + symbol.length;
            input.focus();
            try { input.setSelectionRange(position, position); } catch (_error) { /* some mobile browsers restrict this */ }
          });
        });
      }
    }

    if (q.type === 'calc' || q.type === 'solution') {
      const area = $('#draftArea');
      if (area) {
        area.addEventListener('input', () => {
          updateDraft(q.id, area.value);
          const status = $('#draftStatus');
          if (status) status.innerHTML = ICONS.check + '已自动保存';
          const finish = $('#finishDraftBtn');
          if (finish) finish.firstChild.textContent = area.value.trim() ? '写好了，开始自评' : '我已尝试，开始自评';
        });
      }
      const finish = $('#finishDraftBtn');
      if (finish) {
        finish.addEventListener('click', () => {
          if (area) updateDraft(q.id, area.value);
          ui.selfOpenId = q.id;
          renderRoute({ keepScroll: true });
          const first = $('.self-option');
          if (first) {
            first.scrollIntoView({ block: 'center', behavior: 'smooth' });
            first.focus({ preventScroll: true });
          }
        });
      }
      $$('.self-option').forEach(button => {
        button.addEventListener('click', () => {
          const evaluation = button.dataset.eval;
          if (!['independent', 'assisted', 'unsolved'].includes(evaluation)) return;
          const draft = area ? area.value : ((recordOf(q.id) && recordOf(q.id).draft) || '');
          recordResult(q, evaluation, { draft });
          ui.selfOpenId = null;
          ui.retryId = null;
          renderRoute({ keepScroll: true });
        });
      });
    }

    // After auto-grading, announce the feedback and keep the user at the result.
    if (showSaved) {
      const feedback = $('.feedback');
      if (feedback) feedback.focus({ preventScroll: true });
    }
  }

  function enhance(route) {
    if (route.name === 'question') {
      const q = questionById.get(route.id);
      if (q) enhanceQuestion(route, q);
    }
    if (route.name === 'review') {
      const pendingTab = $('#tabPending');
      const fixedTab = $('#tabFixed');
      if (pendingTab) pendingTab.addEventListener('click', () => { ui.reviewFilter = 'pending'; renderRoute({ keepScroll: true }); });
      if (fixedTab) fixedTab.addEventListener('click', () => { ui.reviewFilter = 'fixed'; renderRoute({ keepScroll: true }); });
      const showFixed = $('#showFixed');
      if (showFixed) showFixed.addEventListener('click', () => { ui.reviewFilter = 'fixed'; renderRoute({ keepScroll: true }); });
      const showPending = $('#showPending');
      if (showPending) showPending.addEventListener('click', () => { ui.reviewFilter = 'pending'; renderRoute({ keepScroll: true }); });
    }
  }

  function bindGlobal() {
    window.addEventListener('hashchange', handleRouteChange);
    const dialog = $('#confirmReset');
    const resetButton = $('#resetProgress');
    const cancel = $('#cancelReset');
    const confirm = $('#confirmResetBtn');
    if (resetButton && dialog && cancel && confirm) {
      resetButton.addEventListener('click', () => {
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else if (window.confirm('清空这七天的学习记录？此操作无法恢复。')) {
          state = freshState();
          persistState();
          ui.reviewFilter = 'pending';
          renderRoute();
          showToast('本机学习记录已清空。');
        }
      });
      cancel.addEventListener('click', () => dialog.close());
      confirm.addEventListener('click', () => {
        state = freshState();
        persistState();
        ui.choice = null;
        ui.formError = '';
        ui.retryId = null;
        ui.selfOpenId = null;
        ui.reviewFilter = 'pending';
        dialog.close();
        renderRoute();
        showToast('本机学习记录已清空，可以重新出发了。');
      });
      dialog.addEventListener('click', event => {
        if (event.target === dialog) dialog.close();
      });
    }
    window.addEventListener('pagehide', () => {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_error) { /* nothing else to do */ }
    });
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (!/^https?:$/.test(location.protocol)) return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Offline installation is an enhancement; the app still works online without it.
      });
    });
  }

  // Expose pure helpers for deterministic smoke tests; the UI keeps no global mutable state here.
  window.CalcWeek = Object.freeze({
    normalizeAnswer,
    gradeFill,
    questions,
    storageKey: STORAGE_KEY
  });

  bindGlobal();
  ensureHomeHash();
  renderRoute();
  registerServiceWorker();
})();
