(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, phone = matchMedia('(max-width:900px),(max-width:1100px) and (orientation:portrait)'), fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
if (fine) document.documentElement.classList.add('fine');

/* name: letters slide out of a mask; a second copy is the outline over him */
const letters = ['Ali', 'Mousa'].map((w, n) => `<span class="w" data-w="${n}">${[...w].map((c, i) => `<b style="--i:${n * 3 + i}">${c}</b>`).join('')}</span>`).join('');
$('.name').innerHTML = letters; $('.ghost').innerHTML = `<div>${letters}</div>`;
const side = document.createElement('div'); side.className = 'mob'; side.innerHTML = $$('.side').map(p => `<p>${p.textContent}</p>`).join(''); $('.hero').after(side);

/* headlines are split into the lines they really wrap to */
function lines(h) {
  const words = (h.dataset.text ||= h.textContent).split(' '); h.setAttribute('aria-label', h.dataset.text);
  h.innerHTML = words.map(w => `<span style="display:inline-block">${w}</span>`).join(' ');
  const rows = []; let y = null; [...h.children].forEach((s, i) => { if (y === null || Math.abs(s.offsetTop - y) > 8) { rows.push([]); y = s.offsetTop; } rows.at(-1).push(words[i]); });
  h.innerHTML = rows.map((r, i) => `<span class="ln" aria-hidden="true" style="--i:${i}"><span>${r.join(' ')}</span></span>`).join('');
}
const heads = $$('[data-lines]'), split = () => heads.forEach(lines);
let ww = innerWidth, rt; document.fonts.ready.then(() => { split(); const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12%' }); heads.forEach(h => io.observe(h)); });
addEventListener('resize', () => { if (innerWidth === ww) return; ww = innerWidth; clearTimeout(rt); rt = setTimeout(() => { split(); film(); }, 150); });

/* hero film: one light file for phones, one for wide screens */
const fv = $('#film');
function film() { const n = phone.matches ? 'hero-m' : 'hero'; if (fv.dataset.n === n) return; fv.dataset.n = n; fv.poster = `media/${n}.webp`; if (calm) return; fv.src = `media/${n}.mp4`; fv.play().catch(() => {}); }
film();

/* silent videos load and play only near the screen */
const near = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: on }) => {
  if (v === fv) { if (!calm) on ? v.play().catch(() => {}) : v.pause(); return; }
  if (on && !v.src && !calm) v.src = v.dataset.src;
  if (v.src) on ? v.play().catch(() => {}) : v.pause();
}), { rootMargin: '25% 0px' });
[fv, ...$$('.story video')].forEach(v => near.observe(v));

/* scroll: every scene gets its own progress, CSS does the rest */
const scenes = $$('[data-p]'), pin = $('.y22'), top = $('#top'), words = $$('.hero [data-w]'), ali = $('.ali');
let last = 0, ask = 0;
function paint() {
  ask = 0; const y = scrollY, vh = innerHeight;
  if (!calm) {
    scenes.forEach(s => { const r = s.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) s.style.setProperty('--p', ((vh - r.top) / (vh + r.height)).toFixed(4)); });
    const r = pin.getBoundingClientRect(), k = Math.max(0, Math.min(1, -r.top / (r.height - vh) * 1.25)); pin.style.setProperty('--q', (k * k * (3 - 2 * k)).toFixed(4));
    if (y < vh * 1.1) words.forEach(w => w.style.transform = `translateX(${(w.dataset.w === '0' ? -1 : 1) * y * .12}px)`);
  } else pin.style.setProperty('--q', 1);
  top.classList.toggle('up', y > last && y > vh * .6 && !top.classList.contains('openm')); last = y;
}
addEventListener('scroll', () => { ask ||= requestAnimationFrame(paint); }, { passive: true }); addEventListener('resize', paint); paint();

