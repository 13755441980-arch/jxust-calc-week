// Dependency-free browser smoke test over the Chrome DevTools Protocol.
// Usage: node scripts/e2e-smoke.mjs [baseUrl]
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const baseUrl = process.argv[2] || 'http://127.0.0.1:8765';
const shotsDir = join(root, 'assets', 'previews');
const profileDir = join(root, '..', '.edge-e2e-profile');
const edgePath = process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const port = 9333;
mkdirSync(shotsDir, { recursive: true });
if (existsSync(profileDir)) rmSync(profileDir, { recursive: true, force: true });

const sleep = ms => new Promise(resolveSleep => setTimeout(resolveSleep, ms));
const results = [];
const runtimeErrors = [];
const check = (name, condition, detail = '') => {
  results.push({ name, ok: Boolean(condition), detail });
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
  if (!condition) throw new Error(`Assertion failed: ${name}: ${detail}`);
};

class CDP {
  constructor(url) {
    this.url = url;
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
  }
  connect() {
    return new Promise((resolveConnection, reject) => {
      this.ws = new WebSocket(this.url);
      this.ws.addEventListener('open', () => resolveConnection());
      this.ws.addEventListener('error', reject);
      this.ws.addEventListener('message', event => {
        const message = JSON.parse(event.data);
        if (message.id) {
          const waiter = this.pending.get(message.id);
          if (!waiter) return;
          this.pending.delete(message.id);
          if (message.error) waiter.reject(new Error(JSON.stringify(message.error)));
          else waiter.resolve(message.result);
        } else if (message.method) {
          for (const listener of this.listeners.get(message.method) || []) listener(message.params);
        }
      });
    });
  }
  on(method, listener) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(listener);
  }
  send(method, params = {}) {
    return new Promise((resolveCall, reject) => {
      const id = ++this.id;
      this.pending.set(id, { resolve: resolveCall, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
}

let child;
let cdp;
try {
  child = spawn(edgePath, [
    '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--disable-features=msEdgeFirstRunExperience,msEdgeSidebarV2',
    '--remote-debugging-port=' + port, '--user-data-dir=' + profileDir, '--window-size=1440,1100', 'about:blank'
  ], { stdio: 'ignore', windowsHide: true });

  let targets;
  for (let attempt = 0; attempt < 80; attempt++) {
    try {
      targets = await fetch(`http://127.0.0.1:${port}/json/list`).then(response => response.json());
      if (targets.some(target => target.type === 'page')) break;
    } catch (_error) { /* browser still starting */ }
    await sleep(150);
  }
  const page = targets && targets.find(target => target.type === 'page');
  if (!page) throw new Error('Could not find headless Edge page target');
  cdp = new CDP(page.webSocketDebuggerUrl);
  await cdp.connect();
  await Promise.all(['Page.enable', 'Runtime.enable', 'Log.enable', 'Network.enable'].map(method => cdp.send(method)));
  cdp.on('Runtime.exceptionThrown', event => runtimeErrors.push(event.exceptionDetails.text + ' ' + (event.exceptionDetails.exception?.description || '')));
  cdp.on('Log.entryAdded', event => { if (event.entry.level === 'error') runtimeErrors.push(event.entry.text); });

  const evaluate = async expression => {
    const response = await cdp.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (response.exceptionDetails) throw new Error('Page evaluation failed: ' + (response.exceptionDetails.exception?.description || response.exceptionDetails.text));
    return response.result.value;
  };
  const waitFor = async (expression, timeout = 12000) => {
    const started = Date.now();
    while (Date.now() - started < timeout) {
      try { if (await evaluate(`Boolean(${expression})`)) return; } catch (_error) { /* navigation may still be committing */ }
      await sleep(100);
    }
    try {
      console.error('WAIT DEBUG', await evaluate(`JSON.stringify({ href: location.href, title: document.title, view: (document.querySelector('#view')?.innerHTML || '').slice(0, 500) })`));
    } catch (_error) { /* page context unavailable */ }
    throw new Error('Timed out waiting for ' + expression);
  };
  const click = async selector => {
    const clicked = await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return false; el.click(); return true; })()`);
    if (!clicked) throw new Error('Click target missing: ' + selector);
    await sleep(160);
  };
  const setViewport = async (width, height, mobile = false) => cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  const screenshot = async (name, fullPage = true) => {
    let params = { format: 'png', fromSurface: true };
    if (fullPage) {
      const metrics = await cdp.send('Page.getLayoutMetrics');
      const size = metrics.cssContentSize || metrics.contentSize;
      params.captureBeyondViewport = true;
      params.clip = { x: 0, y: 0, width: Math.ceil(size.width), height: Math.ceil(size.height), scale: 1 };
    }
    const result = await cdp.send('Page.captureScreenshot', params);
    const path = join(shotsDir, name + '.png');
    writeFileSync(path, Buffer.from(result.data, 'base64'));
    console.log('SHOT ', name + '.png');
  };
  const goHash = async (hash, selector) => {
    await evaluate(`location.hash = ${JSON.stringify(hash)}`);
    await waitFor(`document.querySelector(${JSON.stringify(selector)})`);
  };
  const readState = () => evaluate(`JSON.parse(localStorage.getItem(window.CalcWeek.storageKey) || 'null')`);
  const question = id => evaluate(`window.CalcWeek.questions.find(q => q.id === ${JSON.stringify(id)})`);

  await setViewport(1440, 1100);
  await cdp.send('Page.navigate', { url: baseUrl + '/' });
  await waitFor(`document.querySelector('.home-view')`);
  await evaluate(`document.fonts.ready.then(() => true)`);

  check('首页加载且呈现七日路线', await evaluate(`document.querySelectorAll('.day-card').length`) === 7);
  check('首页标题正确', (await evaluate(`document.title`)).includes('学习计划'), await evaluate(`document.title`));
  check('KaTeX/自定义公式未报错', await evaluate(`document.querySelectorAll('.math-error').length`) === 0);
  check('应用脚本与本地题库已加载', await evaluate(`typeof window.CalcWeek?.gradeFill === 'function' && window.CalcWeek.questions.length === 70`));
  check('2026考情版：70题全部配有知识点与公式提示', await evaluate(`window.CalcWeek.questions.every(q => q.hint && q.hint.knowledge.trim().length > 0 && q.hint.formula.trim().length > 0)`));
  const hintMathErrors = await evaluate(`(() => { const errors = []; window.CalcWeek.questions.forEach(q => { String(q.hint.formula).split('$').forEach((part, index) => { if (index % 2 === 1) { try { window.katex.renderToString(part, { throwOnError: true, strict: 'ignore', trust: false }); } catch (error) { errors.push(q.id + ': ' + error.message); } } }); }); return errors; })()`);
  check('70题提示公式全部能被本地KaTeX渲染', hintMathErrors.length === 0, hintMathErrors.join(' | ').slice(0, 500));
  check('2026题库已纳入定积分几何应用与综合预测题', await evaluate(`window.CalcWeek.days.length === 7 && window.CalcWeek.days[5].title.includes('几何应用') && window.CalcWeek.days[6].title.includes('综合') && window.CalcWeek.questions.filter(q => q.day === 6 && (q.topic.includes('弧长') || q.topic.includes('旋转体体积'))).length >= 3 && window.CalcWeek.questions.find(q => q.id === 'd7q1').topic.includes('分段')`));
  check('初始已答/待攻克统计为0', await evaluate(`document.querySelectorAll('.metric strong')[0].textContent.trim()`) === '0 / 70 题');
  check('桌面首页无横向溢出', await evaluate(`document.documentElement.scrollWidth <= window.innerWidth + 1`));
  await screenshot('01-home-desktop', true);

  await setViewport(390, 844, true);
  await sleep(300);
  check('手机首页无横向溢出', await evaluate(`document.documentElement.scrollWidth <= window.innerWidth + 1`), await evaluate(`document.documentElement.scrollWidth + ' / ' + innerWidth`));
  await screenshot('02-home-mobile', true);
  await setViewport(1440, 1100);

  await goHash('#/day/1', '.day-page');
  check('Day 1 显示10题、4大题型', await evaluate(`document.querySelectorAll('.question-row').length === 10 && document.querySelectorAll('.question-group').length === 4`));
  check('Day 1 显示每题都有提示与45分钟', await evaluate(`document.querySelector('.tip-strip').textContent.includes('10 题都有提示') && document.querySelector('.day-banner-meta').textContent.includes('每题可点提示') && document.querySelector('.day-banner-meta').textContent.includes('45 分钟')`));
  check('Day页KaTeX无错误', await evaluate(`document.querySelectorAll('.math-error').length === 0`));
  await screenshot('03-day1-desktop', true);

  const crawlFailures = [];
  for (const item of await evaluate(`window.CalcWeek.questions.map(q => ({ id: q.id, day: q.day }))`)) {
    await goHash(`#/day/${item.day}/q/${item.id}`, '.question-card');
    const info = await evaluate(`({ errors: document.querySelectorAll('.math-error').length, hintReady: Boolean(document.querySelector('#showHintBtn') || document.querySelector('.hint-box')), overflow: document.documentElement.scrollWidth > window.innerWidth + 1 })`);
    if (info.errors || !info.hintReady || info.overflow) crawlFailures.push(item.id + ': ' + JSON.stringify(info));
  }
  check('70题逐题打开均无公式错误、横向溢出且提示入口可用', crawlFailures.length === 0, crawlFailures.join(' | ').slice(0, 800));

  const q1 = await question('d1q1');
  await goHash('#/day/1/q/d1q1', '.question-card');
  check('选择题显示四个选项且未显示结果', await evaluate(`document.querySelectorAll('.choice').length === 4 && !document.querySelector('.feedback')`));
  check('选择题初始无公式错误', await evaluate(`document.querySelectorAll('.math-error').length === 0`));
  check('选择题公式已渲染为 KaTeX', await evaluate(`document.querySelectorAll('.katex').length`) > 0);
  await click(`.choice[data-choice="${(q1.answer + 1) % 4}"]`);
  check('选定后确认按钮可用', !(await evaluate(`document.querySelector('#submitChoice').disabled`)));
  await screenshot('04-choice-selected', true);
  await click('#submitChoice');
  await waitFor(`document.querySelector('.feedback.is-wrong')`);
  let saved = await readState();
  check('错选记录为 wrong 且保存原选择', saved.records.d1q1.lastResult === 'wrong' && Number(saved.records.d1q1.history[0].input) === (q1.answer + 1) % 4);
  check('错选只提示所选项，不暴露正确选项', await evaluate(`document.querySelectorAll('.choice.is-wrong.is-locked').length === 1 && document.querySelectorAll('.choice.is-correct').length === 0`));
  check('选择题反馈不提正确答案或解析', await evaluate(`!document.querySelector('.feedback').textContent.includes('正确答案') && !document.querySelector('.feedback').textContent.includes('解析')`));
  await screenshot('05-choice-wrong', true);

  await cdp.send('Page.reload', {});
  await waitFor(`document.querySelector('.feedback.is-wrong')`);
  check('刷新后错选与反馈仍保留', await evaluate(`document.querySelector('.feedback.is-wrong') !== null && document.querySelectorAll('.choice.is-locked').length === 4`));
  await click('#retryBtn');
  await waitFor(`document.querySelector('#submitChoice')`);
  check('重做时输入状态已重置', await evaluate(`!document.querySelector('.feedback') && document.querySelectorAll('.choice.is-locked').length === 0`));
  await click(`.choice[data-choice="${q1.answer}"]`);
  await click('#submitChoice');
  await waitFor(`document.querySelector('.feedback:not(.is-wrong):not(.is-partial)')`);
  saved = await readState();
  check('订正后 lastResult=correct，历史保留两次', saved.records.d1q1.lastResult === 'correct' && saved.records.d1q1.history.length === 2);
  check('订正后待攻克徽章清零', (await evaluate(`document.querySelector('[data-nav="review"] .nav-badge').hidden`)) === true);

  const q4 = await question('d1q4');
  await goHash('#/day/1/q/d1q4', '#fillForm');
  check('填空题显示输入框与符号快捷键', await evaluate(`document.querySelectorAll('.symbol-key').length === 8 && !document.querySelector('.feedback')`));
  await evaluate(`(() => { const input = document.querySelector('#fillInput'); input.value = '999'; input.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('#fillForm').requestSubmit(); return true; })()`);
  await waitFor(`document.querySelector('.feedback.is-wrong')`);
  saved = await readState();
  check('错误填空自动判 wrong 并保存输入', saved.records.d1q4.lastResult === 'wrong' && saved.records.d1q4.history[0].input === '999');
  check('错误填空不回显标准答案', !(await evaluate(`document.querySelector('.answer-zone').textContent.includes(${JSON.stringify(String(q4.accept[0]))})`)));
  await click('#retryBtn');
  await waitFor(`document.querySelector('#fillInput')`);
  await evaluate(`(() => { const input = document.querySelector('#fillInput'); input.value = '10'; input.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('#fillForm').requestSubmit(); return true; })()`);
  await waitFor(`document.querySelector('.feedback:not(.is-wrong):not(.is-partial)')`);
  saved = await readState();
  check('填空订正 correct 且历史2次', saved.records.d1q4.lastResult === 'correct' && saved.records.d1q4.history.length === 2);
  check('纯数值仍接受等价写法（2.0 对 2）', await evaluate(`CalcWeek.gradeFill({ id: 'numeric-test', accept: ['2'] }, '2.0')`));
  check('符号归一化（π、pi、乘号与小数）', await evaluate(`CalcWeek.gradeFill({ id: 'symbol-test', accept: ['6*pi'] }, '6π') && CalcWeek.gradeFill({ id: 'decor-test', accept: ['9/8'] }, '1.125')`));

  await goHash('#/day/1/q/d1q7', '#draftArea');
  await evaluate(`(() => { const area = document.querySelector('#draftArea'); area.value = '设 t=x²，先换元，最后得到结果。'; area.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  saved = await readState();
  check('主观题草稿即时自动保存', saved.records.d1q7.draft.includes('先换元') && saved.records.d1q7.history.length === 0);
  await click('#finishDraftBtn');
  await waitFor(`document.querySelectorAll('.self-option').length === 3`);
  check('自评出现独立/提示后/未完成三档', await evaluate(`Array.from(document.querySelectorAll('.self-option')).map(x => x.dataset.eval).join(',')`) === 'independent,assisted,unsolved');
  await screenshot('06-calc-self-eval', true);
  await click('.self-option[data-eval="assisted"]');
  await waitFor(`document.querySelector('.feedback.is-partial')`);
  saved = await readState();
  check('选提示后做出 → assisted，进入错题本', saved.records.d1q7.lastResult === 'assisted' && saved.records.d1q7.draft.includes('先换元'));
  check('错题本徽章显示1', (await evaluate(`document.querySelector('[data-nav="review"] .nav-badge').textContent`)) === '1');
  await goHash('#/review', '.review-page');
  const q7 = await question('d1q7');
  check('错题本待攻克列表出现该题', await evaluate(`document.querySelectorAll('.review-item').length === 1 && document.querySelector('.review-item h3').textContent === ${JSON.stringify(q7.topic)}`));
  await screenshot('07-review-pending', true);
  await click('.review-item');
  await waitFor(`document.querySelector('.feedback.is-partial')`);
  await click('#retryBtn');
  await waitFor(`document.querySelector('#draftArea')`);
  check('错题重做保留原草稿', (await evaluate(`document.querySelector('#draftArea').value`)).includes('先换元'));
  await click('#finishDraftBtn');
  await waitFor(`document.querySelector('.self-option[data-eval="independent"]')`);
  await click('.self-option[data-eval="independent"]');
  await waitFor(`document.querySelector('.feedback:not(.is-wrong):not(.is-partial)')`);
  saved = await readState();
  check('重做独立做出 → independent，历史2次且草稿保留', saved.records.d1q7.lastResult === 'independent' && saved.records.d1q7.history.length === 2 && saved.records.d1q7.draft.includes('先换元'));
  check('错题本待攻克清零', (await evaluate(`document.querySelector('[data-nav="review"] .nav-badge').hidden`)) === true);
  await goHash('#/review', '.review-page');
  await click('#tabFixed');
  await waitFor(`document.querySelector('.review-item.is-fixed')`);
  check('已拿下列表保留曾订正的题', await evaluate(`document.querySelectorAll('.review-item.is-fixed').length === 3`));

  await goHash('#/day/1/q/d1q2', '.question-card');
  await click('#showHintBtn');
  await waitFor(`document.querySelector('.hint-box')`);
  saved = await readState();
  check('Day1提示按需展开并记住，公式正常', saved.hintUsed.d1q2 === true && await evaluate(`document.querySelectorAll('.hint-box .math-error').length === 0 && document.querySelector('.hint-box').textContent.includes('只给方向与公式')`));
  await screenshot('08-hint-open', true);
  await goHash('#/day/4/q/d4q1', '.question-card');
  check('Day 4 同样提供提示按钮', await evaluate(`document.querySelector('#showHintBtn')?.textContent.includes('用一点提示') === true`));
  await click('#showHintBtn');
  await waitFor(`document.querySelector('.hint-box')`);
  check('Day 4 提示展开后包含知识点与渲染后的公式', await evaluate(`document.querySelector('.hint-box .hint-knowledge').textContent.length > 8 && document.querySelectorAll('.hint-box .katex').length > 0 && document.querySelectorAll('.hint-box .math-error').length === 0`));
  await screenshot('08b-day4-hint-open', true);
  await goHash('#/day/7/q/d7q7', '.question-card');
  check('Day 7 综合新题可显示且可点提示', await evaluate(`document.querySelectorAll('.math-error').length === 0 && document.querySelector('#showHintBtn') !== null && document.querySelector('.question-title').textContent.includes('变上限')`));
  await click('#showHintBtn');
  await waitFor(`document.querySelector('.hint-box')`);
  check('Day 7 综合新题提示文字与公式全部正常渲染', await evaluate(`document.querySelectorAll('.hint-box .math-error').length === 0 && document.querySelectorAll('.hint-box .hint-knowledge .katex').length > 0 && document.querySelectorAll('.hint-box .hint-formula .katex').length > 0 && !document.querySelector('.hint-box').textContent.includes('$')`));
  await screenshot('08c-day7-hint-open', true);
  await goHash('#/day/6', '.day-page');
  check('Day 6 已改为定积分几何应用且无旧微分方程题', await evaluate(`document.querySelector('.day-banner h1').textContent.includes('几何应用') && document.querySelector('.day-page').textContent.includes('弧长') && !document.querySelector('.day-page').textContent.includes('微分方程')`));
  await screenshot('14-day6-desktop', true);

  await setViewport(390, 844, true);
  await goHash('#/day/6/q/d6q10', '.question-card');
  await evaluate(`document.fonts.ready.then(() => true)`);
  await click('#showHintBtn');
  await waitFor(`document.querySelector('.hint-box')`);
  check('手机端 Day 6 心形线综合题与提示公式不溢出', await evaluate(`document.documentElement.scrollWidth <= window.innerWidth + 1 && document.querySelectorAll('.math-error').length === 0 && document.querySelectorAll('.hint-box .katex').length >= 2`));
  await screenshot('15-day6-solution-mobile', true);
  await setViewport(1440, 1100);

  await goHash('#/final', '.final-page');
  check('初始结业体验锁定且不渲染原卷卡', await evaluate(`document.querySelector('.locked-panel') !== null && document.querySelectorAll('.paper-card').length === 0`));
  await screenshot('09-final-locked', true);

  await setViewport(390, 844, true);
  await goHash('#/day/2', '.day-page');
  check('手机Day页无横向溢出', await evaluate(`document.documentElement.scrollWidth <= window.innerWidth + 1`), await evaluate(`document.documentElement.scrollWidth + ' / ' + innerWidth`));
  await screenshot('10-day2-mobile', true);
  await goHash('#/day/2/q/d2q4', '.question-card');
  await evaluate(`document.fonts.ready.then(() => true)`);
  check('手机题目页无横向溢出且公式正常', await evaluate(`document.documentElement.scrollWidth <= window.innerWidth + 1 && document.querySelectorAll('.math-error').length === 0`), await evaluate(`document.documentElement.scrollWidth + ' / ' + innerWidth`));
  await screenshot('11-question-fill-mobile', true);
  await setViewport(1440, 1100);

  // Seed a completed week to exercise the unlocked state and offline cache.
  const seedJson = await evaluate(`JSON.stringify((() => {
    const now = new Date().toISOString();
    const records = {};
    window.CalcWeek.questions.forEach(q => { records[q.id] = { firstResult: 'independent', lastResult: 'independent', history: [{ result: 'independent', input: null, at: now, hintUsed: false }], draft: '' }; });
    return { version: 1, records, hintUsed: {}, studyDates: ['2026-12-27'], startedAt: now, updatedAt: now };
  })())`);
  // pagehide persists the previous in-memory state, so inject the fixture before app.js on the next document.
  const { identifier: seedScriptId } = await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
    source: `try { localStorage.setItem(${JSON.stringify('jxust-calc-week:progress:v1')}, ${JSON.stringify(seedJson)}); } catch (_error) {}`
  });
  await evaluate(`location.reload()`);
  await sleep(500);
  await waitFor(`document.querySelector('.session-page, .day-page, .home-view, .final-page, .review-page')`);
  await cdp.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: seedScriptId });
  await goHash('#/home', '.home-view');
  await waitFor(`document.querySelector('.home-view')`);
  const completedMetric = await evaluate(`document.querySelectorAll('.metric strong')[0]?.textContent.replace(/\\s/g, '')`);
  check('模拟完成七天后首页统计70/70', completedMetric === '70/70题', completedMetric);
  await goHash('#/final', '.final-page');
  check('七天后解锁两张原卷卡与PDF链接', await evaluate(`document.querySelectorAll('.paper-card').length === 2 && document.querySelectorAll('a[href="papers/gaoshu-A.pdf"]').length >= 1 && document.querySelectorAll('a[href="papers/gaoshu-B.pdf"]').length >= 1`));
  // Over the live HTTPS site these two thumbnails may arrive after the route renders.
  await waitFor(`Array.from(document.querySelectorAll('.paper-thumb')).length === 2 && Array.from(document.querySelectorAll('.paper-thumb')).every(img => img.complete && img.naturalWidth > 0)`, 20000);
  check('原卷缩略图加载成功', await evaluate(`Array.from(document.querySelectorAll('.paper-thumb')).every(img => img.complete && img.naturalWidth > 0)`));
  await screenshot('12-final-unlocked', true);
  await setViewport(390, 844, true);
  await sleep(250);
  await screenshot('13-final-unlocked-mobile', true);
  await setViewport(1440, 1100);
  await sleep(150);

  const swReady = await evaluate(`navigator.serviceWorker.ready.then(reg => ({ active: !!reg.active, controller: !!navigator.serviceWorker.controller }))`);
  check('Service Worker 已激活', swReady.active, JSON.stringify(swReady));
  if (!swReady.controller) {
    await cdp.send('Page.reload', {});
    await waitFor(`document.querySelector('.final-page')`);
  }
  check('Service Worker 正在控制页面', await evaluate(`!!navigator.serviceWorker.controller`));
  const cacheInfo = await evaluate(`(async () => { const keys = await caches.keys(); const cache = await caches.open(keys[0]); return { keys, count: (await cache.keys()).length }; })()`);
  check('离线缓存包含全部37项资源', cacheInfo.count === 37, JSON.stringify(cacheInfo));
  await cdp.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await cdp.send('Page.reload', {});
  await waitFor(`document.querySelector('.final-page')`, 15000);
  check('断网刷新仍可加载应用与原卷入口', await evaluate(`document.querySelectorAll('.paper-card').length === 2`));
  await evaluate(`navigator.serviceWorker.controller.postMessage('offline-check')`).catch(() => {});
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });

  // Reset dialog should genuinely clear all local records.
  await goHash('#/home', '.home-view');
  await click('#resetProgress');
  check('清空进度需要确认弹窗', await evaluate(`document.querySelector('#confirmReset').open === true`));
  await click('#confirmResetBtn');
  await waitFor(`!document.querySelector('#confirmReset').open`);
  saved = await readState();
  check('确认后仅清除本机学习记录，题库保持完整', Object.keys(saved.records).length === 0 && await evaluate(`window.CalcWeek.questions.length`) === 70);

  await sleep(300);
  check('整个浏览器冒烟过程无未捕获异常/控制台错误', runtimeErrors.length === 0, runtimeErrors.join(' | ').slice(0, 1000));
  writeFileSync(join(root, 'scripts', 'e2e-last-run.json'), JSON.stringify({ baseUrl, checkedAt: new Date().toISOString(), total: results.length, passed: results.filter(x => x.ok).length, results, runtimeErrors }, null, 2));
  console.log(`\nALL ${results.length} CHECKS PASSED`);
} catch (error) {
  console.error('RUNTIME ERRORS:', runtimeErrors.join('\n'));
  throw error;
} finally {
  if (cdp) {
    try { await cdp.send('Browser.close'); } catch (_error) { /* already closed */ }
  }
  if (child) {
    await Promise.race([new Promise(resolveExit => child.once('exit', resolveExit)), sleep(2000)]);
    if (child.exitCode === null) child.kill();
  }
  try { if (existsSync(profileDir)) rmSync(profileDir, { recursive: true, force: true }); } catch (_error) { /* profile may be locked briefly */ }
}
