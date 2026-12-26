import { calm, clamp, guard, picture } from './stage.js';
import { growth, interest, outline, owed, principal } from './loan.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;

// Every picture is a file of its own. The second time one is asked for after a failure, it is asked for again from scratch.
const again = (n) => (n ? `?again=${n}` : '');
const PICTURES = {
  hero: (n) => import(`./figures/hero.js${again(n)}`),
  burgee: (n) => import(`./figures/burgee.js${again(n)}`),
  pieces: (n) => import(`./figures/pieces.js${again(n)}`),
  flame: (n) => import(`./figures/flame.js${again(n)}`),
  candle: (n) => import(`./figures/candle.js${again(n)}`),
  watch: (n) => import(`./figures/watch.js${again(n)}`),
  loan: (n) => import(`./figures/loan.js${again(n)}`),
  fleet: (n) => import(`./figures/fleet.js${again(n)}`),
  wake: (n) => import(`./figures/wake.js${again(n)}`),
  lateen: (n) => import(`./figures/lateen.js${again(n)}`),
  sky: (n) => import(`./figures/sky.js${again(n)}`),
};
for (const box of $$('[data-figure]')) guard(box.dataset.figure, () => picture(box, PICTURES[box.dataset.figure]));

// The first sail goes up as soon as it is ready, or after a moment with its still picture.
guard('hoist', () => {
  const box = $('[data-figure="hero"]');
  const up = () => root.classList.add('up');
  new MutationObserver((_, me) => { if (box.classList.contains('live')) { me.disconnect(); requestAnimationFrame(() => requestAnimationFrame(up)); } }).observe(box, { attributes: true, attributeFilter: ['class'] });
  setTimeout(up, 1200);
});

// Buttons that choose one thing out of a few.
const choose = (all) => all.forEach((b) => b.addEventListener('click', () => all.forEach((x) => x.setAttribute('aria-pressed', String(x === b)))));
guard('cut', () => choose($$('[data-cut]')));
guard('latitude', () => choose($$('[data-lat]')));

// The still pictures answer to the same controls, so that everything works even where nothing can move.
guard('stills', () => {
  const swap = (figure, buttons, file) => {
    const img = $(`[data-figure="${figure}"] .still`);
    const show = () => {
      const src = new URL(`./still/${file($$(buttons).find((x) => x.getAttribute('aria-pressed') === 'true'))}`, import.meta.url).href;
      if (img.src !== src) img.src = src;
    };
    $$(buttons).forEach((b) => b.addEventListener('click', show));
    show();
  };
  swap('pieces', '[data-cut]', (b) => (b.dataset.cut === '20' ? 'pieces-20.svg' : 'pieces.svg'));
  swap('sky', '[data-lat]', (b) => (b.dataset.lat > 35 ? 'sky-madrid.webp' : 'sky.webp'));
});

// The loan, in words and as a still sail. Neither depends on the living one.
function stillLoan() {
  const make = (name, set) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const k in set) el.setAttribute(k, set[k]);
    return el;
  };
  const svg = make('svg', { class: 'still', viewBox: '0 0 760 400', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  const paths = [make('path', { style: 'fill: var(--interest)' }), make('path', { fill: '#fff' })];
  svg.append(...paths);
  $('[data-figure="loan"] .still').replaceWith(svg);
  return paths;
}
guard('loan', () => {
  const rate = $('[data-in="rate"]');
  const years = $('[data-in="years"]');
  const paths = stillLoan();
  const show = () => {
    const r = rate.value / 100;
    const y = +years.value;
    const G = growth(r, y);
    [(t) => owed(t, G), (t) => owed(t, G) * principal(t, G)].forEach((f, i) => {
      paths[i].setAttribute('d', `M${outline(f, (756 * y) / years.max, 386, 14).map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z`);
    });
    const rates = `${+(+rate.value).toFixed(2)}%`;
    $('[data-out="rate"]').textContent = rates;
    $('[data-out="years"]').textContent = y;
    $('[data-owed]').textContent = `${(100 * owed(0.5, G)).toFixed(1)}%`;
    $('[data-interest]').textContent = `${(100 * interest(r, y)).toFixed(1)}%`;
    rate.setAttribute('aria-valuetext', rates);
    years.setAttribute('aria-valuetext', `${y} years`);
  };
  rate.addEventListener('input', show);
  years.addEventListener('input', show);
  addEventListener('pageshow', show);
  show();
});

// The two candles that are closed grow when you get to them. They are drawn from the start: if this fails, they are simply there.
guard('chart', () => {
  if (calm.matches) return;
  const see = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    see.disconnect();
    es[0].target.classList.add('play');
  });
  see.observe($('[data-chart]'));
});

// Night falls while you read the projects, and the browser's own bar goes with it.
guard('light', () => {
  const projects = $('#projects');
  const dusk = $('.dusk', projects);
  const from = $('#idealista');
  const to = $('#spotify');
  const bar = $('meta[name="theme-color"]');
  const blocks = $$('[data-ground]');
  let shown = -1;
  const light = () => {
    const vh = innerHeight;
    const a = from.getBoundingClientRect().top - vh * 0.9;
    const b = to.getBoundingClientRect().top - vh * 0.35;
    const k = Math.round(clamp(-a / (b - a)) * 60) / 60;
    if (k !== shown) dusk.style.opacity = shown = k;
    const top = blocks.find((x) => x.getBoundingClientRect().bottom > 1);
    const tint = top === projects && k > 0.5 ? getComputedStyle(dusk).backgroundColor : top && getComputedStyle(top).backgroundColor;
    if (tint && bar.content !== tint) bar.content = tint;
  };
  let due = 0;
  const ask = () => { if (!due) due = requestAnimationFrame(() => { due = 0; guard('light', light); }); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  addEventListener('pageshow', ask);
  light();
});

import('./line.js').then(({ line }) => line($('.line'))).catch((e) => {
  console.warn('line:', e);
  $('.line').classList.remove('mast');
});