/* menu */
const menu = $('#menu'), setMenu = on => { top.classList.toggle('openm', on); menu.setAttribute('aria-expanded', on); document.body.classList.toggle('lock', on); };
menu.onclick = () => setMenu(!top.classList.contains('openm')); addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));
const spy = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && $$('nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id))), { rootMargin: '-45% 0px -50%' }); ['home', 'story', 'content', 'brands', 'contact'].forEach(i => spy.observe($('#' + i)));

/* travel to a section; the goal is measured on every frame */
let trip = 0; ['wheel', 'touchstart'].forEach(n => addEventListener(n, () => trip++, { passive: true })); document.documentElement.style.scrollBehavior = 'auto';
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); setMenu(false);
  const el = $(a.hash), goal = () => Math.min(el.getBoundingClientRect().top + scrollY, document.documentElement.scrollHeight - innerHeight), from = scrollY, t0 = performance.now(), me = ++trip;
  if (calm) return scrollTo(0, goal()); const T = Math.min(1500, 700 + Math.abs(goal() - from) * .06);
  const go = t => { if (me !== trip) return; const k = Math.max(0, Math.min(1, (t - t0) / T)), s = k < .5 ? 8 * k ** 4 : 1 - (-2 * k + 2) ** 4 / 2; scrollTo(0, from + (goal() - from) * s); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go);
});

