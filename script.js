import STUDIOS from './studios.js?v=1798545766';
import { ART } from './art.js?v=1798545766';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const range = n => Array.from({ length: n }, (_, i) => i);
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PASTEL = ['var(--c-ff9fbd)', 'var(--c-b394f2)', 'var(--c-85b9f5)', 'var(--c-7fd3b0)', 'var(--c-f7cf5b)', 'var(--c-ffab85)'];

$$('[data-art]').forEach(d => { d.innerHTML = ART[d.dataset.art]; });

addEventListener('scroll', () => document.body.classList.toggle('scrolled', scrollY > 80), { passive: true });

/* ---------- DancePass: map, styles and list share one filter ---------- */
const PLACE = { Chandigarh: [76.8, 30.7], 'Delhi NCR': [77.2, 28.6], Jaipur: [75.8, 26.9], Lucknow: [80.9, 26.8], Ahmedabad: [72.6, 23], Indore: [75.9, 22.7], Kolkata: [88.4, 22.6], Surat: [72.8, 21.2], Raipur: [81.6, 21.3], Mumbai: [72.9, 19.1], Pune: [73.9, 18.5], Hyderabad: [78.5, 17.4], Goa: [74, 15.4], Bengaluru: [77.6, 13], Chennai: [80.3, 13.1], Kochi: [76.3, 9.9] };
const NUDGE = { Pune: [20, 10], Mumbai: [-4, 2], Surat: [-4, 2], Ahmedabad: [-4, -6], Bengaluru: [-6, 0], Chennai: [8, 0] };
let city = null, style = null;
const hit = (s, c, t) => (!c || s[1] === c) && (!t || s[2].includes(t));
const count = (c, t) => STUDIOS.filter(s => hit(s, c, t)).length;
const styles = [...new Set(STUDIOS.flatMap(s => s[2]))].sort((a, b) => count(null, b) - count(null, a)).slice(0, 9);
$('#map').innerHTML = Object.entries(PLACE).map(([n, [lon, lat]]) => {
  const [dx, dy] = NUDGE[n] || [0, 0], x = 104 + (lon - 72) * 17.6 + dx, y = 40 + (31 - lat) * 21 + dy;
  return `<g class="city" tabindex="0" role="button" data-c="${n}" transform="translate(${x} ${y})"><circle r="10"/><text class="n" y="5"></text><text class="t"></text></g>`;
}).join('');
const cities = $$('.city');
$('#bars').innerHTML = styles.map(s => `<button type="button" data-s="${s}"><span>${s}</span><i></i><b></b></button>`).join('');
function find() {
  cities.forEach(g => {
    const n = count(g.dataset.c, style), r = n ? 7 + Math.sqrt(n) * 4.3 : 5;
    g.classList.toggle('on', g.dataset.c === city);
    g.setAttribute('aria-pressed', g.dataset.c === city); g.setAttribute('aria-label', `${g.dataset.c}, ${n} studios`);
    g.querySelector('circle').setAttribute('r', r);
    g.querySelector('.n').textContent = n || '';
    const t = g.querySelector('.t'); t.textContent = g.dataset.c;
    if (['Ahmedabad', 'Surat', 'Mumbai', 'Goa', 'Bengaluru', 'Kochi', 'Jaipur'].includes(g.dataset.c)) { t.setAttribute('text-anchor', 'end'); t.setAttribute('x', -r - 5); t.setAttribute('y', 5); }
    else if (['Kolkata', 'Pune'].includes(g.dataset.c)) { t.setAttribute('text-anchor', 'middle'); t.setAttribute('y', r + 17); }
    else { t.setAttribute('x', r + 5); t.setAttribute('y', 5); }
  });
  const max = Math.max(...styles.map(s => count(city, s)), 1);
  $$('#bars button').forEach(b => {
    const n = count(city, b.dataset.s);
    b.setAttribute('aria-pressed', b.dataset.s === style);
    b.querySelector('i').style.setProperty('--w', n / max * 100 + '%'); b.querySelector('b').textContent = n;
  });
  const list = STUDIOS.filter(s => hit(s, city, style));
  $('#styles-title').textContent = city ? `What ${city} teaches` : 'What they teach';
  $('#list-title').textContent = `${list.length} ${style ? style + ' ' : ''}studio${list.length === 1 ? '' : 's'} ${city ? 'in ' + city : 'across India'}`;
  $('#studios').innerHTML = list.map(s => `<li><b>${esc(s[0])}</b><span>${s[1]}${s[2].length ? ': ' + s[2].join(', ') : ''}</span></li>`).join('') || '<li>None listed yet. Try another city or style.</li>';
  $('#studios').scrollTop = 0;
}
const press = (el, fn) => { el.addEventListener('click', fn); if (!(el instanceof HTMLButtonElement)) el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } }); };
cities.forEach(g => press(g, () => { city = city === g.dataset.c ? null : g.dataset.c; find(); }));
$$('#bars button').forEach(b => press(b, () => { style = style === b.dataset.s ? null : b.dataset.s; find(); }));
find();

