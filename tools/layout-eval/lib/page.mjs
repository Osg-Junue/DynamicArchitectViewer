// The comparison as one web page: the totals, then each gallery picture that changed, A beside B, with
// what each judge found and why, and the counts. Written to <comparison>/page/ with its pictures, ready
// to be opened or published as it is (files.json lists the files).
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DEFECTS } from './compare.mjs';
import { svgOf } from './draw.mjs';
import { SCREEN } from './sheets.mjs';

const T = {
  ja: {
    title: 'レイアウトの比較',
    lead: (a, b) => `A（${a}）と B（${b}）で、図の一覧の同じ dav を描いて比べました。`,
    totals: '合計',
    defects: '欠陥',
    judged: '判定',
    changed: '変わった絵',
    unchanged: '変わらなかった絵',
    better: { A: 'A の方が良い', B: 'B の方が良い', even: '同じくらい', none: 'まだ判定なし' },
    kind: {
      arrangement: '並びが変わった',
      spacing: '並びは同じ（間隔・線が違う）',
      drawing: '描き方だけ違う',
      identical: '同じ',
    },
    all: 'すべて',
    nodes: 'ノード',
    counts: (c, b) => `交差 ${c[0]} → ${c[1]}　曲がり ${b[0]} → ${b[1]}`,
    disputed: '判定が分かれた絵',
    sides: (l) => `（伏せた絵では 左 = ${l}、右 = ${l === 'A' ? 'B' : 'A'}）`,
    method:
      '数は描かれた絵から数えたもの（束は 1 本）。判定は絵を見て決めたもので、決めるのは持ち主の目。ブラインドの判定役は、どちらが新しい版か知らずに左右で答えている。',
    cols: [
      '版',
      '図',
      '交差',
      '交差なし',
      '重なる線',
      '曲がり',
      '上向きの仕事 %',
      '起点が下',
      '面積',
      '長さ',
      'ms（中央値）',
    ],
  },
  en: {
    title: 'Layout comparison',
    lead: (a, b) => `The gallery's .dav files drawn by A (${a}) and B (${b}).`,
    totals: 'Totals',
    defects: 'Defects',
    judged: 'Judged',
    changed: 'Pictures that changed',
    unchanged: 'Pictures that did not change',
    better: {
      A: 'A reads better',
      B: 'B reads better',
      even: 'About the same',
      none: 'Not judged yet',
    },
    kind: {
      arrangement: 'nodes moved',
      spacing: 'same rows and columns',
      drawing: 'drawn otherwise',
      identical: 'identical',
    },
    all: 'All',
    nodes: 'nodes',
    counts: (c, b) => `crossings ${c[0]} → ${c[1]}, bends ${b[0]} → ${b[1]}`,
    disputed: 'Pictures the judges disagree on',
    sides: (l) => ` (in the blind pair, left = ${l}, right = ${l === 'A' ? 'B' : 'A'})`,
    method:
      'Counts are read from the drawn pictures (a trunk is one line). Verdicts come from looking at the pictures; the owner decides. A blind judge answered left or right without knowing which version is new.',
    cols: [
      'version',
      'diagrams',
      'crossings',
      'no crossing',
      'on one track',
      'bends',
      'work up %',
      'starts low',
      'area',
      'length',
      'ms (median)',
    ],
  },
};

const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );

export function writePage({
  a,
  b,
  dir,
  order,
  changes,
  per,
  rows,
  verdicts,
  tallies,
  lang = 'ja',
}) {
  const t = T[lang] ?? T.ja;
  const out = resolve(dir, 'page');
  rmSync(out, { recursive: true, force: true });
  mkdirSync(resolve(out, 'img'), { recursive: true });
  const judges = Object.keys(verdicts);
  const primary = judges.find((j) => !verdicts[j].blind) ?? judges[0];
  const changed = order.filter((n) => changes[n] !== 'identical');
  const unchanged = order.filter((n) => changes[n] === 'identical');
  const files = ['index.html'];
  const figs = changed.map((n) => {
    for (const [v, tag] of [
      [a, 'A'],
      [b, 'B'],
    ]) {
      copyFileSync(svgOf(v.version, n), resolve(out, 'img', `${n}--${tag}.svg`));
      files.push(`img/${n}--${tag}.svg`);
    }
    const p = per[n];
    const main = primary ? verdicts[primary].verdicts[n] : undefined;
    const key = main?.better ?? 'none';
    const others = judges
      .filter((j) => j !== primary && verdicts[j].verdicts[n])
      .map(
        (j) =>
          `<li>${esc(j)}${verdicts[j].blind ? ' (blind)' : ''}: ${esc(t.better[verdicts[j].verdicts[n].better])} — ${esc(verdicts[j].verdicts[n].reason)}${verdicts[j].verdicts[n].left ? esc(t.sides(verdicts[j].verdicts[n].left)) : ''}</li>`,
      )
      .join('');
    const f = encodeURIComponent(n);
    return `<article data-v="${key}"><h3>${esc(n)} <small>${p.nodes} ${t.nodes} · ${esc(t.kind[changes[n]])}</small><span class="chip v${key}">${esc(t.better[key])}</span></h3>${main ? `<p class="why">${esc(main.reason)}</p>` : ''}${others ? `<ul class="others">${others}</ul>` : ''}<p class="nums">${esc(t.counts(p.crossings, p.bends))}</p><div class="two"><figure><figcaption>A · ${esc(a.version.label)}</figcaption><a href="img/${f}--A.svg"><img src="img/${f}--A.svg" alt="${esc(n)} A" loading="lazy"></a></figure><figure><figcaption>B · ${esc(b.version.label)}</figcaption><a href="img/${f}--B.svg"><img src="img/${f}--B.svg" alt="${esc(n)} B" loading="lazy"></a></figure></div></article>`;
  });
  const keys = [
    'diagrams',
    'crossings',
    'noCrossing',
    'overlapping',
    'bends',
    'upPct',
    'startsLow',
    'area',
    'length',
    'msMedian',
  ];
  const rowsHtml = rows
    .map(
      (r, i) =>
        `<tr><th scope="row">${i ? 'B' : 'A'} · ${esc(r.version)}</th>${keys.map((k) => `<td>${esc(r[k])}</td>`).join('')}</tr>`,
    )
    .join('');
  const defectsHtml = rows
    .map(
      (r, i) =>
        `<li>${i ? 'B' : 'A'}: ${DEFECTS.map((d) => `${d} ${r.defects[d]}`).join(', ')}</li>`,
    )
    .join('');
  const tallyHtml = judges
    .map((j) => {
      const c = tallies.counts[j];
      return `<li>${esc(j)}${verdicts[j].blind ? ' (blind)' : ''}: ${esc(t.better.A)} ${c.A} · ${esc(t.better.B)} ${c.B} · ${esc(t.better.even)} ${c.even}</li>`;
    })
    .join('');
  const html = `<title>${esc(t.title)}</title>
<meta name="claude:search" content="A comparison of two versions of a diagram layout engine: the same gallery of architecture diagrams drawn by both, side by side, with totals, defects, and a verdict and reason for each changed picture. Filter by verdict.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#1a1a19);--ink:light-dark(#141414,#ecebe6);--mute:light-dark(#55554f,#a9a8a0);--plane:light-dark(#d8d8d4,#2e2e2b);--hi:#ffe600;--a:light-dark(#141414,#ecebe6);--b:light-dark(#6d6d67,#9c9b94);--c:light-dark(#bdbdb7,#55554f);--d:light-dark(#e6e6e2,#3a3a37)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.7 system-ui,"Noto Sans JP",sans-serif;overflow-x:clip}
main{max-width:1240px;margin:0 auto;padding-block:28px 64px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
h1{font-size:clamp(26px,4vw,40px);line-height:1.2;margin:0 0 12px}h2{font-size:22px;margin:40px 0 8px}
p,ul{max-width:52em}.scroll{overflow-x:auto}
table{border-collapse:collapse;font-size:14px}th,td{border-bottom:1px solid var(--plane);padding:6px 10px;text-align:right;white-space:nowrap}th{text-align:left}
.filter{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 8px;position:sticky;top:env(safe-area-inset-top,0px);background:var(--bg);padding-block:8px;z-index:2}
.filter button{font:inherit;font-size:14px;min-height:44px;padding:0 14px;border:1px solid var(--ink);background:var(--bg);color:var(--ink);cursor:pointer}
.filter button[aria-pressed=true]{background:var(--ink);color:var(--bg)}.filter button:focus-visible{outline:3px solid var(--hi);outline-offset:2px}
article{border-top:2px solid var(--plane);padding-top:16px;margin-top:20px}
article h3{font-size:18px;margin:0;display:flex;flex-wrap:wrap;gap:6px 12px;align-items:baseline}article h3 small{font-size:13px;color:var(--mute);font-weight:400}
.chip{font-size:13px;font-weight:700;padding:1px 8px;border:1px solid var(--ink)}
.chip.vA{background:var(--a);color:var(--bg)}.chip.vB{background:var(--b);color:#fff}.chip.veven{background:var(--c);color:#141414}.chip.vnone{background:var(--d);color:var(--ink)}
.why{margin:6px 0 2px}.others{font-size:14px;color:var(--mute);margin:4px 0}.nums{font-size:13px;color:var(--mute);margin:0 0 8px}
.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}@media(max-width:700px){.two{grid-template-columns:minmax(0,1fr)}}
figure{margin:0}figcaption{font-size:13px;font-weight:700;margin-bottom:4px}figure img{display:block;width:100%;aspect-ratio:${SCREEN.width}/${SCREEN.height};object-fit:contain;border:1px solid var(--plane);background:#f8f7f2}
.names{font-size:14px;color:var(--mute)}
</style>
<main>
<h1>${esc(t.title)}</h1>
<p>${esc(t.lead(a.version.label, b.version.label))}</p>
<h2>${esc(t.totals)}</h2>
<div class="scroll"><table><thead><tr>${t.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rowsHtml}</tbody></table></div>
<h2>${esc(t.defects)}</h2><ul>${defectsHtml}</ul>
${judges.length ? `<h2>${esc(t.judged)}</h2><ul>${tallyHtml}</ul>${tallies.disputed.length ? `<p>${esc(t.disputed)}: ${tallies.disputed.map(esc).join(', ')}</p>` : ''}` : ''}
<h2>${esc(t.changed)} (${changed.length})</h2>
<div class="filter" role="group">${['all', 'A', 'B', 'even', 'none'].map((k, i) => `<button type="button" data-f="${k}" aria-pressed="${i === 0}">${esc(k === 'all' ? t.all : t.better[k])}</button>`).join('')}</div>
<div id="list">${figs.join('\n')}</div>
<h2>${esc(t.unchanged)} (${unchanged.length})</h2>
<p class="names">${unchanged.map(esc).join(', ')}</p>
<p class="names">${esc(t.method)}</p>
</main>
<script>
{
const bs=[...document.querySelectorAll('.filter button')];const list=document.getElementById('list');
for(const b of bs)b.addEventListener('click',()=>{for(const x of bs)x.setAttribute('aria-pressed',String(x===b));const f=b.dataset.f;for(const a of list.children)a.hidden=f!=='all'&&a.dataset.v!==f;});
}
</script>
`;
  writeFileSync(resolve(out, 'index.html'), html);
  writeFileSync(
    resolve(out, 'files.json'),
    JSON.stringify(
      files.map((f) => ({ as: f, path: resolve(out, f).replaceAll('\\', '/') })),
      null,
      1,
    ),
  );
  return out;
}