/* gallery ---------------------------------------------------------- */
const rail = $('#rail'), where = $('#where'), cats = $('#cats'); let cards = [], live = null, on = false;
cats.innerHTML = ['All', ...CATS].map((c, i) => `<button data-c="${c}" aria-pressed="${!i}">${c}</button>`).join('');
function fill(c) {
  const L = REELS.filter(r => c === 'All' || r.cat === c), im = r => `<img src="media/${r.id}.webp" alt="" loading="lazy" draggable="false">`;
  rail.innerHTML = L.map(r => `<button class="reel ${r.wide ? 'wide' : ''}" data-play="${r.id}" ${r.wide ? 'data-wide' : ''} aria-label="Play ${r.cat.toLowerCase()} video">${r.wide ? im(r) : ''}${im(r)}<video muted loop playsinline preload="none" data-src="media/${r.id}-prev.mp4"></video><em></em><span>${r.cat}</span></button>`).join('');
  cards = $$('.reel', rail); live = null; rail.scrollLeft = 0; const mid = c === 'All' ? 2 : 0; if (mid) rail.scrollLeft = cards[0].offsetWidth * mid; turn();
}
let ta = 0;
function turn() {
  ta = 0; const w = cards[0].offsetWidth, c = rail.scrollLeft / w; let b = 0;
  cards.forEach((e, i) => { const d = i - c, a = Math.min(1.6, Math.abs(d)); e.style.setProperty('--a', Math.min(1.4, a).toFixed(3)); e.style.setProperty('--o', (Math.sign(d) * Math.max(0, a - .3)).toFixed(3)); e.style.setProperty('--z', Math.round(a * 4)); if (Math.abs(d) < Math.abs(b - c)) b = i; });
  where.textContent = `${b + 1} / ${cards.length}`; if (cards[b] !== live) { stop(); live = cards[b]; if (on) start(); }
}
const stop = () => { if (!live) return; live.classList.remove('live'); $('video', live)?.pause(); };
const start = () => { if (!live || calm) return; const v = $('video', live), me = live; v.src ||= v.dataset.src; v.play().then(() => me === live && me.classList.add('live')).catch(() => {}); };
rail.addEventListener('scroll', () => { ta ||= requestAnimationFrame(turn); }, { passive: true }); addEventListener('resize', turn);
new IntersectionObserver(([e]) => { on = e.isIntersecting; on ? start() : stop(); }, { threshold: .3 }).observe(rail);
const move = n => { const w = cards[0].offsetWidth; rail.scrollTo({ left: (Math.round(rail.scrollLeft / w) + n) * w, behavior: calm ? 'auto' : 'smooth' }); };
$('#prev').onclick = () => move(-1); $('#next').onclick = () => move(1);
rail.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); move(k); } });
cats.onclick = e => { const b = e.target.closest('button'); if (!b) return; $$('button', cats).forEach(x => x.setAttribute('aria-pressed', x === b)); fill(b.dataset.c); if (on) start(); if (!calm) rail.animate([{ opacity: 0, transform: 'translateX(60px)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)' }); };
let grab = null, dragged = false;
rail.addEventListener('pointerdown', e => { dragged = false; if (e.pointerType === 'mouse') grab = [e.clientX, rail.scrollLeft]; });
addEventListener('pointermove', e => { if (!grab) return; const d = e.clientX - grab[0]; if (Math.abs(d) > 5) { dragged = true; rail.classList.add('drag'); } if (dragged) rail.scrollLeft = grab[1] - d; });
addEventListener('pointerup', () => { if (!grab) return; grab = null; if (dragged) { move(0); setTimeout(() => rail.classList.remove('drag'), 450); } });
fill('All');

/* brands ----------------------------------------------------------- */
$('#brandList').innerHTML = BRANDS.map(b => `<article class="brand"><div><h3>${b.name}</h3><a class="who" href="https://www.instagram.com/${b.handle}/" target="_blank" rel="noopener"><img src="img/${b.id}.webp" width="76" height="76" alt="${b.name} logo" loading="lazy"><span>@${b.handle}</span></a><p class="views"><b>${b.views}</b> ${b.note}</p></div><button class="shotb" data-play="${b.id}" aria-label="Watch the ${b.name} campaign"><img src="media/${b.id}.webp" alt="Ali Mousa in the ${b.name} campaign" loading="lazy"><video muted loop playsinline preload="none" data-src="media/${b.id}-prev.mp4"></video><b>Watch the campaign</b></button></article>`).join('');
const bo = new IntersectionObserver(es => es.forEach(({ target: t, isIntersecting: i }) => { t.classList.toggle('near', i && !fine); const v = $('video', t); if (calm) return; if (i) { v.src ||= v.dataset.src; v.play().then(() => v.parentNode.classList.add('live')).catch(() => {}); } else v.pause(); }), { rootMargin: '-25% 0px' }); $$('.brand').forEach(b => bo.observe(b));

/* links */
const I = { ig: '<rect x="3.500" y="3.500" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>', yt: '<rect x="2.500" y="5.500" width="19" height="13" rx="4"/><path d="m10.300 9.300 4.700 2.700-4.700 2.700z"/>', tt: '<path d="M14 3.500v11.200a3.900 3.900 0 1 1-3.900-3.900M14 3.500c.3 2.700 2.200 4.600 5 4.800"/>', kick: '<path d="M5 4h4.500v4.500h2V6.200h2.200V4H18v5h-2.200v2h-2v2h2v2H18v5h-4.300v-2.200h-2.200v-2.300h-2V20H5z"/>' };
$('#links').innerHTML = LINKS.map(l => `<li><a href="${l.url}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true">${I[l.icon]}</svg><span>${l.name}</span><b>${l.text}</b></a></li>`).join('');
$('#foot').innerHTML = LINKS.map(l => `<li><a href="${l.url}" target="_blank" rel="noopener" aria-label="${l.name}"><svg viewBox="0 0 24 24" aria-hidden="true">${I[l.icon]}</svg></a></li>`).join('');

/* player ----------------------------------------------------------- */
const pl = $('#player'), pv = $('#pv'); let from = null;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-play]'); if (!b) return; if (dragged && b.closest('.rail')) return;
  if (b.closest('.rail') && b !== live) return rail.scrollTo({ left: cards.indexOf(b) * b.offsetWidth, behavior: calm ? 'auto' : 'smooth' });
  from = b; stop(); pl.classList.toggle('sidew', 'wide' in b.dataset); pv.poster = `media/${b.dataset.play}.webp`; pv.src = `media/${b.dataset.play}.mp4`; pl.showModal(); document.body.classList.add('lock'); pv.play().catch(() => {}); cur.classList.remove('on');
});
pl.addEventListener('close', () => { pv.pause(); pv.removeAttribute('src'); pv.load(); document.body.classList.remove('lock'); if (on) start(); from?.focus({ preventScroll: true }); });
$('#shut').onclick = () => pl.close(); pl.addEventListener('click', e => { if (e.target === pl) pl.close(); });

/* desktop cursor over videos */
const cur = $('#cur');
if (fine) { let x = 0, y = 0, cx = 0, cy = 0, r = 0; const f = () => { cx += (x - cx) * .22; cy += (y - cy) * .22; cur.style.transform = `translate(${cx}px,${cy}px)`; r = Math.abs(x - cx) + Math.abs(y - cy) > .4 ? requestAnimationFrame(f) : 0; };
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; const h = e.target.closest?.('.rail .reel,.shotb'); cur.classList.toggle('on', !!h); if (h) cur.textContent = h.matches('.reel') && h !== live ? 'View' : 'Play'; r ||= requestAnimationFrame(f); }, { passive: true }); }
})();