/* ---------- 97 macarons ---------- */
const mac = c => `<path d="M-15-3C-15-14 15-14 15-3Z" fill="${c}"/><rect x="-14" y="-4" width="28" height="7" rx="3" fill="var(--c-fffdfb)"/><path d="M-15 3C-15 13 15 13 15 3Z" fill="${c}"/><path d="M-9-8C-5-11 1-11 4-10" fill="none" stroke="var(--white)" stroke-width="2" stroke-linecap="round" opacity=".7"/>`;
// a pile: rows get shorter as they rise
const pile = (n, cx, base) => { const out = []; let w = 10, y = 0; while (out.length < n) { const k = Math.min(w, n - out.length); for (let i = 0; i < k; i++) out.push([cx + (i - (k - 1) / 2) * 28.5, base - y * 25]); y++; w = Math.max(1, w - 1); } return out; };
const loose = range(97).map(i => [48 + (i % 14) * 39 + (i / 14 % 2 | 0) * 8, 60 + (i / 14 | 0) * 52]);
const left = pile(49, 145, 330), right = pile(48, 455, 330);
const svg = $('#answers');
svg.innerHTML = `<g class="plates">${[[145, 51, 'named safety'], [455, 49, 'did not']].map(([x, n, t]) => `<ellipse cx="${x}" cy="352" rx="150" ry="17" fill="var(--c-a9cbf2)"/><ellipse cx="${x}" cy="347" rx="150" ry="16" fill="var(--c-fffdfb)"/><text class="big" x="${x}" y="130">${n}%</text><text x="${x}" y="400">${t}</text>`).join('')}</g>`
  + range(97).map(i => `<g class="mac" style="--i:${i}">${mac(PASTEL[(i * 7) % 6])}</g>`).join('');
const macs = $$('.mac');
function sort(on) {
  svg.classList.toggle('sorted', on);
  // alternate so both plates fill together
  macs.forEach((m, i) => { const [x, y] = on ? (i % 2 ? right[i >> 1] : left[i >> 1]) : loose[i]; m.style.transform = `translate(${x}px,${y}px)`; });
  $('#all').setAttribute('aria-pressed', !on); $('#split').setAttribute('aria-pressed', on);
}
$('#all').onclick = () => { touched = true; sort(false); }; $('#split').onclick = () => { touched = true; sort(true); };
let touched = false; sort(false);
document.addEventListener('arrive', e => { if (e.detail === 'study') setTimeout(() => touched || sort(true), 1900); });

