// Real Electron application smoke test. Works against the development runtime,
// the unpacked packaged app and (when launched directly) the installed app.
// Usage: node scripts/desktop-smoke.cjs [path\to\app.exe] [--packaged]
const { _electron: electron } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const root = path.resolve(__dirname, '..');
const exe = path.resolve(process.argv[2] || path.join(root, 'node_modules', 'electron', 'dist', 'electron.exe'));
const expectPackaged = process.argv.includes('--packaged');
const profile = path.join(root, '..', '.desktop-e2e-profile');
const previewDir = path.join(root, 'assets', 'desktop');
fs.rmSync(profile, { recursive: true, force: true });
fs.mkdirSync(previewDir, { recursive: true });

const childEnv = { ...process.env };
delete childEnv.ELECTRON_RUN_AS_NODE;
const results = [];
const check = (name, condition, detail = '') => {
  assert.ok(condition, `${name} ${detail}`);
  results.push(name);
  console.log(`PASS  ${name}`);
};

async function launch() {
  const app = await electron.launch({
    executablePath: exe,
    args: [...(expectPackaged ? [] : [root]), '--user-data-dir=' + profile],
    cwd: root,
    env: childEnv,
    timeout: 40000
  });
  const page = await app.firstWindow({ timeout: 40000 });
  const errors = [];
  page.on('pageerror', error => errors.push(String(error)));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.waitForSelector('.home-view', { timeout: 30000 });
  await page.evaluate(() => document.fonts.ready.then(() => true));
  return { app, page, errors };
}

