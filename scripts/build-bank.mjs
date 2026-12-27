import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

/*
 * 《一个星期速刷江理高数》原创变式题库
 * 规律参考：江西理工大学公开的高等数学（一）第一学期期终 A/B 卷。
 * 训练题均为重新命制或同模板变式，不是原卷；原始 A/B 卷另放在“原卷体验”。
 * 答案只用于前端判分或自评，不在练习界面展示。
 */

const choices = (id, topic, difficulty, minutes, stem, options, answer, hint) => ({
  id, day: Number(id[1]), type: 'choice', topic, difficulty, minutes, stem, options, answer, hint
});
const fills = (id, topic, difficulty, minutes, stem, accept, hint) => ({
  id, day: Number(id[1]), type: 'fill', topic, difficulty, minutes, stem, accept, hint
});
const calc = (id, topic, difficulty, minutes, stem, _reserved, hint) => ({
  id, day: Number(id[1]), type: 'calc', topic, difficulty, minutes, stem, hint
});
const essay = (id, topic, difficulty, minutes, stem, _reserved, hint) => ({
  id, day: Number(id[1]), type: 'solution', topic, difficulty, minutes, stem, hint
});
const hint = (knowledge, formula) => ({ knowledge, formula });

export const DAYS = [
  {
    day: 1, title: '极限与连续', kicker: '先站稳，再起跑', glyph: '∞', tone: 'blue',
    intro: '无穷小、间断点与两类重要极限，是后面所有计算的入口。',
    points: ['无穷小的阶', '间断点分类', '有理化与等价无穷小', '分段函数连续性']
  },
  {
    day: 2, title: '导数与微分', kicker: '把定义用顺手', glyph: 'd/dx', tone: 'orange',
    intro: '从定义、隐函数到高阶导数，练的是“先看结构，再动笔”。',
    points: ['导数定义', '复合与隐函数求导', '参数方程二阶导', '高阶导数与微分']
  },
  {
    day: 3, title: '导数的应用', kicker: '让单调性替你说话', glyph: '↗', tone: 'green',
    intro: '极值、拐点、渐近线和最优化，最后都落在导数的符号上。',
    points: ['二阶导数判别', '极值与拐点', '斜渐近线', '最优化应用题']
  },
  {
    day: 4, title: '不定积分', kicker: '凑、换、分部', glyph: '∫', tone: 'purple',
    intro: '从今天起收起提示。先辨认被积函数的结构，再决定换元还是分部。',
    points: ['原函数与导数互逆', '第一类换元', '分部积分', '有理式与根式']
  },
  {
    day: 5, title: '定积分与应用', kicker: '积出来的几何量', glyph: 'S', tone: 'red',
    intro: '对称性、周期性与区间变换是加速器；面积与旋转体是必拿的大题。',
    points: ['对称区间积分', '周期与变限积分', '反常积分', '面积与旋转体体积']
  },
  {
    day: 6, title: '微分方程与几何应用', kicker: '从变化率还原曲线', glyph: 'y′', tone: 'teal',
    intro: '分离变量、一阶线性、积分因子，再把几何条件翻译成初值。',
    points: ['阶与次数', '可分离变量方程', '一阶线性方程', '绕坐标轴旋转的体积']
  },
  {
    day: 7, title: '综合实战', kicker: '把七天的招式连起来', glyph: '7', tone: 'gold',
    intro: '最后一天不再分模块。三选三填三计算一大题，按考场节奏独立完成。',
    points: ['极限与连续', '导数与法线', '不定积分与分部', '一阶线性方程', '面积与旋转体']
  }
];

