// Spotify: a candle that burns at both ends as you go down the page, from 2016 to 2018.

import { board, calm, clamp, hand } from '../stage.js';
import { Flame, halo } from '../flame.js';

const LEFT = 0.3; // of the candle, when the company lists

export default function candle(p) {
  const { memo } = p;
  const year = document.querySelector('[data-year]');
  const what = document.querySelector('[data-what]');
  const b = board(p);
  const { g } = b;
  const flames = [new Flame(2), new Flame(3.4)];
  let push = 0;
  const burned = () => (calm.matches ? 1 : clamp((window.innerHeight * 0.78 - p.box.getBoundingClientRect().top) / (window.innerHeight * 0.62)));
  memo.m ??= burned();
  hand(p, (x, y, k, dx) => { push += dx * 9 * k; });
  return {
    resize: b.fit,
    frame(dt, wind = 0) {
      const { w, h } = b;
      memo.m += (burned() - memo.m) * (dt ? 1 - Math.exp(-dt * 7) : 1);
      const thick = clamp(Math.min(w * 0.078, h * 0.125), 22, 62);
      const L = Math.min(w * 0.7, 900);
      const half = (L / 2) * (1 - memo.m * (1 - LEFT));
      const cx = w / 2;
      const y = h - thick * 1.7;
      const fh = Math.min(thick * 3.2, y / 1.35);
      const reach = thick * 0.3;
      const top = y - thick * 0.16;
      const lean = clamp(wind * 1.5 + push, -1.4, 1.4);
      push *= 0.86;
      g.clearRect(0, 0, w, h);
      const ends = [[cx - half - reach, -1], [cx + half + reach, 1]];
      const r = Math.min(fh * 1.3, cx - L / 2 - reach + thick * 1.6, (h - top + fh * 0.36) * 0.975);
      halo(g, ends.map(([x]) => [x, top - fh * 0.36]), r, flames[0].t);
      // what has burned, and the stand
      g.fillStyle = 'rgba(255, 214, 120, .42)';
      g.fillRect(cx - L / 2, y + thick / 2 - 2, L, 2);
      g.fillStyle = '#fff';
      g.fillRect(cx - thick * 0.05, y + thick / 2, thick * 0.1, thick * 1.2);
      g.fillRect(cx - half, y - thick / 2, half * 2, thick);
      ends.forEach(([x, side], i) => {
        g.strokeStyle = '#fff';
        g.lineWidth = Math.max(2, thick * 0.055);
        g.beginPath();
        g.moveTo(x - side * reach, y);
        g.quadraticCurveTo(x, y, x, top);
        g.stroke();
        flames[i].step(dt, lean);
        flames[i].draw(g, x, top, fh);
      });
      const now = memo.m < 0.36 ? '2016' : memo.m < 0.8 ? '2017' : '2018';
      if (year && year.textContent !== now) {
        year.textContent = now;
        what.textContent = { 2016: '$1B convertible', 2017: '', 2018: 'Direct listing' }[now];
      }
    },
  };
}
