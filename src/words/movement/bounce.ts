import { defineWord } from '../../dictionary/word';

const [ground, fallTime, dropHeight, keeps] = [400, 0.36, 290, 0.42];

/** Height above the ground of something dropped, losing energy with every hit. */
function heightAt(time: number, bounces: boolean) {
  if (time < 0) return dropHeight;
  if (time < fallTime) return dropHeight * (1 - (time / fallTime) ** 2);
  if (!bounces) return 0;
  let since = time - fallTime;
  for (let height = dropHeight * keeps; height > 2; height *= keeps) {
    const half = fallTime * Math.sqrt(height / dropHeight);
    if (since < half * 2) return height * (1 - ((since - half) / half) ** 2);
    since -= half * 2;
  }
  return 0;
}

export default defineWord({
  name: 'Bounce',
  summary: 'Hits the target and rebounds',
  meaning:
    'It reaches the target, springs back off it, and lands again in smaller and smaller hops until it rests.',
  ask: 'Add a bounce: when it reaches the target, rebound off it in two or three hops, each clearly smaller and quicker than the last.',
  right: ['Never goes past the target', 'Every hop is smaller and quicker'],
  wrong: ['Going past the target and coming back (that is overshoot)', 'Hops that are all the same size'],
  searches: 'bouncy bounces ball rebound hop hopping drop falling land lands playful cartoon coin loot stiff',
  confusedWith: [
    'overshoot',
    'squash-and-stretch',
    'arcs',
    'ease-out',
    'bobbing',
    'ground-bounce',
    'bounce-pad',
    'ricochet',
  ],
  order: 35,
  picture: {
    kind: 'motion',
    background: '#b0581a',
    loop: 2.6,
    still: 1.02,
    frames: [0.4, 0.66, 0.89, 1.12, 1.9],
    draw({ c, block, floor, clamp }, time, on) {
      floor(ground);
      // Its height over time, drawn left to right
      c.strokeStyle = '#fff';
      c.lineWidth = 9;
      c.lineJoin = c.lineCap = 'round';
      c.beginPath();
      for (let i = 0; i <= 200; i++) c.lineTo(60 + i * 2.2, ground - heightAt((i / 200) * 1.7, on));
      c.stroke();
      if (on) block(610, ground - dropHeight * keeps, { alpha: 0.3 });
      const back = clamp((time - 2.3) / 0.25);
      block(610, ground - (heightAt(time - 0.3, on) * (1 - back) + dropHeight * back));
    },
  },
});