export const QUESTIONS = [
  // ───────────────────────── DAY 1 · 极限与连续 ─────────────────────────
  choices('d1q1', '无穷小的阶', 2, 2,
    String.raw`当 $x\to 0$ 时，$f(x)=e^{x^2}-1-x^2$ 是关于 $x$ 的（　）阶无穷小。`,
    [String.raw`$1$`, String.raw`$2$`, String.raw`$3$`, String.raw`$4$`], 3,
    hint(String.raw`泰勒展开到首个不抵消的非零项，阶数看最低次幂。`, String.raw`$e^u=1+u+\dfrac{u^2}{2}+o(u^2)$`)),
  choices('d1q2', '间断点的类型', 1, 2,
    String.raw`点 $x=1$ 是函数 $f(x)=\dfrac{x^2-1}{x^2-3x+2}$ 的（　）。`,
    ['连续点', '可去间断点', '跳跃间断点', '无穷间断点'], 1,
    hint(String.raw`先把分子、分母因式分解，再看约去零因子后的极限。`, String.raw`$x^2-1=(x-1)(x+1)$，$x^2-3x+2=(x-1)(x-2)$`)),
  choices('d1q3', '有界函数乘无穷小', 1, 2,
    String.raw`$\displaystyle\lim_{x\to0}x\sin\dfrac1x\cos\dfrac1x=$（　）。`,
    [String.raw`$0$`, String.raw`$\dfrac12$`, String.raw`$1$`, '不存在'], 0,
    hint(String.raw`先整理三角部分，判断它是否有界，再用“无穷小 × 有界量”。`, String.raw`$\left|\sin\dfrac1x\cos\dfrac1x\right|\le 1$`)),
  fills('d1q4', '无穷远处的极限', 2, 3,
    String.raw`$\displaystyle\lim_{x\to\infty}\frac{5x^2-1}{2x+3}\sin\frac4x=$____。`,
    ['10'], hint(String.raw`无穷远处用等价无穷小；分式部分抓最高次项。`, String.raw`$\sin\dfrac4x\sim\dfrac4x$，$\dfrac{5x^2-1}{2x+3}\sim\dfrac52x$`)),
  fills('d1q5', '等价无穷小', 2, 3,
    String.raw`$\displaystyle\lim_{x\to0}\frac{1-\cos4x}{x\sin x}=$____。`,
    ['8'], hint(String.raw`把分子、分母分别换成等价无穷小。`, String.raw`$1-\cos u\sim\dfrac{u^2}{2}$，$\sin x\sim x$`)),
  fills('d1q6', '重要极限', 1, 3,
    String.raw`$\displaystyle\lim_{x\to0}\frac{\ln(1+3x)}{\sin2x}=$____。`,
    ['3/2', '1.5'], hint(String.raw`对数与正弦各自等价替换，再约去 $x$。`, String.raw`$\ln(1+u)\sim u$，$\sin u\sim u\quad(u\to0)$`)),
  calc('d1q7', '幂指函数的极限', 2, 6,
    String.raw`求极限：$\displaystyle\lim_{x\to0}\left(1+\sin2x\right)^{\frac1x}$。`, null,
    hint(String.raw`这是 $1^\infty$ 型。先取对数，把指数上的 $1/x$ 放下来。`, String.raw`$\lim_{u\to0}\dfrac{\ln(1+u)}u=1$`)),
  calc('d1q8', '根式极限', 2, 6,
    String.raw`求极限：$\displaystyle\lim_{x\to+\infty}\left(\sqrt{x^2+3x}-x\right)$。`, null,
    hint(String.raw`出现“根号减一次式”，先有理化（分子有理化）。`, String.raw`$a-b=\dfrac{a^2-b^2}{a+b}$`)),
  calc('d1q9', '泰勒与等价无穷小', 3, 6,
    String.raw`求极限：$\displaystyle\lim_{x\to0}\frac{\tan x-\sin x}{x^3}$。`, null,
    hint(String.raw`提取 $\tan x$，把剩余部分化成熟知的等价无穷小。`, String.raw`$\tan x-\sin x=\tan x\,(1-\cos x)$`)),
  essay('d1q10', '分段函数连续性', 2, 12,
    String.raw`设函数
$f(x)=\begin{cases}
\dfrac{\sin2x}{x},&x<0,\\[4pt]
a,&x=0,\\[4pt]
\dfrac{\sqrt{x+16}-4}{bx},&x>0
\end{cases}$
在 $x=0$ 处连续，其中 $b\ne0$。求常数 $a,b$。`, null,
    hint(String.raw`连续的充要条件：左极限、右极限、函数值三者相等。`, String.raw`$\lim_{x\to0}\dfrac{\sin kx}{x}=k$；$\sqrt{x+16}-4=\dfrac{x}{\sqrt{x+16}+4}$`)),

  // ───────────────────────── DAY 2 · 导数与微分 ─────────────────────────
  choices('d2q1', '导数的定义', 2, 2,
    String.raw`设 $f(x)$ 在 $x=a$ 处可导，则 $\displaystyle\lim_{h\to0}\frac{f(a+2h)-f(a-h)}h=$（　）。`,
    [String.raw`$f'(a)$`, String.raw`$2f'(a)$`, String.raw`$3f'(a)$`, String.raw`$4f'(a)$`], 2,
    hint(String.raw`把分子拆成两个增量，配成导数的定义式；两项的增量之和为 $3h$。`, String.raw`$f'(a)=\lim_{\Delta x\to0}\dfrac{f(a+\Delta x)-f(a)}{\Delta x}$`)),
  choices('d2q2', '导数与奇偶性', 2, 2,
    String.raw`设 $f(x)$ 是定义在 $\mathbb R$ 上的可导奇函数，则 $f'(x)$ 是（　）。`,
    ['奇函数', '偶函数', '周期函数', '既非奇函数也非偶函数'], 1,
    hint(String.raw`对恒等式 $f(-x)=-f(x)$ 两边同时求导，注意左边是复合函数。`, String.raw`$\bigl(f(-x)\bigr)'=-f'(-x)$`)),
  choices('d2q3', '切线的斜率', 1, 2,
    String.raw`曲线 $y=x^2e^x$ 在点 $(1,e)$ 处的切线斜率为（　）。`,
    [String.raw`$e$`, String.raw`$2e$`, String.raw`$3e$`, String.raw`$4e$`], 2,
    hint(String.raw`切线的斜率就是该点导数；用乘法法则。`, String.raw`$(uv)'=u'v+uv'$`)),
  fills('d2q4', '函数的微分', 2, 3,
    String.raw`设 $y=\ln(1+e^{2x})$，则 $\left.dy\right|_{x=0}=$____（填写含 $dx$ 的结果）。`,
    ['dx'], hint(String.raw`先求 $y'(x)$，再代入 $dy=y'(x)\,dx$。`, String.raw`$(\ln u)'=\dfrac{u'}{u}$，$(e^{2x})'=2e^{2x}$`)),
  fills('d2q5', '有理函数的高阶导数', 3, 3,
    String.raw`设 $y=\dfrac{1}{x-2}$，则 $y^{(6)}(3)=$____。`,
    ['720'], hint(String.raw`把函数写成 $(x-2)^{-1}$，利用 $1/x$ 的 $n$ 阶导数公式再平移。`, String.raw`$\left(\dfrac1x\right)^{(n)}=\dfrac{(-1)^nn!}{x^{n+1}}$`)),
  fills('d2q6', '隐函数求导', 2, 3,
    String.raw`设 $y=y(x)$ 由方程 $x^2+xy+y^2=3$ 确定，则 $\left.y'\right|_{x=y=1}=$____。`,
    ['-1'], hint(String.raw`方程两边对 $x$ 求导，把 $y$ 看作 $x$ 的函数，最后代入 $x=y=1$。`, String.raw`$(xy)'=y+xy'$，$(y^2)'=2yy'$`)),
  calc('d2q7', '参数方程的二阶导数', 3, 6,
    String.raw`设 $\begin{cases}x=e^{2t},\\ y=te^{2t},\end{cases}$ 求 $\dfrac{d^2y}{dx^2}$。`, null,
    hint(String.raw`参数方程一阶导数是 $y'_t/x'_t$；二阶导要对 $t$ 求导后再除以 $x'_t$。`, String.raw`$\dfrac{dy}{dx}=\dfrac{y'_t}{x'_t}$，$\dfrac{d^2y}{dx^2}=\dfrac{(y'_x)'_t}{x'_t}$`)),
  calc('d2q8', '隐函数与切线', 2, 6,
    String.raw`已知曲线 $x^3+y^3=2xy$ 经过点 $(1,1)$，求该曲线在点 $(1,1)$ 处的切线方程。`, null,
    hint(String.raw`先隐式求导得到该点斜率，再用点斜式写切线。`, String.raw`$(x^3)'=3x^2$，$(y^3)'=3y^2y'$，$(2xy)'=2y+2xy'$`)),
  calc('d2q9', '对数求导法', 2, 6,
    String.raw`设 $y=x^x\ (x>0)$，求 $y'$。`, null,
    hint(String.raw`底数和指数都含 $x$：先取自然对数，再两边对 $x$ 求导。`, String.raw`$\ln y=x\ln x$，$(\ln y)'=\dfrac{y'}y$`)),
  essay('d2q10', '分段函数的可导性', 3, 12,
    String.raw`设
$f(x)=\begin{cases}
x^2\sin\dfrac1x,&x\ne0,\\[4pt]
0,&x=0.
\end{cases}$
（1）证明 $f(x)$ 在 $x=0$ 处可导，并求 $f'(0)$；
（2）讨论导函数 $f'(x)$ 在 $x=0$ 处是否连续。`, null,
    hint(String.raw`在分段点处判断可导，应回到导数定义；讨论导函数连续性时，要写出 $x\ne0$ 时的 $f'(x)$ 再取极限。`, String.raw`$f'(0)=\lim_{h\to0}\dfrac{f(h)-f(0)}{h}$`)),

  // ───────────────────────── DAY 3 · 导数的应用 ─────────────────────────
  choices('d3q1', '二阶导数判别法', 2, 2,
    String.raw`设 $f(x)$ 在 $x=0$ 附近二阶可导，且 $\displaystyle\lim_{x\to0}\frac{f'(x)}x=2$，则 $x=0$（　）。`,
    ['一定是极大值点', '一定是极小值点', '一定是拐点', '以上结论都不对'], 1,
    hint(String.raw`由极限先读出 $f'(0)$ 与 $f''(0)$ 的符号，再用二阶导数判别法。`, String.raw`$f''(0)>0\Rightarrow$ 曲线在该点附近开口向上`)),
  choices('d3q2', '曲线的拐点', 2, 2,
    String.raw`曲线 $y=xe^{-x}$ 的拐点是（　）。`,
    [String.raw`$(1,e^{-1})$`, String.raw`$(2,2e^{-2})$`, String.raw`$(0,0)$`, String.raw`$(2,-2e^{-2})$`], 1,
    hint(String.raw`拐点看二阶导数变号处；先求 $y''$，再把横坐标代回原函数求纵坐标。`, String.raw`$(e^{-x})'=-e^{-x}$，$(uv)'=u'v+uv'$`)),
  choices('d3q3', '斜渐近线', 2, 2,
    String.raw`曲线 $y=\dfrac{2x^2+1}{x-1}$ 的斜渐近线为（　）。`,
    [String.raw`$y=2x-2$`, String.raw`$y=2x$`, String.raw`$y=2x+2$`, String.raw`$y=2x+4$`], 2,
    hint(String.raw`分子次数比分母高一次：做多项式除法，商就是斜渐近线。`, String.raw`$\dfrac{2x^2+1}{x-1}=2x+2+\dfrac3{x-1}$`)),
  fills('d3q4', '导数符号与极值点', 2, 3,
    String.raw`设 $F(x)=\displaystyle\int_0^x(t+1)(t-3)e^{-t}\,dt$，则 $F(x)$ 的极大值点、极小值点依次为____。`,
    ['-1,3', '(-1,3)', 'x=-1,x=3'], hint(String.raw`先由变限积分求导得 $F'(x)$；指数因子恒正，只看二次因子的符号变化。`, String.raw`$F'(x)=(x+1)(x-3)e^{-x}$`)),
  fills('d3q5', '水平渐近线', 1, 3,
    String.raw`曲线 $f(x)=\dfrac{\sin3x}{x}$ 的水平渐近线为____。`,
    ['y=0', '0'], hint(String.raw`水平渐近线看 $x\to\pm\infty$ 时函数值的极限；有界量乘无穷小。`, String.raw`$\lim_{x\to\infty}\dfrac{\sin3x}{x}=0$`)),
  fills('d3q6', '拐点的横坐标', 2, 3,
    String.raw`曲线 $y=x^3-3x^2+1$ 的拐点横坐标为 $x=$____。`,
    ['1'], hint(String.raw`二阶导数为零或不存在，并且左右两侧二阶导数变号，才对应拐点。`, String.raw`$y''=6x-6$`)),
  calc('d3q7', '三次函数的单调性与极值', 2, 6,
    String.raw`求函数 $f(x)=x^3-3x^2-9x+5$ 的单调区间与极值。`, null, hint(String.raw`先求导并因式分解，列表判断导数在各个区间的符号。`, String.raw`$f'(x)=3x^2-6x-9=3(x+1)(x-3)$`)),
  calc('d3q8', '凹凸区间与拐点', 3, 6,
    String.raw`求曲线 $y=x^4-2x^3+1$ 的凹凸区间与拐点。`, null, hint(String.raw`凹凸性看 $y''$ 的符号；$y''$ 变号的零点才可能是拐点。`, String.raw`$y'=4x^3-6x^2$，$y''=12x^2-12x$`)),
  calc('d3q9', '全部渐近线', 3, 6,
    String.raw`求曲线 $y=\dfrac{x^3+1}{x^2-x}$ 的所有渐近线。`, null, hint(String.raw`分别检查：分母为零处的铅直渐近线，$x\to\infty$ 时的斜／水平渐近线。`, String.raw`$x^3+1=(x+1)(x^2-x+1)$；比较分子与分母的最高次数`)),
  essay('d3q10', '最优化应用题', 2, 12,
    String.raw`要制造一个容积为 $32\,\mathrm{m^3}$ 的无盖长方体箱子，底面为正方形。问底面边长与高各为多少时用料最省？并求最少用料面积。`, null, hint(String.raw`设底面边长为 $x$，用容积条件消去高，写出表面积目标函数及其定义域。`, String.raw`$S=x^2+4xh$，$x^2h=32$，$x>0$`)),

  // ───────────────────────── DAY 4 · 不定积分 ─────────────────────────
  choices('d4q1', '换元积分公式', 1, 2,
    String.raw`若 $\displaystyle\int f(x)\,dx=F(x)+C$，则 $\displaystyle\int f(2x+1)\,dx=$（　）。`,
    [String.raw`$2F(2x+1)+C$`, String.raw`$\dfrac12F(2x+1)+C$`, String.raw`$F(2x+1)+C$`, String.raw`$\dfrac12F\left(\dfrac{x-1}{2}\right)+C$`], 1, null),
  choices('d4q2', '根式换元', 2, 2,
    String.raw`$\displaystyle\int\frac{\cos\sqrt{x}}{\sqrt{x}}\,dx=$（　）。`,
    [String.raw`$2\sin\sqrt{x}+C$`, String.raw`$\sin\sqrt{x}+C$`, String.raw`$2\cos\sqrt{x}+C$`, String.raw`$\dfrac12\sin\sqrt{x}+C$`], 0, null),
  choices('d4q3', '原函数与导数', 1, 2,
    String.raw`设 $\displaystyle\int f(x)\,dx=x^2\sin x+C$，则 $f(x)=$（　）。`,
    [String.raw`$2x\sin x+x^2\cos x$`, String.raw`$2x\cos x-x^2\sin x$`, String.raw`$x^2\sin x$`, String.raw`$2x\sin x-x^2\cos x$`], 0, null),
  fills('d4q4', '积分关系求函数值', 2, 3,
    String.raw`设 $\displaystyle\int x f(x)\,dx=x^2\sin x+C$，则 $f\!\left(\dfrac{\pi}{2}\right)=$____。`,
    ['2'], null),
  fills('d4q5', '由原函数求增量', 1, 3,
    String.raw`已知 $F(x)$ 是 $f(x)$ 的一个原函数，且 $F(x)=\ln(1+x^2)+C$。若 $F(0)=1$，则 $F(1)=$____。`,
    ['1+ln2', 'ln2+1', '1+ln(2)', '1+ln2'], null),
  fills('d4q6', '由积分求真数值', 2, 3,
    String.raw`设 $\displaystyle\int f(x)\,dx=F(x)+C$，其中 $F(x)=\dfrac{2x}{1+x^2}$，则 $f(2)=$____。`,
    ['-6/25', '-0.24'], null),
  calc('d4q7', '三角积分的拆项', 2, 6,
    String.raw`求不定积分：$\displaystyle\int \sin^4x\cos^3x\,dx$。`, null, null),
  calc('d4q8', '分部积分法', 2, 6,
    String.raw`求不定积分：$\displaystyle\int x\ln x\,dx\quad(x>0)$。`, null, null),
  calc('d4q9', '配方与反正切', 2, 6,
    String.raw`求不定积分：$\displaystyle\int\frac{1}{x^2+4x+5}\,dx$。`, null, null),
  essay('d4q10', '根式代换与有理式积分', 3, 12,
    String.raw`求不定积分：$\displaystyle\int\frac{\sqrt{x}}{1+\sqrt{x}}\,dx$。`, null, null),

  // ───────────────────────── DAY 5 · 定积分与应用 ─────────────────────────
  choices('d5q1', '定积分的周期性质', 2, 2,
    String.raw`设 $f(x)$ 连续且以 $T$ 为周期，则下列定积分的值必定与实数 $a$ 无关的是（　）。`,
    [String.raw`$\displaystyle\int_0^a f(x)\,dx$`, String.raw`$\displaystyle\int_a^{a+T} f(x)\,dx$`, String.raw`$\displaystyle\int_a^{2a} f(x)\,dx$`, String.raw`$\displaystyle\int_a^{a^2} f(x)\,dx$`], 1, null),
  choices('d5q2', '反常积分的敛散性', 2, 2,
    String.raw`下列反常积分中收敛的是（　）。`,
    [String.raw`$\displaystyle\int_1^{+\infty}\frac{dx}{x}$`, String.raw`$\displaystyle\int_1^{+\infty}\frac{dx}{\sqrt{x}}$`, String.raw`$\displaystyle\int_1^{+\infty}\frac{dx}{x^{3/2}}$`, String.raw`$\displaystyle\int_0^1\frac{dx}{x}$`], 2, null),
  choices('d5q3', '变限积分求导', 2, 2,
    String.raw`设 $F(x)=\displaystyle\int_x^{x^2}e^t\,dt$，则 $F'(x)=$（　）。`,
    [String.raw`$2xe^{x^2}-e^x$`, String.raw`$e^{x^2}-e^x$`, String.raw`$2xe^{x^2}+e^x$`, String.raw`$e^{2x}-e^x$`], 0, null),
  fills('d5q4', '对称区间与几何面积', 3, 3,
    String.raw`$\displaystyle\int_{-2}^{2}\left(\frac{x^3\cos x}{4+x^2}+3\sqrt{4-x^2}\right)dx=$____。`,
    ['6pi', '6π', '6*pi', '6*π'], null),
  fills('d5q5', '积分方程', 3, 3,
    String.raw`设 $f(x)=2x+\dfrac{x^2}{3}\displaystyle\int_0^1f(t)\,dt$，则 $\displaystyle\int_0^1f(x)\,dx=$____。`,
    ['9/8', '1.125'], null),
  fills('d5q6', '定积分的换元', 2, 3,
    String.raw`$\displaystyle\int_0^{\pi/2}\sin^3x\,dx=$____。`,
    ['2/3'], null),
  calc('d5q7', '含绝对值的定积分', 3, 6,
    String.raw`求定积分：$\displaystyle\int_0^{\pi/2}\sqrt{1+\sin2x}\,dx$。`, null, null),
  calc('d5q8', '根式代换求定积分', 3, 6,
    String.raw`求定积分：$\displaystyle\int_0^1x^3\sqrt{1-x^2}\,dx$。`, null, null),
  calc('d5q9', '定积分分部积分', 2, 6,
    String.raw`求定积分：$\displaystyle\int_0^1xe^{2x}\,dx$。`, null, null),
  essay('d5q10', '两曲线围成图形的面积与旋转体', 2, 12,
    String.raw`设平面图形 $D$ 由曲线 $y=x^2$ 与直线 $y=2x$ 围成。
（1）求 $D$ 的面积；
（2）求 $D$ 绕 $x$ 轴旋转一周所得旋转体的体积。`, null, null),

  // ───────────────────────── DAY 6 · 微分方程与几何应用 ─────────────────────────
  choices('d6q1', '微分方程的阶与次数', 2, 2,
    String.raw`微分方程 $(y'')^3+x(y')^5+y=0$ 的阶数与次数分别为（　）。`,
    ['2阶3次', '2阶5次', '3阶2次', '5阶2次'], 0, null),
  choices('d6q2', '可分离变量方程', 1, 2,
    String.raw`微分方程 $y'+2xy=0$ 的通解为（　）。`,
    [String.raw`$y=Ce^{-x^2}$`, String.raw`$y=Ce^{x^2}$`, String.raw`$y=Ce^{-2x}$`, String.raw`$y=Ce^{2x}$`], 0, null),
  choices('d6q3', '一阶线性非齐次方程', 2, 2,
    String.raw`下列函数中，是方程 $y'+2xy=2x$ 的解的是（　）。`,
    [String.raw`$y=1$`, String.raw`$y=x$`, String.raw`$y=e^{-x^2}$`, String.raw`$y=1+x^2$`], 0, null),
  fills('d6q4', '一阶线性方程的初值', 3, 3,
    String.raw`微分方程 $y'+2xy=2x$ 满足 $y(0)=2$ 的解在 $x=1$ 处的值为____。`,
    ['1+e^-1', '1+e^(-1)', '1+1/e', '1+e^{-1}', '(e+1)/e', '1+e⁻¹'], null),
  fills('d6q5', '变量分离与初值', 2, 3,
    String.raw`微分方程 $\dfrac{dy}{dx}=\dfrac{2xy}{1+x^2}$ 满足 $y(0)=1$ 的特解在 $x=1$ 处的值为____。`,
    ['2'], null),
  fills('d6q6', '指数型可分离方程', 2, 3,
    String.raw`微分方程 $y'=e^{x-y}$ 满足 $y(0)=0$ 的特解为____。`,
    ['y=x', 'x'], null),
  calc('d6q7', '一阶线性非齐次方程', 2, 6,
    String.raw`求微分方程 $y'-\dfrac2x y=x^3\ (x>0)$ 的通解。`, null, null),
  calc('d6q8', '齐次方程初值问题', 3, 6,
    String.raw`求初值问题 $\begin{cases}y'=\dfrac{x+y}{x},\\ y(1)=2\end{cases}$ 的特解。`, null, null),
  calc('d6q9', '由切线斜率建立微分方程', 3, 6,
    String.raw`设曲线 $y=y(x)$ 过原点，且其上任一点 $(x,y)$ 处的切线斜率为 $x+y$。求该曲线的方程。`, null, null),
  essay('d6q10', '绕 $y$ 轴的旋转体体积', 3, 12,
    String.raw`设平面图形 $D$ 由曲线 $y=\sqrt{x}$、直线 $x=4$ 与 $x$ 轴围成。
（1）求 $D$ 的面积；
（2）求 $D$ 绕 $y$ 轴旋转一周所得旋转体的体积。`, null, null),

  // ───────────────────────── DAY 7 · 综合实战 ─────────────────────────
  choices('d7q1', '函数连续与参数', 1, 2,
    String.raw`设 $f(x)=\begin{cases}\dfrac{\ln(1+x)}x,&x\ne0,\\ a,&x=0,\end{cases}$ 在 $x=0$ 处连续，则 $a=$（　）。`,
    [String.raw`$0$`, String.raw`$1$`, String.raw`$e$`, '不存在'], 1, null),
  choices('d7q2', '定积分比较大小', 3, 2,
    String.raw`设 $I=\displaystyle\int_0^1e^{-x}\,dx$，$J=\displaystyle\int_0^1e^{-x^2}\,dx$，$K=\displaystyle\int_0^1e^{-x^3}\,dx$，则（　）。`,
    [String.raw`$I<J<K$`, String.raw`$I<K<J$`, String.raw`$J<I<K$`, String.raw`$K<J<I$`], 0, null),
  choices('d7q3', '法线方程', 2, 2,
    String.raw`曲线 $y=x^3-3x+1$ 在点 $(0,1)$ 处的法线方程为（　）。`,
    [String.raw`$y=3x+1$`, String.raw`$y=\dfrac13x+1$`, String.raw`$y=-\dfrac13x+1$`, String.raw`$y=-3x+1$`], 1, null),
  fills('d7q4', '泰勒公式求极限', 2, 3,
    String.raw`$\displaystyle\lim_{x\to0}\frac{e^x-1-x}{x^2}=$____。`,
    ['1/2', '0.5'], null),
  fills('d7q5', '变限积分求导', 2, 3,
    String.raw`设 $F(x)=\displaystyle\int_0^{x^2}\ln(1+t)\,dt$，则 $F'(1)=$____。`,
    ['2ln2', '2ln(2)', '2*ln2', 'ln4'], null),
  fills('d7q6', '一阶线性方程与初值', 3, 3,
    String.raw`设函数 $y=y(x)$ 满足 $y'+y=e^{-x}$，且 $y(0)=2$，则 $y(1)=$____。`,
    ['3/e', '3e^-1', '3e^(-1)', '3*e^-1', '3e^{-1}', '3e⁻¹'], null),
  calc('d7q7', '定积分分部积分', 2, 6,
    String.raw`求定积分：$\displaystyle\int_0^{\pi/2}x\sin x\,dx$。`, null, null),
  calc('d7q8', '根式换元求定积分', 3, 6,
    String.raw`求定积分：$\displaystyle\int_0^1e^{\sqrt{x}}\,dx$。`, null, null),
  calc('d7q9', '一阶线性方程的通解', 2, 6,
    String.raw`求微分方程 $y'-\dfrac1x y=x^2\ (x>0)$ 的通解。`, null, null),
  essay('d7q10', '围成图形的面积与绕轴体积', 3, 12,
    String.raw`设平面图形 $D$ 由曲线 $y=x^2$ 与 $y=\sqrt{x}$ 围成。
（1）求 $D$ 的面积；
（2）求 $D$ 绕 $x$ 轴旋转一周所得旋转体的体积。`, null, null)
];

