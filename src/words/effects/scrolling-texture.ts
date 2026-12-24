import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Scrolling texture',
  summary: 'Pattern slides, shape stays still',
  meaning:
    'The object does not move, but the picture painted on it slides steadily along. A cheap way to make energy, lava, waterfalls and conveyor belts look like they flow.',
  ask: 'Use a scrolling texture: keep the shape still and slide its pattern along it at a steady speed, seamlessly repeating. Layer two patterns at different speeds so the repeat is hard to spot.',
  right: ['The outline never moves', 'The pattern flows one way, with no jump'],
  wrong: [
    'A frozen surface',
    'A visible seam or jump when it repeats',
    'Flow bending around obstacles (that needs a flow map)',
  ],
  searches:
    'panning uv scroll moving texture energy flow waterfall lava conveyor belt force field sliding pattern flowing sword glow animate surface',
  confusedWith: ['flow-map', 'flipbook', 'tiling', 'conveyor-belt'],
  order: 63,
  picture: {
    kind: 'motion',
    background: '#0f5a5e',
    loop: 2.4,
    still: 0.5,
    frames: [0.1, 0.5, 0.9, 1.3, 1.7],
    draw({ c, arrow }, time, on) {
      const tile = 300;
      const [middle, half] = [232, 96];
      const shift = on ? (time / 2.4) * tile : 0;
      const pattern = () => {
        c.fillStyle = '#b3261e';
        c.fillRect(-1500, middle - half, 3800, half * 2);
        for (let n = -5; n < 8; n++) {
          const x = n * tile + shift;
          const flame = (from: number, y: number, long: number, thick: number, color: string) => {
            c.fillStyle = color;
            c.beginPath();
            c.moveTo(x + from, middle + y - thick);
            c.quadraticCurveTo(x + from + long * 0.55, middle + y - thick, x + from + long, middle + y);
            c.quadraticCurveTo(x + from + long * 0.55, middle + y + thick, x + from, middle + y + thick);
            c.quadraticCurveTo(x + from + long * 0.3, middle + y, x + from, middle + y - thick);
            c.fill();
          };
          flame(0, 0, 190, 78, '#ff7a1e');
          flame(18, 0, 120, 44, '#ffd54a');
          flame(165, -52, 110, 26, '#ff9d2e');
          flame(185, 48, 100, 30, '#ffb63a');
          c.fillStyle = '#ffffff';
          c.beginPath();
          c.arc(x + 226, middle - 2, 17, 0, 7);
          c.fill();
        }
      };
      // The whole strip, faintly, so you can see what slides behind the shape
      if (on) {
        c.save();
        c.globalAlpha = 0.26;
        pattern();
        c.restore();
      }
      const blade = () => {
        c.beginPath();
        c.moveTo(205, middle - 74);
        c.lineTo(600, middle - 74);
        c.lineTo(728, middle);
        c.lineTo(600, middle + 74);
        c.lineTo(205, middle + 74);
        c.closePath();
      };
      c.save();
      blade();
      c.clip();
      pattern();
      c.restore();
      blade();
      c.strokeStyle = '#f4fbff';
      c.lineWidth = 11;
      c.lineJoin = 'round';
      c.stroke();
      c.fillStyle = '#3c2114';
      c.beginPath();
      c.roundRect(30, middle - 26, 160, 52, 20);
      c.fill();
      c.fillStyle = '#e9b949';
      c.beginPath();
      c.roundRect(176, middle - 116, 40, 232, 16);
      c.fill();
      if (on)
        arrow(
          [
            [270, 420],
            [560, 420],
          ],
          20,
        );
    },
  },
});
