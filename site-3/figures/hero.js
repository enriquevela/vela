// The name: a sail cut to the curve of a loan. Its foot is the page that follows.

import { calm, tone } from '../stage.js';
import { belly, held, sail } from '../cloth.js';
import { growth, DEFAULT } from '../loan.js';
import { paintVela } from '../lettering.js';

const G = growth(DEFAULT.rate, DEFAULT.years);

export default function hero(p) {
  const s = sail(p, {
    cloth: { pin: held, rest: belly, shade: tone('--shade'), deep: tone('--deep'), cut: [0.655, 0.47], foot: 0.2 },
    full: true,
    art(g, w, h) {
      const wide = parseFloat(getComputedStyle(p.box).getPropertyValue('--wide')) || 1;
      const high = parseFloat(getComputedStyle(p.box).getPropertyValue('--high')) || 0.88;
      const head = p.box.offsetTop > 20 ? 14 : Math.max(40, h * (1 - high));
      paintVela(g, { x0: 0, w: w * wide, head, foot: h, G }, { seam: null, ink: tone('--ink'), cloth: '#ffffff' });
    },
    push: 1.1,
  });
  s.enter = () => {
    if (!p.memo.up && !calm.matches) s.cloth.gust = 1.6;
    p.memo.up = true;
  };
  return s;
}
