import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Level of detail',
  summary: 'Simpler shapes the farther away',
  meaning:
    'Distant objects are swapped for versions with fewer triangles. You should not be able to tell, but the game runs much faster. The colors here only mark the versions.',
  ask: 'Add level of detail: swap each object for a simpler version as it gets smaller on screen, timed so the change is not noticeable.',
  right: ['Fewer triangles the farther away it is', 'The outline barely changes at each swap'],
  wrong: ['Shapes visibly popping as you walk', 'Simplified shapes seen up close'],
  searches:
    'lod popping pop in distance optimization triangles simplify mesh far away performance lag poly count',
  confusedWith: ['dithered-fade', 'billboard', 'low-poly', 'pop-in', 'texel-density'],
  order: 30,
  picture: {
    kind: 'motion',
    background: '#123a4a',
    loop: 6,
    still: 2.6,
    frames: [0.2, 1.2, 2.2, 3.1, 4.4],
    draw({ c, ease }, time, on) {
      const away = time < 4 ? ease(time / 4) : 1 - ease((time - 4.6) / 1.2);
      const balls: [x: number, y: number, radius: number][] = [];
      const steps = [0, 0.36, 0.68, 1];
      // Faint: the sizes it passes through
      for (const at of steps) balls.push([170 + at * 460, 300 - at * 130, 168 - at * 138]);
      const wire = (x: number, y: number, radius: number, detail: number, alpha: number) => {
        const [around, down] = [
          [22, 13],
          [12, 7],
          [8, 5],
          [5, 3],
        ][detail]!;
        const point = (i: number, j: number): [number, number, number] => {
          const [a, b] = [(i / around!) * Math.PI * 2 + 0.4, (j / down!) * Math.PI];
          const [px, py, pz] = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)];
          return [x + px * radius, y - (py * 0.95 - pz * 0.3) * radius, pz * 0.95 + py * 0.3];
        };
        c.globalAlpha = alpha;
        c.lineJoin = 'round';
        for (let j = 0; j < down!; j++)
          for (let i = 0; i < around!; i++) {
            const corners = [point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1)];
            const facing = corners.reduce((sum, corner) => sum + corner[2], 0) / 4;
            if (facing < 0) continue;
            c.beginPath();
            for (const [cx, cy] of corners) c.lineTo(cx, cy);
            c.lineTo(corners[0]![0], corners[0]![1]);
            c.fillStyle = `hsl(${on ? [42, 24, 350, 310][detail] : 42} 90% ${38 + facing * 24}%)`;
            c.fill();
            c.strokeStyle = '#17130f';
            c.lineWidth = Math.min(2.2, radius / 26);
            c.stroke();
            c.beginPath();
            c.moveTo(corners[0]![0], corners[0]![1]);
            c.lineTo(corners[2]![0], corners[2]![1]);
            c.stroke();
          }
        c.globalAlpha = 1;
      };
      const detailAt = (at: number) => (!on ? 0 : at < 0.2 ? 0 : at < 0.52 ? 1 : at < 0.84 ? 2 : 3);
      balls.forEach(([x, y, radius], i) => wire(x, y, radius, detailAt(steps[i]!), 0.22));
      wire(170 + away * 460, 300 - away * 130, 168 - away * 138, detailAt(away), 1);
    },
  },
});
