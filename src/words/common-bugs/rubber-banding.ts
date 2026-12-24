import { defineWord } from '../../dictionary/word';
import { rect, line, shape } from '../../pictures/sketch';

export default defineWord({
  name: 'Rubber-banding',
  summary: 'You get yanked back while running',
  meaning:
    'In an online game your screen runs ahead of the server. When the server disagrees about where you are, you are pulled back to its version, as if tied to an elastic band.',
  ask: 'Fix the rubber-banding: predict movement locally with the same rules as the server, replay recent inputs after each correction, and blend small errors over about 100 ms. The "with" picture shows the problem.',
  right: ['After the fix, running feels steady even with a delay', 'Small corrections are invisible'],
  wrong: ['Sudden jumps backward every second', 'Uneven little hops all the time (that is jitter)'],
  searches:
    'lag teleport back multiplayer latency ping pulled back server correction netcode desync snap back online stutter',
  confusedWith: ['jitter', 'smoothing', 'ghosting'],
  order: 110,
  picture: {
    kind: 'motion',
    background: '#f0a08a',
    loop: 4,
    still: 1.36,
    frames: [0.5, 1.2, 1.4, 2.4, 2.6],
    draw({ c, block, floor, ease, mix }, time, on) {
      floor(420);
      for (let i = 0; i < 14; i++) rect(c, i * 80 - 60, 446, 44, 14, '#ffffff50', 6);
      const server = (t: number) => 90 + t * 120;
      const seen = (t: number) => {
        if (!on) return 90 + t * 150;
        const since = t % 1.25;
        const round = t - since;
        const ahead = server(round) + since * 270;
        const pull = ease((since - 1.12) / 0.13);
        return mix(ahead, server(t), pull);
      };
      const x = seen(time);
      if (on) {
        const since = time % 1.25;
        const cornerX = seen(time - since + 1.11);
        block(server(time), 420, { size: 86, alpha: 0.3, color: '#ffffff' });
        if (since > 1.1 || (since < 0.35 && time > 1)) {
          const from = since > 1.1 ? cornerX : seen(time - since - 0.14);
          line(
            c,
            [
              [server(time) + 30, 280],
              [(server(time) + from) / 2, 262],
              [from, 280],
            ],
            10,
            '#fff',
          );
          shape(
            c,
            [
              [server(time) - 6, 280],
              [server(time) + 34, 256],
              [server(time) + 34, 304],
            ],
            '#fff',
          );
          block(from, 420, { size: 86, alpha: 0.3 });
        }
      }
      block(x, 420, { size: 86, lean: on && time % 1.25 > 1.12 ? 0.3 : -0.08 });
    },
  },
});