/* ---------- the four-second stall ---------- */
const pearl = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--c-fff6ee)" stroke="var(--c-e8c4bd)" stroke-width="1"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .3}" fill="var(--white)"/>`;
const gem = (x, y, s, a, b) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14-8L-7-16 7-16 14-8 0 14Z" fill="${a}"/><path d="M-6-8L0-16 6-8 0 14Z" fill="${b}"/><path d="M-14-8L14-8" stroke="var(--white)" stroke-width="1.5"/></g>`;
const G = 'var(--c-e0a83e)';
const GOODS = [
  ['Pearl strand', 'var(--c-ffdce6)', range(17).map(i => { const a = Math.PI * (i / 16); return pearl(60 - Math.cos(a) * 40, 22 + Math.sin(a) * 62, 6); }).join('')],
  ['Ring', 'var(--c-e5d9ff)', `<circle cx="60" cy="70" r="27" fill="none" stroke="${G}" stroke-width="7"/><circle cx="60" cy="70" r="29" fill="none" stroke="var(--c-f7d98a)" stroke-width="2"/>${gem(60, 34, 1.3, 'var(--c-b394f2)', 'var(--c-d8c6ff)')}`],
  ['Jhumkas', 'var(--c-d3f1e4)', [36, 84].map(x => `<circle cx="${x}" cy="24" r="9" fill="var(--c-ff9fbd)" stroke="${G}" stroke-width="4"/><path d="M${x - 20} 70C${x - 19} 34 ${x + 19} 34 ${x + 20} 70Z" fill="${G}"/><path d="M${x - 13} 60C${x - 10} 45 ${x + 10} 45 ${x + 13} 60" stroke="var(--c-f7e0a0)" stroke-width="3" fill="none"/>${range(5).map(i => pearl(x - 18 + i * 9, 76, 4)).join('')}`).join('')],
  ['Bangles', 'var(--c-ffdfcb)', [['var(--c-ff9fbd)', 0], [G, 12], ['var(--c-7fd3b0)', 24]].map(([c, y]) => `<ellipse cx="60" cy="${44 + y}" rx="42" ry="19" fill="none" stroke="${c}" stroke-width="8"/>`).join('')],
  ['Pendant', 'var(--c-d4e8ff)', `<path d="M18 8C24 44 48 54 60 56C72 54 96 44 102 8" fill="none" stroke="${G}" stroke-width="3"/><circle cx="60" cy="57" r="4" fill="${G}"/>${gem(60, 80, 1.35, 'var(--c-85b9f5)', 'var(--c-c5defb)')}`],
  ['Studs', 'var(--c-fff1bf)', [38, 82].map(x => range(6).map(i => `<circle cx="${x + Math.cos(i * 1.047) * 13}" cy="${54 + Math.sin(i * 1.047) * 13}" r="9" fill="var(--c-ff9fbd)"/>`).join('') + pearl(x, 54, 8)).join('')]
];
const game = $('#game'), tray = $('#tray'), say = $('#gsay'), go = $('#gstart');
let t0 = 0, timer = 0;
const lay = (order, on) => { tray.innerHTML = order.map(i => `<button type="button" ${on ? '' : 'disabled'} style="--bg:${GOODS[i][1]}"><svg viewBox="0 0 120 108" aria-hidden="true">${GOODS[i][2]}</svg>${GOODS[i][0]}</button>`).join(''); };
lay(range(6), false);
function end(btn) {
  clearTimeout(timer); const s = ((performance.now() - t0) / 1000).toFixed(1);
  game.classList.remove('running'); game.classList.add('done');
  tray.querySelectorAll('button').forEach(b => b.disabled = true);
  if (btn) { btn.classList.add('won'); say.textContent = `Sold in ${s} seconds. That was the whole sales pitch.`; }
  else say.textContent = 'Too late, you walked past. That happens a lot at a stall.';
  go.textContent = 'Walk past again'; go.disabled = false; go.focus({ preventScroll: true });
}
go.onclick = () => {
  lay(range(6).sort(() => Math.random() - .5), true);
  game.classList.remove('done', 'running'); void game.offsetWidth; game.classList.add('running');
  say.textContent = 'Which one catches your eye?'; go.disabled = true;
  t0 = performance.now(); timer = setTimeout(() => end(null), 4000);
};
tray.onclick = e => { const b = e.target.closest('button'); if (b && game.classList.contains('running')) end(b); };