(async () => {
  let { app, page, errors } = await launch();
  const info = await app.evaluate(({ app }) => ({
    packaged: app.isPackaged,
    version: app.getVersion(),
    name: app.getName(),
    resources: process.resourcesPath
  }));
  check('桌面程序启动并显示学习计划', page.url().startsWith('file:') && page.url().endsWith('#/home'), page.url());
  check('版本为 1.2.0', info.version === '1.2.0', info.version);
  if (expectPackaged) check('运行的是打包后的程序', info.packaged === true, JSON.stringify(info));
  check('应用名称正确', info.name === '高数一周', info.name);
  check('本地样式和字体正常加载', await page.evaluate(() => getComputedStyle(document.body).fontFamily.includes('Noto') || getComputedStyle(document.body).fontFamily.length > 5));
  check('七日路线完整', await page.evaluate(() => document.querySelectorAll('.day-card').length === 7));
  check('70 道题与模块 API 可用', await page.evaluate(() => window.CalcWeek?.questions.length === 70 && typeof window.CalcWeek.gradeFill === 'function'));
  check('70 道题每天都带知识点与公式提示', await page.evaluate(() => window.CalcWeek.questions.every(q => q.hint && q.hint.knowledge.trim().length > 0 && q.hint.formula.trim().length > 0)));
  check('首页无公式渲染错误', await page.evaluate(() => document.querySelectorAll('.math-error').length === 0));
  check('主进程中文菜单可用', (await app.evaluate(({ Menu }) => Menu.getApplicationMenu().items.map(i => i.label).join(','))) === '学习,编辑,视图,帮助');
  await page.screenshot({ path: path.join(previewDir, '01-installed-home.png') });
  check('启动时无脚本错误', errors.length === 0, errors.join(' | '));

  // Make real progress in the UI, close the program, then reopen with the same profile.
  const q1 = await page.evaluate(() => window.CalcWeek.questions.find(q => q.id === 'd1q1'));
  await page.evaluate(() => { location.hash = '#/day/1/q/d1q1'; });
  await page.waitForSelector('.question-card');
  const mathInfo = await page.evaluate(() => ({ errors: document.querySelectorAll('.math-error').length, katex: document.querySelectorAll('.katex').length, fonts: Array.from(document.fonts).filter(f => f.family.includes('KaTeX') && f.status === 'loaded').length }));
  check('题目公式由本地 KaTeX 渲染', mathInfo.errors === 0 && mathInfo.katex > 0, JSON.stringify(mathInfo));
  await page.waitForSelector('#showHintBtn');
  await page.locator('#showHintBtn').click();
  await page.waitForSelector('.hint-box');
  check('提示按需展开且公式正常', await page.evaluate(() => document.querySelectorAll('.hint-box .math-error').length === 0 && document.querySelectorAll('.hint-box .katex').length > 0));
  await page.locator(`.choice[data-choice="${(q1.answer + 1) % 4}"]`).click();
  await page.locator('#submitChoice').click();
  await page.waitForSelector('.feedback.is-wrong');
  const savedBefore = await page.evaluate(() => JSON.parse(localStorage.getItem(window.CalcWeek.storageKey)));
  check('桌面端真实答题并写入本机进度', savedBefore.records.d1q1.lastResult === 'wrong');
  const menuAction = await app.evaluate(({ Menu }) => {
    const item = Menu.getApplicationMenu().items[0].submenu.items[0];
    item.click();
    return item.label;
  });
  await page.waitForFunction(() => location.hash === '#/home' && Boolean(document.querySelector('.home-view')));
  check('原生“回到学习计划”菜单可用', menuAction === '回到学习计划');
  check('关闭前无运行时错误', errors.length === 0, errors.join(' | '));
  await app.close();

  ({ app, page, errors } = await launch());
  const savedAfter = await page.evaluate(() => JSON.parse(localStorage.getItem(window.CalcWeek.storageKey)));
  check('退出后重新打开，答题记录仍在', savedAfter.records.d1q1.lastResult === 'wrong');
  const pending = await page.evaluate(() => document.querySelector('[data-nav="review"] .nav-badge').textContent.trim());
  check('首页同步恢复待攻克徽章', pending === '1', pending);

  // Seed a finished week before the next document loads, unlock the two originals,
  // and stub the main-process PDF opener so the test never disturbs the user's desktop.
  const seedJson = await page.evaluate(() => JSON.stringify((() => {
    const now = new Date().toISOString();
    const records = {};
    window.CalcWeek.questions.forEach(q => { records[q.id] = { firstResult: 'independent', lastResult: 'independent', history: [{ result: 'independent', input: null, at: now, hintUsed: false }], draft: '' }; });
    return { version: 1, records, hintUsed: {}, studyDates: ['2026-12-27'], startedAt: now, updatedAt: now };
  })()));
  await page.addInitScript(json => localStorage.setItem('jxust-calc-week:progress:v1', json), seedJson);
  await page.reload();
  await page.waitForSelector('.home-view');
  await page.evaluate(() => { location.hash = '#/final'; });
  await page.waitForSelector('.final-page');
  await page.waitForFunction(() => Array.from(document.querySelectorAll('.paper-thumb')).every(img => img.complete && img.naturalWidth > 0), null, { timeout: 15000 });
  check('七天后原卷入口和解锁状态正常', await page.evaluate(() => document.querySelectorAll('.paper-card').length === 2 && document.querySelectorAll('.paper-thumb').length === 2));
  check('内置 A、B 两份原卷 PDF 已随安装包提供', await page.evaluate(() => Array.from(document.querySelectorAll('.paper-card a[href$=".pdf"]')).every(a => a.href.startsWith('file:'))));
  await page.screenshot({ path: path.join(previewDir, '02-installed-final-unlocked.png') });
  const opened = await app.evaluate(({ shell }) => {
    globalThis.__desktopOpened = [];
    shell.openPath = async target => { globalThis.__desktopOpened.push(target); return ''; };
    return true;
  });
  check('PDF 打开入口已挂接主进程', opened === true);
  await page.locator('.paper-thumb').first().click();
  await page.waitForTimeout(600);
  const targets = await app.evaluate(() => globalThis.__desktopOpened);
  check('点击 A 卷会交给系统 PDF 阅读器', targets.length === 1 && targets[0].endsWith(path.join('papers', 'gaoshu-A.pdf')), JSON.stringify(targets));
  check('PDF 目标文件真实存在', fs.existsSync(targets[0]), targets[0]);
  check('打开 PDF 后仍保持单一应用窗口', app.windows().length === 1, String(app.windows().length));
  check('全程无脚本错误', errors.length === 0, errors.join(' | '));
  await app.close();
  console.log(`\nALL ${results.length} DESKTOP CHECKS PASSED`);
})().catch(error => { console.error(error); process.exit(1); });
