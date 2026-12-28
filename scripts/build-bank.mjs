import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

/*
 * 《一个星期速刷江理高数》原创变式题库 · 2026 考情版
 * 依据：老师划定的第二至第六章重点 + 新核验的高数（一）9A、15A/B 卷。
 * 新卷趋向：8选择+8填空+9综合；重计算、重积分、常规中值定理证明。
 * 训练题均为重新命制或同模板变式，不是原卷或押题卷。
 * 每天每题的 hint 只给知识点与思路/公式方向，不在练习时直接显示最终答案。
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
    day: 3, title: '中值定理与导数应用', kicker: '让导数符号替你说话', glyph: '↗', tone: 'green',
    intro: '洛必达、单调极值、渐近线都要熟练；罗尔定理证明已经常规化，记住辅助函数的构造。',
    points: ['极值与拐点', '斜渐近线与水平渐近线', '单调区间与极值', '罗尔定理与辅助函数']
  },
  {
    day: 4, title: '不定积分', kicker: '凑、换、分部', glyph: '∫', tone: 'purple',
    intro: '每天每题都有提示，卡住时只点思路与公式。先辨认结构，再决定凑微分、换元还是分部。',
    points: ['原函数与导数互逆', '第一类换元凑微分', '分部积分', '第二类换元与有理式']
  },
  {
    day: 5, title: '定积分与反常积分', kicker: '算得稳，还要判断得的准', glyph: '∫', tone: 'red',
    intro: '对称性、周期性与区间变换是加速器；换元、分部、变限与反常积分要全面过关。',
    points: ['对称区间与周期性质', '变限积分求导', '定积分换元与分部', '反常积分敛散与计算']
  },
  {
    day: 6, title: '定积分的几何应用', kicker: '把积分变成图形', glyph: 'A', tone: 'teal',
    intro: '面积、体积、弧长是老师逐项点名的必练模块。先画图定上下限，再选公式。',
    points: ['直角坐标与极坐标面积', '绕坐标轴旋转的体积', '直角坐标与参数弧长', '极坐标弧长']
  },
  {
    day: 7, title: '综合实战', kicker: '按新卷的三大题连起来', glyph: '7', tone: 'gold',
    intro: '按预测的三大部分混合训练：分段可导、渐近线、反常积分、变限极限、对数求导、积分与中值证明。',
    points: ['分段可导与渐近线', '反常积分与变限极限', '对数求导与分部积分', '中值定理证明']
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
  essay('d3q10', '罗尔定理与辅助函数', 3, 12,
    String.raw`设函数 $f(x)$ 在 $[0,1]$ 上连续，在 $(0,1)$ 内可导，且 $f(0)=f(1)=0$。证明：至少存在一点 $\xi\in(0,1)$，使
$$f'(\xi)+3f(\xi)=0.$$`, null,
    hint(String.raw`把结论改写成 $e^{3\xi}\bigl[f'(\xi)+3f(\xi)\bigr]=0$，逆用乘积的求导法则构造辅助函数，再用罗尔定理。`, String.raw`$g(x)=e^{3x}f(x)$，$(e^{3x}f(x))'=e^{3x}\bigl[f'(x)+3f(x)\bigr]$`)),

  // ───────────────────────── DAY 4 · 不定积分 ─────────────────────────
  choices('d4q1', '换元积分公式', 1, 2,
    String.raw`若 $\displaystyle\int f(x)\,dx=F(x)+C$，则 $\displaystyle\int f(2x+1)\,dx=$（　）。`,
    [String.raw`$2F(2x+1)+C$`, String.raw`$\dfrac12F(2x+1)+C$`, String.raw`$F(2x+1)+C$`, String.raw`$\dfrac12F\left(\dfrac{x-1}{2}\right)+C$`], 1,
    hint(String.raw`把内层 $2x+1$ 看成整体 $u$，微分关系会带来一个常数因子，别漏掉。`, String.raw`$\displaystyle\int f(ax+b)\,dx=\frac1aF(ax+b)+C\quad(a\ne0)$`)),
  choices('d4q2', '根式换元', 2, 2,
    String.raw`$\displaystyle\int\frac{\cos\sqrt{x}}{\sqrt{x}}\,dx=$（　）。`,
    [String.raw`$2\sin\sqrt{x}+C$`, String.raw`$\sin\sqrt{x}+C$`, String.raw`$2\cos\sqrt{x}+C$`, String.raw`$\dfrac12\sin\sqrt{x}+C$`], 0,
    hint(String.raw`出现根号又有 $1/\sqrt{x}$，优先令 $t=\sqrt{x}$ 凑微分；求完可用求导检验。`, String.raw`$t=\sqrt{x}\Rightarrow dt=\dfrac{dx}{2\sqrt{x}}$，$\displaystyle\int\cos t\,dt=\sin t+C$`)),
  choices('d4q3', '原函数与导数', 1, 2,
    String.raw`设 $\displaystyle\int f(x)\,dx=x^2\sin x+C$，则 $f(x)=$（　）。`,
    [String.raw`$2x\sin x+x^2\cos x$`, String.raw`$2x\cos x-x^2\sin x$`, String.raw`$x^2\sin x$`, String.raw`$2x\sin x-x^2\cos x$`], 0,
    hint(String.raw`不定积分与求导互逆：把右侧的原函数求导，就得到被积函数 $f(x)$；用乘法法则。`, String.raw`$(uv)'=u'v+uv'$，$(\sin x)'=\cos x$`)),
  fills('d4q4', '积分关系求函数值', 2, 3,
    String.raw`设 $\displaystyle\int x f(x)\,dx=x^2\sin x+C$，则 $f\!\left(\dfrac{\pi}{2}\right)=$____。`,
    ['2'], hint(String.raw`把积分方程两边同时对 $x$ 求导，左边会留下 $x f(x)$，再代入指定值。`, String.raw`$\dfrac{d}{dx}\displaystyle\int xf(x)\,dx=xf(x)$`)),
  fills('d4q5', '由原函数求增量', 1, 3,
    String.raw`已知 $F(x)$ 是 $f(x)$ 的一个原函数，且 $F(x)=\ln(1+x^2)+C$。若 $F(0)=1$，则 $F(1)=$____。`,
    ['1+ln2', 'ln2+1', '1+ln(2)', '1+ln2'], hint(String.raw`原函数任意常数由 $F(0)=1$ 确定，再代 $x=1$；注意 $\ln1=0$、$\ln2$ 保留。`, String.raw`$F(x)=G(x)+C$，先用 $F(0)=1$ 求 $C$，再算 $F(1)$`)),
  fills('d4q6', '由积分求真数值', 2, 3,
    String.raw`设 $\displaystyle\int f(x)\,dx=F(x)+C$，其中 $F(x)=\dfrac{2x}{1+x^2}$，则 $f(2)=$____。`,
    ['-6/25', '-0.24'], hint(String.raw`已知的是原函数 $F$，所以 $f(x)=F'(x)$；对分式求导后用商的求导法则，再代 $x=2$。`, String.raw`$\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$`)),
  calc('d4q7', '三角积分的拆项', 2, 6,
    String.raw`求不定积分：$\displaystyle\int \sin^4x\cos^3x\,dx$。`, null,
    hint(String.raw`余弦是奇次幂：留下一个 $\cos x$ 凑 $d(\sin x)$，其余 $\cos^2x$ 全部换成 $1-\sin^2x$。`, String.raw`$\cos^2x=1-\sin^2x$，$\cos x\,dx=d(\sin x)$`)),
  calc('d4q8', '分部积分法', 2, 6,
    String.raw`求不定积分：$\displaystyle\int x\ln x\,dx\quad(x>0)$。`, null,
    hint(String.raw`被积函数是“对数 × 幂函数”：取 $u=\ln x$，把 $x\,dx$ 凑进微分，用分部积分。`, String.raw`$dv=x\,dx\Rightarrow v=\dfrac{x^2}{2}$，$\displaystyle\int u\,dv=uv-\int v\,du$`)),
  calc('d4q9', '配方与反正切', 2, 6,
    String.raw`求不定积分：$\displaystyle\int\frac{1}{x^2+4x+5}\,dx$。`, null,
    hint(String.raw`分母不能直接因式分解，先配方成“平方加正的常数”，再套反正切积分公式。`, String.raw`$x^2+4x+5=(x+2)^2+1$，$\displaystyle\int\frac{du}{u^2+1}=\arctan u+C$`)),
  essay('d4q10', '根式代换与有理式积分', 3, 12,
    String.raw`求不定积分：$\displaystyle\int\frac{\sqrt{x}}{1+\sqrt{x}}\,dx$。`, null,
    hint(String.raw`令 $t=\sqrt{x}$ 消掉根号，得到关于 $t$ 的有理式；分子与分母同次，先做多项式除法（拆成整式加真分式）。`, String.raw`$x=t^2,\ dx=2t\,dt$，$\dfrac{t^2}{1+t}=t-1+\dfrac1{1+t}$`)),

  // ───────────────────────── DAY 5 · 定积分与应用 ─────────────────────────
  choices('d5q1', '定积分的周期性质', 2, 2,
    String.raw`设 $f(x)$ 连续且以 $T$ 为周期，则下列定积分的值必定与实数 $a$ 无关的是（　）。`,
    [String.raw`$\displaystyle\int_0^a f(x)\,dx$`, String.raw`$\displaystyle\int_a^{a+T} f(x)\,dx$`, String.raw`$\displaystyle\int_a^{2a} f(x)\,dx$`, String.raw`$\displaystyle\int_a^{a^2} f(x)\,dx$`], 1,
    hint(String.raw`周期连续函数在一个完整周期上的积分与起点无关；把区间平移回 $[0,T]$ 用周期换元理解。`, String.raw`$\displaystyle\int_a^{a+T}f(x)\,dx=\int_0^Tf(x)\,dx$；$\displaystyle\int_k^{k+T}f(x)\,dx$ 恒定`)),
  choices('d5q2', '反常积分的敛散性', 2, 2,
    String.raw`下列反常积分中收敛的是（　）。`,
    [String.raw`$\displaystyle\int_1^{+\infty}\frac{dx}{x}$`, String.raw`$\displaystyle\int_1^{+\infty}\frac{dx}{\sqrt{x}}$`, String.raw`$\displaystyle\int_1^{+\infty}\frac{dx}{x^{3/2}}$`, String.raw`$\displaystyle\int_0^1\frac{dx}{x}$`], 2,
    hint(String.raw`无穷区间上的 $p$ 积分：$\int_1^{+\infty}x^{-p}dx$ 在 $p>1$ 时收敛；有限端点的瑕积分则看幂次是否小于 $1$。`, String.raw`$\displaystyle\int_1^{+\infty}\frac{dx}{x^p}$：$p>1$ 收敛，$p\le1$ 发散`)),
  choices('d5q3', '变限积分求导', 2, 2,
    String.raw`设 $F(x)=\displaystyle\int_x^{x^2}e^t\,dt$，则 $F'(x)=$（　）。`,
    [String.raw`$2xe^{x^2}-e^x$`, String.raw`$e^{x^2}-e^x$`, String.raw`$2xe^{x^2}+e^x$`, String.raw`$e^{2x}-e^x$`], 0,
    hint(String.raw`上下限都是 $x$ 的函数：代入上限乘上限导数，减去代入下限乘下限导数；被积函数只是 $e^t$。`, String.raw`$\dfrac{d}{dx}\displaystyle\int_{\alpha(x)}^{\beta(x)}g(t)\,dt=g(\beta(x))\beta'(x)-g(\alpha(x))\alpha'(x)$`)),
  fills('d5q4', '对称区间与几何面积', 3, 3,
    String.raw`$\displaystyle\int_{-2}^{2}\left(\frac{x^3\cos x}{4+x^2}+3\sqrt{4-x^2}\right)dx=$____。`,
    ['6pi', '6π', '6*pi', '6*π'], hint(String.raw`先分两项看奇偶性：前一项是奇函数在对称区间上的积分；后一项是半径为 $2$ 的上半圆面积的三倍。`, String.raw`$\displaystyle\int_{-a}^a\sqrt{a^2-x^2}\,dx=\frac{\pi a^2}{2}$`)),
  fills('d5q5', '积分方程', 3, 3,
    String.raw`设 $f(x)=2x+\dfrac{x^2}{3}\displaystyle\int_0^1f(t)\,dt$，则 $\displaystyle\int_0^1f(x)\,dx=$____。`,
    ['9/8', '1.125'], hint(String.raw`定积分是一个常数。设 $I=\int_0^1f(t)dt$，把等式两边从 $0$ 到 $1$ 积分，建立关于 $I$ 的一次方程。`, String.raw`$I=\displaystyle\int_0^1(2x+\frac{x^2}{3}I)\,dx$，$\int_0^1x^2dx=\dfrac13$`)),
  fills('d5q6', '定积分的换元', 2, 3,
    String.raw`$\displaystyle\int_0^{\pi/2}\sin^3x\,dx=$____。`,
    ['2/3'], hint(String.raw`把 $\sin^3x$ 拆成 $\sin x(1-\cos^2x)$，或凑微分令 $u=\cos x$；注意换元时上下限与负号的对应。`, String.raw`$\sin^3x=\sin x(1-\cos^2x)$，$\sin x\,dx=-d(\cos x)$`)),
  calc('d5q7', '含绝对值的定积分', 3, 6,
    String.raw`求定积分：$\displaystyle\int_0^{\pi/2}\sqrt{1+\sin2x}\,dx$。`, null,
    hint(String.raw`用 $\sin2x=2\sin x\cos x$ 与 $\sin^2x+\cos^2x=1$ 把根号内配成完全平方；开方先写绝对值，再判断区间内符号。`, String.raw`$1+\sin2x=(\sin x+\cos x)^2$，$\sqrt{u^2}=|u|$`)),
  calc('d5q8', '根式代换求定积分', 3, 6,
    String.raw`求定积分：$\displaystyle\int_0^1x^3\sqrt{1-x^2}\,dx$。`, null,
    hint(String.raw`拆出 $x^2\cdot x\,dx$，令 $t=1-x^2$ 去根号；注意积分上下限也要跟着换。`, String.raw`$x^2=1-t$，$x\,dx=-\dfrac{dt}{2}$，可化为 $t^{1/2}$ 与 $t^{3/2}$ 的积分`)),
  calc('d5q9', '定积分分部积分', 2, 6,
    String.raw`求定积分：$\displaystyle\int_0^1xe^{2x}\,dx$。`, null,
    hint(String.raw`用分部积分：把 $e^{2x}dx$ 先凑成微分，多项式部分求导会降次；最后代入上下限作差。`, String.raw`$dv=e^{2x}dx\Rightarrow v=\dfrac12e^{2x}$，$\displaystyle\int u\,dv=uv-\int v\,du$`)),
  essay('d5q10', '两曲线围成图形的面积与旋转体', 2, 12,
    String.raw`设平面图形 $D$ 由曲线 $y=x^2$ 与直线 $y=2x$ 围成。
（1）求 $D$ 的面积；
（2）求 $D$ 绕 $x$ 轴旋转一周所得旋转体的体积。`, null,
    hint(String.raw`先联立求交点定积分区间，并判断哪条曲线在上方。绕 $x$ 轴用垫圈法：外半径是上方曲线，内半径是下方曲线。`, String.raw`$A=\displaystyle\int_a^b(\text{上}-\text{下})\,dx$，$V=\pi\displaystyle\int_a^b\left(R_{\rm 外}^2-r_{\rm 内}^2\right)dx$`)),

  // ───────────────────────── DAY 6 · 定积分的几何应用 ─────────────────────────
  choices('d6q1', '直角坐标面积的上下曲线', 1, 2,
    String.raw`由曲线 $y=x^2$ 与直线 $y=x$ 围成的平面图形的面积可表示为（　）。`,
    [String.raw`$\displaystyle\int_0^1(x-x^2)\,dx$`, String.raw`$\displaystyle\int_0^1(x^2-x)\,dx$`, String.raw`$\displaystyle\int_0^1(x-x^2)^2\,dx$`, String.raw`$\displaystyle\int_0^1(1-x^2)\,dx$`], 0,
    hint(String.raw`先联立求交点确定积分区间，再在区间内比较两条曲线的上下位置。面积元是“上曲线减下曲线”。`, String.raw`$A=\displaystyle\int_a^b\bigl(y_{\text{上}}-y_{\text{下}}\bigr)\,dx$`)),
  choices('d6q2', '极坐标曲线的面积', 1, 2,
    String.raw`曲线 $\rho=2a\cos\theta\ (a>0)$ 所围成的平面图形的面积为（　）。`,
    [String.raw`$\dfrac{\pi a^2}{2}$`, String.raw`$\pi a^2$`, String.raw`$2\pi a^2$`, String.raw`$4\pi a^2$`], 1,
    hint(String.raw`先淡画曲线：它是以 $(a,0)$ 为圆心、$a$ 为半径的圆，描出一圈对应 $\theta\in[-\pi/2,\pi/2]$；也可用极坐标面积公式直接积分。`, String.raw`$A=\dfrac12\displaystyle\int_{\alpha}^{\beta}\rho^2\,d\theta$，$2a\cos\theta$ 的极坐标图形为圆`)),
  choices('d6q3', '参数方程的弧长公式', 1, 2,
    String.raw`设曲线由参数方程 $x=x(t),\ y=y(t)\ (\alpha\le t\le\beta)$ 给出，$x'(t),y'(t)$ 连续，则其弧长公式为（　）。`,
    [String.raw`$\displaystyle\int_\alpha^\beta\sqrt{x'(t)^2+y'(t)^2}\,dt$`, String.raw`$\displaystyle\int_\alpha^\beta\sqrt{x(t)^2+y(t)^2}\,dt$`, String.raw`$\displaystyle\int_\alpha^\beta(x'(t)+y'(t))\,dt$`, String.raw`$\sqrt{x'(\beta)^2+y'(\beta)^2}-\sqrt{x'(\alpha)^2+y'(\alpha)^2}$`], 0,
    hint(String.raw`弧长是“沿曲线把微小线段长度加起来”。微小弧长由 $dx^2+dy^2$ 开方得到，再用参数把 $dx,dy$ 写成 $x'(t)dt,y'(t)dt$。`, String.raw`$ds=\sqrt{(dx)^2+(dy)^2}=\sqrt{x'(t)^2+y'(t)^2}\,dt$`)),
  fills('d6q4', '两曲线围成的面积', 1, 3,
    String.raw`由曲线 $y=\sqrt{x}$ 与直线 $y=x$ 围成的平面图形的面积为____。`,
    ['1/6'], hint(String.raw`联立交点 $x=0,1$；在 $(0,1)$ 内比较 $\sqrt{x}$ 与 $x$ 的大小，再用面积公式。`, String.raw`$A=\displaystyle\int_0^1\bigl(\sqrt{x}-x\bigr)\,dx$，$\sqrt{x}=x^{1/2}$`)),
  fills('d6q5', '绕 y 轴的旋转体体积', 2, 3,
    String.raw`由曲线 $y=x^2$ 与直线 $y=4$ 围成的平面图形绕 $y$ 轴旋转一周，所得旋转体的体积为____。`,
    ['8pi', '8π', '8*pi', '8*π'], hint(String.raw`绕 $y$ 轴且图形关于 $y$ 轴对称，用圆盘法：把 $x$ 表示成 $y$ 的函数，截面圆半径为 $x(y)$，再对 $y$ 积分。`, String.raw`$x^2=y$，$V=\pi\displaystyle\int_0^4[x(y)]^2\,dy$`)),
  fills('d6q6', '直角坐标曲线的弧长', 2, 3,
    String.raw`曲线 $y=\dfrac23x^{3/2}$ 在 $0\le x\le3$ 上的弧长为____。`,
    ['14/3'], hint(String.raw`先求 $y'$，代入直角坐标弧长公式；根号内会化成一次式，再换元积分。`, String.raw`$s=\displaystyle\int_a^b\sqrt{1+y'^2}\,dx$，$y'=x^{1/2}$`)),
  calc('d6q7', '对 y 积分求面积', 2, 6,
    String.raw`求由曲线 $y^2=2x$ 与直线 $y=x$ 所围成的平面图形的面积。`, null,
    hint(String.raw`联立求交点，画图判断封闭区域；把边界改写为 $x=y^2/2$ 与 $x=y$，对 $y$ 积分可避免上下两支开方。先确定 $y$ 的范围与左右边界。`, String.raw`$A=\displaystyle\int_c^d\bigl(x_{\text{右}}-x_{\text{左}}\bigr)\,dy$`)),
  calc('d6q8', '绕 x 轴的旋转体体积', 3, 6,
    String.raw`设平面图形 $D$ 由曲线 $y=\sqrt{x}$ 与直线 $y=x$ 围成。求 $D$ 绕 $x$ 轴旋转一周所得旋转体的体积。`, null,
    hint(String.raw`联立得交点 $(0,0),(1,1)$；在区间内 $\sqrt{x}$ 在上方。绕 $x$ 轴旋转横截面是垫圈，外半径是上方曲线的纵坐标，内半径是下方曲线的纵坐标。`, String.raw`$V=\pi\displaystyle\int_a^b\left(y_{\text{上}}^2-y_{\text{下}}^2\right)dx$`)),
  calc('d6q9', '参数方程曲线的弧长', 3, 6,
    String.raw`求曲线 $\begin{cases}x=e^t\cos t,\\ y=e^t\sin t\end{cases}$ 在 $0\le t\le\ln2$ 上的一段弧长。`, null,
    hint(String.raw`分别对 $t$ 求一阶导数，代入参数方程弧长公式。平方相加时用 $\sin^2t+\cos^2t=1$ 化简，注意被开方式是完全平方且 $e^t>0$。`, String.raw`$x'=e^t(\cos t-\sin t)$，$y'=e^t(\sin t+\cos t)$，$s=\displaystyle\int_\alpha^\beta\sqrt{x'^2+y'^2}\,dt$`)),
  essay('d6q10', '极坐标曲线的面积与全弧长', 3, 12,
    String.raw`设心形线 $\rho=a(1+\cos\theta)\ (a>0)$。
（1）求它围成的整个平面图形的面积；
（2）求这条曲线的全弧长（$\theta$ 从 $-\pi$ 到 $\pi$）。`, null,
    hint(String.raw`面积用极坐标面积公式。弧长用极坐标弧长微元 $\sqrt{\rho^2+\rho'^2}\,d\theta$；先用半角公式化简根号，弧长公式前注意确认开方后的符号。`, String.raw`$A=\dfrac12\displaystyle\int_{-\pi}^{\pi}\rho^2d\theta$，$s=\displaystyle\int_{-\pi}^{\pi}\sqrt{\rho^2+\rho'^2}\,d\theta$，$\rho^2+\rho'^2=4a^2\cos^2\dfrac{\theta}{2}$`)),

  // ───────────────────────── DAY 7 · 综合实战 · 新卷题型版 ─────────────────────────
  choices('d7q1', '分段函数的可导条件', 2, 2,
    String.raw`设函数
$f(x)=\begin{cases}x^2+1,&x\le1,\\ ax+b,&x>1\end{cases}$
在 $x=1$ 处可导，则常数对 $(a,b)$ 为（　）。`,
    [String.raw`$(2,0)$`, String.raw`$(2,-1)$`, String.raw`$(1,0)$`, String.raw`$(0,1)$`], 0,
    hint(String.raw`可导必先连续：左极限等于右极限且等于函数值，得一个方程；再用左右导数存在且相等得第二个方程。分段点不能直接套用两边表达式的导函数了事，要分别看左右。`, String.raw`$f(1^-)=f(1)=f(1^+)$，$f'_-(1)=f'_+(1)$`)),
  choices('d7q2', '曲线的渐近线条数', 2, 2,
    String.raw`曲线 $y=\dfrac{2x^2+x-1}{x-1}$ 的渐近线条数为（　）。`,
    ['1', '2', '3', '4'], 1,
    hint(String.raw`先看分母为零处是否产生铅直渐近线，再看分子次数与分母次数的差：高一次时做多项式除法找斜渐近线，同次或低次才可能有水平渐近线。`, String.raw`若 $\dfrac{P(x)}{Q(x)}=kx+b+\dfrac{R(x)}{Q(x)}$ 且 $\dfrac{R(x)}{Q(x)}\to0$，则 $y=kx+b$ 是斜渐近线`)),
  choices('d7q3', '无穷区间与瑕积分的敛散', 2, 2,
    String.raw`下列反常积分中收敛的是（　）。`,
    [String.raw`$\displaystyle\int_1^{+\infty}\frac{dx}{x^2}$`, String.raw`$\displaystyle\int_1^{+\infty}\frac{dx}{\sqrt{x}}$`, String.raw`$\displaystyle\int_0^1\frac{dx}{x}$`, String.raw`$\displaystyle\int_0^1\frac{dx}{x^2}$`], 0,
    hint(String.raw`逐项对照 $p$ 积分判别：无穷区间上看分母的 $p$ 是否大于 $1$；瑕点在 $0$ 时，被积函数形如 $1/x^p$，要看 $p$ 是否小于 $1$。`, String.raw`$\displaystyle\int_1^{+\infty}\frac{dx}{x^p}$：$p>1$ 收敛；$\displaystyle\int_0^1\frac{dx}{x^p}$：$p<1$ 收敛`)),
  fills('d7q4', '对数型显函数的高阶导数值', 2, 3,
    String.raw`设 $y=\ln(1+e^{2x})$，则 $y''(0)=$____。`,
    ['1'], hint(String.raw`先求一阶导，结果正好是 $e^{2x}/(1+e^{2x})$ 的两倍；再用商的求导法则或把它看成复合函数求二阶导，最后代 $x=0$。`, String.raw`$(\ln u)'=\dfrac{u'}u$，$\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$`)),
  fills('d7q5', '有理函数的反常积分', 2, 3,
    String.raw`反常积分 $\displaystyle\int_1^{+\infty}\frac{dx}{x(x+1)}=$____。`,
    ['ln2', 'ln(2)', 'ln 2'], hint(String.raw`被积函数拆分部分分式，分别积分；上限取 $b\to+\infty$ 求极限，两个对数项合成一个分式后再求出最后值。`, String.raw`$\dfrac1{x(x+1)}=\dfrac1x-\dfrac1{x+1}$，$\displaystyle\int\frac{dx}{x}=\ln x+C$`)),
  fills('d7q6', '利用导数求极小值', 2, 3,
    String.raw`函数 $f(x)=x^3-3x^2+1$ 的极小值为____。`,
    ['-3'], hint(String.raw`求导并因式分解找驻点，判断哪个驻点两侧导数由负变正；再把极小值点的横坐标代回原函数，不要只填横坐标。`, String.raw`$f'(x)=3x^2-6x$，极小值点满足导数由负变正`)),
  calc('d7q7', '变上限积分与洛必达法则', 3, 6,
    String.raw`求极限：$\displaystyle\lim_{x\to0}\frac{\displaystyle\int_0^x e^{t^2}\,dt-x}{x^3}$。`, null,
    hint(String.raw`商是 $0/0$ 型，分子分母都可导。对变上限积分用微积分基本定理求导，第一次洛必达后把 $e^{x^2}-1$ 用等价无穷小或再洛必达一次。`, String.raw`$\dfrac{d}{dx}\displaystyle\int_0^x e^{t^2}dt=e^{x^2}$；$e^u-1\sim u\ (u\to0)$`)),
  calc('d7q8', '多因子幂式的对数求导', 3, 6,
    String.raw`设 $y=(x+1)^2\sqrt{\dfrac{x-1}{x+1}}\ (x>1)$。用对数求导法求 $y'$。`, null,
    hint(String.raw`两边取自然对数，用对数法则拆成若干 $\ln$ 之和再求导；最后把原函数乘回去并化简。根号是 $1/2$ 次幂，分式取对数后变减号。`, String.raw`$\ln y=2\ln(x+1)+\dfrac12\ln(x-1)-\dfrac12\ln(x+1)$，$y'=y\cdot(\ln y)'$`)),
  calc('d7q9', '反三角函数的分部积分', 3, 6,
    String.raw`求不定积分：$\displaystyle\int x\arctan x\,dx$。`, null,
    hint(String.raw`取 $u=\arctan x$，把 $x\,dx$ 凑成 $dv$，分部后会出现 $\dfrac{x^2}{1+x^2}$；把它写成 $1-\dfrac1{1+x^2}$ 再积分。`, String.raw`$\displaystyle\int u\,dv=uv-\int v\,du$，$(\arctan x)'=\dfrac1{1+x^2}$`)),
  essay('d7q10', '带参数的中值定理证明', 3, 12,
    String.raw`设函数 $f(x)$ 在 $[0,1]$ 上连续，在 $(0,1)$ 内可导，且 $f(0)=f(1)=0$。证明：对任意实数 $\lambda$，都存在 $\xi\in(0,1)$，使
$$f'(\xi)=\lambda f(\xi).$$`, null,
    hint(String.raw`把结论移项成 $f'(\xi)-\lambda f(\xi)=0$，联想乘积或商的求导法则中“导数减系数乘原函数”的结构。乘一个非零的指数因子构造辅助函数，使它在两个端点的值相等，再用罗尔定理。`, String.raw`取 $g(x)=e^{-\lambda x}f(x)$，则 $g'(\xi)=e^{-\lambda \xi}[f'(\xi)-\lambda f(\xi)]$`))
];

// 一个轻量但严格的题库自检：保证每天都是 3+3+3+1，且每一题都有完整的提示。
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
    if (!q.hint || typeof q.hint.knowledge !== 'string' || !q.hint.knowledge.trim() || typeof q.hint.formula !== 'string' || !q.hint.formula.trim()) throw new Error(`Missing hint: ${q.id}`);
    if (((q.hint.knowledge.match(/\$/g) || []).length) % 2 || ((q.hint.formula.match(/\$/g) || []).length) % 2) throw new Error(`Unbalanced math delimiter in hint: ${q.id}`);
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
    version: '1.2.0',
    sourceNote: '2026 考情版：依据老师划定的第二至第六章重点、新核验的高数（一）9A 与 15A/B 卷优化；训练题为原创变式，前三天微积分基础与后四天重点强化均为每天每题可点提示。'
  },
  days: DAYS,
  questions: QUESTIONS
};

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'data');
writeFileSync(join(out, 'questions.json'), JSON.stringify(DATASET, null, 2), 'utf8');
writeFileSync(join(out, 'questions.js'), 'window.QUIZ_DATA = ' + JSON.stringify(DATASET) + ';\n', 'utf8');
console.log(`Built ${QUESTIONS.length} questions across ${DAYS.length} days.`);