// 一个轻量但严格的题库自检：保证每天都是 3+3+3+1，且提示开关符合约定。
const expected = ['choice', 'choice', 'choice', 'fill', 'fill', 'fill', 'calc', 'calc', 'calc', 'solution'];
if (QUESTIONS.length !== 70) throw new Error(`Expected 70 questions, got ${QUESTIONS.length}`);
const ids = new Set();
for (let d = 1; d <= 7; d++) {
  const list = QUESTIONS.filter(q => q.day === d);
  if (list.length !== 10) throw new Error(`Day ${d}: ${list.length} questions`);
  const types = list.map(q => q.type);
  if (types.join() !== expected.join()) throw new Error(`Day ${d}: bad order ${types}`);
  for (const q of list) {
    if (ids.has(q.id)) throw new Error(`Duplicate id ${q.id}`);
    ids.add(q.id);
    if ((d <= 3) !== Boolean(q.hint)) throw new Error(`Hint policy mismatch: ${q.id}`);
    if (q.type === 'choice' && (!Array.isArray(q.options) || q.options.length !== 4 || !(q.answer >= 0 && q.answer < 4))) throw new Error(`Bad choice ${q.id}`);
    if (q.type === 'fill' && (!Array.isArray(q.accept) || !q.accept.length)) throw new Error(`Bad fill ${q.id}`);
    const count = (q.stem.match(/\$/g) || []).length;
    if (count % 2) throw new Error(`Unbalanced math delimiter in ${q.id}`);
  }
}

export const DATASET = {
  meta: {
    title: '一个星期速刷江理高数',
    subtitle: '7天 · 70题 · 每天45–60分钟',
    version: '1.0.0',
    sourceNote: '题型规律参考江西理工大学公开的高等数学（一）第一学期期终 A/B 卷；训练题为原创变式，原卷仅作结课体验。'
  },
  days: DAYS,
  questions: QUESTIONS
};

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'data');
writeFileSync(join(out, 'questions.json'), JSON.stringify(DATASET, null, 2), 'utf8');
writeFileSync(join(out, 'questions.js'), 'window.QUIZ_DATA = ' + JSON.stringify(DATASET) + ';\n', 'utf8');
console.log(`Built ${QUESTIONS.length} questions across ${DAYS.length} days.`);