/* ---------- timeline and internship charts ---------- */
const pos = y => (y - 2018) / 9 * 100;
$('#years').innerHTML = [['School, Kolkata', 2018, 2021.4, 'var(--c-f7cf5b)'], ['Lynq Cico', 2020.92, 2021.17, 'var(--c-ff9fbd)'], ['ESSEC', 2021.6, 2025.5, 'var(--c-85b9f5)'], ['Emami Agrotech', 2022.42, 2022.75, 'var(--c-ff9fbd)'], ['Ramkrishna Forgings', 2023.33, 2023.58, 'var(--c-ff9fbd)'], ['InCred, Singapore', 2024.42, 2025, 'var(--c-ff9fbd)'], ["Masters' Union", 2026.5, 2027, 'var(--c-7fd3b0)']]
  .map(([n, a, b, c]) => `<div class="row"><span>${n}</span><div><i style="left:${pos(a)}%;width:${pos(b) - pos(a)}%;background:${c}"></i></div></div>`).join('')
  + `<div class="row axis"><span style="position:static;transform:none"></span><div>${range(10).map(i => `<span style="left:${i / 9 * 100}%">${2018 + i}</span>`).join('')}</div></div>`;
$('#v1').innerHTML = `<div class="big">+20%</div><div style="display:flex;gap:12px;align-items:end;height:112px"><i style="flex:1;height:83.3%;background:var(--white);border-radius:14px"></i><i style="flex:1;height:100%;background:var(--c-ff9fbd);border-radius:14px"></i></div><small>Social engagement, before and after</small>`;
$('#v2').innerHTML = `<div class="big">80+</div><div class="dots" style="grid-template-columns:repeat(16,1fr)">${range(80).map(i => `<i style="background:${i % 3 ? 'var(--c-f7cf5b)' : 'var(--c-ffab85)'}"></i>`).join('')}</div><small>Consumer interviews, one dot each</small>`;
$('#v3').innerHTML = [['SAP entries', 120], ['Loan accounts', 50], ['Bills of exchange', 40], ['Letters of credit', 30]].map(([n, v]) => `<div class="hb"><span>${n}<i style="--w:${v / 1.2}%"></i></span><b>${v}${v === 40 ? '' : '+'}</b></div>`).join('');
$('#v4').innerHTML = `<div class="big">7.5%</div><div class="dots" style="grid-template-columns:repeat(25,1fr)">${range(200).map(i => `<i style="background:${i < 15 ? 'var(--c-3d2546)' : 'var(--c-a5e0c8)'}"></i>`).join('')}</div><small>Leads converted: 15 in every 200</small>`;

/* ---------- team pictures ---------- */
const person = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cy="-23" r="10" fill="${c}"/><path d="M-15 12C-15-14 15-14 15 12Z" fill="${c}"/></g>`;
$('#t13').innerHTML = range(6).map(i => person(40 + i * 44, 76, 1.15, PASTEL[(i + 1) % 6])).join('') + range(6).map(i => person(i < 3 ? 26 + i * 41 : 192 + (i - 3) * 41, 142, 1.25, PASTEL[(i + 3) % 6])).join('') + person(150, 144, 1.9, 'var(--c-3d2546)');
$('#t250').innerHTML = range(250).map(i => `<circle cx="${12 + (i % 25) * 11.5}" cy="${26 + (i / 25 | 0) * 13.4}" r="4.8" fill="${PASTEL[(i % 25 + (i / 25 | 0)) % 6]}"/>`).join('');
$('#t1').innerHTML = `<path d="M118 84L98 164 126 150 143 168 154 96Z" fill="var(--c-b394f2)"/><path d="M182 84L202 164 174 150 157 168 146 96Z" fill="var(--c-cbb5f8)"/>${range(14).map(i => `<circle cx="${150 + Math.cos(i * .4488) * 48}" cy="${68 + Math.sin(i * .4488) * 48}" r="14" fill="var(--c-f7cf5b)"/>`).join('')}<circle cx="150" cy="68" r="47" fill="var(--c-ffe594)"/><circle cx="150" cy="68" r="38" fill="var(--c-fffdfb)"/><text x="150" y="83" text-anchor="middle" font-family="Bodoni Moda,serif" font-weight="700" font-size="42" fill="var(--c-3d2546)">1st</text>`;
const foot = (x, y, r, c, f = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${f * .58} .58)" fill="${c}"><path d="M-4-78C20-82 36-58 34-28 32-6 22 8 20 24L-20 24C-22 4-36-10-35-36-34-60-22-75-4-78Z"/><path d="M-19 38L19 38C22 58 16 76 0 76-16 76-22 58-19 38Z"/></g>`;
$('#tb').innerHTML = `<path d="M20 140C70 60 110 170 160 80S250 30 284 60" fill="none" stroke="var(--c-e5d9ff)" stroke-width="16" stroke-linecap="round"/>${foot(48, 108, 24, 'var(--c-ff9fbd)')}${foot(112, 74, 40, 'var(--c-85b9f5)', -1)}${foot(178, 112, 58, 'var(--c-7fd3b0)')}${foot(244, 62, 32, 'var(--c-ffab85)', -1)}`;

