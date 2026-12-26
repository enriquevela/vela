// Idealista: the flame on the candle that is still open.

import { board, clamp, hand } from '../stage.js';
import { Flame, halo } from '../flame.js';

export default function flame(p) {
  const b = board(p);
  const { g } = b;
  const f = new Flame(1);
  let push = 0;
  hand(p, (x, y, k, dx) => { push += dx * 5 * k; });
  return {
    resize: b.fit,
    frame(dt, wind = 0) {
      f.step(dt, clamp(wind * 1.5 + push, -1.4, 1.4));
      push *= 0.86;
      const r = b.w / 2;
      const h = r / 1.62;
      g.clearRect(0, 0, b.w, b.h);
      halo(g, [[r, r]], r * 0.97, f.t);
      f.draw(g, r, r + h * 0.36, h);
    },
  };
}
