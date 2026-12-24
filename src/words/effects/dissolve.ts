import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Dissolve',
  summary: 'Burns away in patches',
  meaning: 'The object disappears in uneven patches, often with a glowing edge, instead of just vanishing.',
  ask: 'Add a dissolve: make it vanish in uneven patches with a glowing edge, not an even fade.',
  right: ['Uneven patches, not a straight line', 'A bright edge where it is vanishing'],
  wrong: ['The whole thing fading evenly (that is a fade)', 'Popping out in one frame'],
  searches:
    'vanish vanishes suddenly burn burning disintegrate vanish disappear fade teleport death ash thanos melt evaporate erosion',
  confusedWith: ['particles', 'star-ko', 'fade-to-black'],
  order: 40,
  picture: {
    kind: 'motion',
    background: '#33334a',
    loop: 2.6,
    still: 0.85,
    frames: [0.3, 0.75, 1.05, 1.35, 1.65],
    draw({ c, floor, clamp }, time, on) {
      floor(450);
      const cells = 15;
      const size = 17;
      const burning =
        time < 0.35
          ? 0
          : time < 1.75
            ? ((time - 0.35) / 1.4) * 1.15
            : time < 2.15
              ? 1.15
              : 1.15 * (1 - (time - 2.15) / 0.45);
      const gone = on ? burning : time > 1.2 && time < 2.3 ? 1.2 : 0;
      // Patchy, not random: slow waves decide roughly where, and speckle breaks up the edge.
      const holdsOut = (i: number, j: number) => {
        const waves = Math.sin(i * 1.3 + j * 0.7) + Math.sin(j * 1.1 - i * 0.6) + Math.sin((i + j) * 0.5);
        const speckle = Math.abs(Math.sin(i * 127.1 + j * 311.7) * 43758.5) % 1;
        return clamp(((waves + 3) / 6) * 0.75 + speckle * 0.25) * 0.9 + (1 - j / cells) * 0.12;
      };
      const [left, top] = [380 - (cells * size) / 2, 450 - cells * size];
      for (let i = 0; i < cells; i++)
        for (let j = 0; j < cells; j++) {
          const corner = (i < 1 || i > cells - 2) && (j < 1 || j > cells - 2);
          if (corner) continue;
          const left_ = holdsOut(i, j) - gone;
          if (left_ < 0) {
            const ash = -left_ / 0.16;
            if (!on || ash >= 1) continue;
            const small = size * (1 - ash) * 0.7;
            c.fillStyle = `rgba(255, 150, 60, ${1 - ash})`;
            c.fillRect(
              left + (i + 0.5) * size - small / 2 + Math.sin(i * 3 + j) * ash * 24,
              top + (j + 0.5) * size - small / 2 - ash * 95,
              small,
              small,
            );
            continue;
          }
          const eye = (i === 8 || i === 12) && j >= 5 && j <= 7;
          const hot = on && gone > 0;
          c.fillStyle =
            hot && left_ < 0.07 ? '#fff3c0' : hot && left_ < 0.15 ? '#ff8a2e' : eye ? '#17130f' : '#ffc93c';
          c.fillRect(left + i * size, top + j * size, size + 1.4, size + 1.4);
        }
    },
  },
});