/* ---------- reply ticket ---------- */
$('#reply').onsubmit = e => {
  e.preventDefault();
  const f = new FormData(e.target), note = f.get('note').trim();
  const body = `Hi Anushka,\n\nI'd like to talk about ${f.get('about')}.${note ? '\n\n' + note : ''}\n\n${f.get('who').trim()}`;
  location.href = `mailto:anushka.kothari2028@mastersunion.org?subject=${encodeURIComponent('A seat at your table: ' + f.get('about'))}&body=${encodeURIComponent(body)}`;
};

/* ---------- screens: each one locks, the next slides over it, then plays its own entrance ---------- */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const screens = $$('.s'), marks = $$('.mark');
// headlines arrive word by word
$$('.s h2').forEach(h => { h.innerHTML = h.textContent.split(' ').map((w, i) => `<span class="w"><span class="e word" style="--d:${.15 + i * .07}s">${esc(w)}</span></span>`).join(' '); });
const stagger = (sel, name, from, step) => $$(sel).forEach((el, i) => { el.classList.add('e', name); el.style.setProperty('--d', (from + i * step).toFixed(3) + 's'); });
stagger('.city circle', 'pop', .9, .05); stagger('#bars button', 'left', .9, .06); stagger('.finder', 'up', .55, 0);
stagger('.tray svg', 'pop', .8, .08); stagger('.shop figure', 'tilt', .5, 0); stagger('.game', 'up', .65, 0); stagger('.strip figure', 'deal', .7, .16);
stagger('.years', 'up', .6, 0); stagger('.row i', 'grow', .8, .12); stagger('.jobs article', 'deal', .8, .14);
stagger('.teams article', 'pop', .7, .14); stagger('.ticket', 'up', .3, 0);
$$('.s').forEach(s => [...s.querySelectorAll('h2 ~ p, .toggle')].forEach((p, i) => { p.classList.add('e', 'up'); p.style.setProperty('--d', .4 + i * .1 + 's'); }));
if (!calm) document.documentElement.classList.add('anim');
const hero = $('.hero');
const lock = () => [hero, ...screens].forEach(s => { s.style.top = Math.min(0, innerHeight - s.offsetHeight) + 'px'; });
const ro = new ResizeObserver(lock); [hero, ...screens].forEach(s => ro.observe(s)); addEventListener('resize', lock); lock();
const arrive = () => screens.forEach((s, i) => {
  if (s.classList.contains('in') || marks[i].getBoundingClientRect().top > innerHeight * .55) return;
  s.classList.add('in'); document.dispatchEvent(new CustomEvent('arrive', { detail: s.dataset.s }));
});
addEventListener('scroll', arrive, { passive: true }); addEventListener('resize', arrive); arrive();

hero.classList.add('in');
