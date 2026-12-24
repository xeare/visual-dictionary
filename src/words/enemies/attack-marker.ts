import { defineWord } from '../../dictionary/word';
import { blendStance, drawBurst, drawFighter, scatter, stances } from '../../pictures/fight';
import type { Pen } from '../../pictures/picture';

const [appears, falls, lands, lifts, gone] = [0.2, 1.38, 1.7, 2.2, 2.6];
const [spotX, spotY] = [300, 392];

/** The fist of something far too big to fit in the picture, with its knuckles at `bottom`. */
function drawFist({ c }: Pen, spot: number, floor: number) {
  const [x, bottom] = [0, 0];
  c.save();
  c.translate(spot, floor);
  c.scale(1.4, 1.25);
  c.fillStyle = '#8a3fa3';
  c.fillRect(x - 62, bottom - 900, 124, 800);
  c.fillStyle = '#5a2470';
  c.fillRect(x - 78, bottom - 206, 156, 40);
  c.fillStyle = '#b557ce';
  c.beginPath();
  c.roundRect(x - 122, bottom - 172, 244, 146, 44);
  c.fill();
  c.fillStyle = '#c86be0';
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.roundRect(x - 122 + i * 61, bottom - 92, 58, 92, 24);
    c.fill();
  }
  c.beginPath();
  c.roundRect(x - 96, bottom - 122, 150, 48, 24);
  c.fill();
  c.restore();
}

export default defineWord({
  name: 'Attack marker',
  summary: 'Floor shows where it will hit',
  meaning:
    'A bright shape on the floor that shows exactly where a blow is about to land and how soon. The player gets a fair chance to step out of it.',
  ask: 'Add attack markers: before a heavy blow, show its exact area on the floor for 1 to 2 seconds, filling up until it lands. Never hit anything outside the shape.',
  right: [
    'The shape matches the area that gets hit',
    'It fills up, so you can see how much time is left',
    'Enough time to walk out',
  ],
  wrong: [
    'A big hit with no warning',
    'A blow that also hurts outside the shape',
    'A mark where an enemy will appear (that is a spawn warning)',
  ],
  searches:
    'aoe marker telegraph danger zone red circle on the ground orange floor indicator where attack will land warning unfair hit from nowhere boss slam get out of the fire dodge',
  confusedWith: [
    'spawn-warning',
    'anticipation',
    'vision-cone',
    'movement-range-tiles',
    'range-circle',
    'splash-damage',
  ],
  order: 10,
  picture: {
    kind: 'motion',
    background: '#4a6428',
    loop: 3.2,
    still: 1.62,
    frames: [0.35, 0.95, 1.62, 1.76, 2.5],
    draw(pen, time, on) {
      const { c, clamp, ease, mix } = pen;
      const shake = time > lands ? 12 * Math.exp(-9 * (time - lands)) * Math.sin(time * 90) : 0;
      c.translate(0, shake);
      // A tilted floor: lines that meet far away
      c.fillStyle = '#26381a';
      c.fillRect(-900, -900, 3000, 1080);
      c.strokeStyle = '#ffffff16';
      c.lineWidth = 4;
      c.beginPath();
      for (let i = -9; i <= 9; i++) {
        c.moveTo(380 + i * 70, 180);
        c.lineTo(380 + i * 260, 700);
      }
      for (const y of [206, 244, 300, 382, 500]) {
        c.moveTo(-900, y);
        c.lineTo(1700, y);
      }
      c.stroke();
      const oval = (size: number) => {
        c.beginPath();
        c.ellipse(spotX, spotY, 200 * size, 92 * size, 0, 0, 7);
      };
      if (on && time > appears && time < lands) {
        const filled = (time - appears) / (lands - appears);
        const pop = ease((time - appears) / 0.12);
        c.fillStyle = '#ff5a1f66';
        oval(pop);
        c.fill();
        c.fillStyle = '#ff6a1f';
        oval(filled);
        c.fill();
        c.strokeStyle = '#ffd23c';
        c.lineWidth = 11;
        oval(pop);
        c.stroke();
      }
      if (time > lands) {
        c.fillStyle = `rgba(20, 28, 12, ${0.6 * clamp((3.15 - time) / 0.5)})`;
        oval(0.86);
        c.fill();
      }
      // With a marker the player walks out in time; without one they just stand there
      const out = on ? ease((time - 0.6) / 0.7) - ease((time - 2.55) / 0.6) : 0;
      const moving = on && ((time > 0.6 && time < 1.3) || (time > 2.55 && time < 3.15));
      const x = mix(spotX, 612, out);
      const stride = Math.sin(x / 26);
      const run = {
        ...stances.run,
        feet: [
          [58 * stride, 20 * clamp(-Math.cos(x / 26))],
          [-58 * stride, 20 * clamp(Math.cos(x / 26))],
        ] as [[number, number], [number, number]],
      };
      const facing = time > 0.6 && time < 1.3 && on ? 1 : -1;
      const flat = !on && time > lands ? 1 - ease((time - 2.75) / 0.3) : 0;
      const fighter = () => {
        c.save();
        c.translate(x, spotY + 14);
        c.fillStyle = '#0004';
        c.beginPath();
        c.ellipse(0, 0, 50, 15, 0, 0, 7);
        c.fill();
        c.scale(1 + flat * 0.6, 1 - flat * 0.74);
        drawFighter(pen, 0, 0, moving ? run : blendStance(stances.guard, stances.block, out), {
          size: 0.74,
          facing,
          sword: 0,
          hurt: flat > 0,
        });
        c.restore();
      };
      const drop = clamp((time - falls) / (lands - falls)) ** 2;
      const lift = ease((time - lifts) / (gone - lifts));
      const bottom = mix(mix(-60, spotY + 46, drop), -60, lift);
      const since = time - lands;
      if (since > 0 && since < 0.13) drawBurst(pen, spotX, spotY, 330, '#fff6d0', 13);
      fighter();
      drawFist(pen, spotX, bottom);
      if (since > 0 && since < 0.7)
        for (let i = 0; i < 16; i++) {
          const way = (i / 16) * Math.PI * 2;
          const far = 0.75 + 0.45 * ease(since / 0.5) * (0.7 + 0.5 * scatter(i));
          c.fillStyle = '#d9d2a8';
          c.beginPath();
          c.arc(
            spotX + Math.cos(way) * 200 * far,
            spotY + 10 + Math.sin(way) * 92 * far - 26 * ease(since / 0.5),
            26 * (0.6 + 0.6 * scatter(i + 40)) * (1 - since / 0.7),
            0,
            7,
          );
          c.fill();
        }
    },
  },
});
