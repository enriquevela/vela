// The club's flag. The mast is the edge of the screen.

import { sail } from '../cloth.js';
import { trace } from '../lettering.js';

const mark = new Image();
mark.src = new URL('../../img/club-mark-white.png', import.meta.url).href;
export const ready = mark.decode();

export default (p) => sail(p, {
  cloth: {
    grid: [56, 26], pin: (x) => Math.min(1, x * 1.6), wind: 0.8, view: [0.02, 0.3],
    rest: (x, y, t) => Math.pow(x, 1.15) * (0.15 * Math.sin(7.6 * x - 3.1 * t + 0.9 * y) + 0.045 * Math.sin(15 * x - 5.3 * t - 1.4 * y)),
    cut: [0.79, 0.5], shade: '#d2c6d3', deep: '#a08fa2', glow: [0.1, 0.03, 0.1],
  },
  art(g, w, h) {
    const a = h * 0.09;
    const tip = w * 0.975;
    g.fillStyle = '#450b47';
    g.beginPath();
    trace(g, [[-2, a], [tip, h / 2], [-2, h - a]]);
    g.fill();
    const x = w * 0.235;
    const room = (h - 2 * a) * (1 - x / tip);
    const mh = room * 0.74;
    const mw = (mh * mark.naturalWidth) / mark.naturalHeight;
    g.drawImage(mark, x - mw / 2, h / 2 - mh / 2, mw, mh);
  },
  push: 1.4,
});
