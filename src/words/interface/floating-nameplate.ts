import { defineWord } from '../../dictionary/word';
import { ink, enemyRed, rect, disc, write } from '../../pictures/sketch';

export default defineWord({
  name: 'Floating nameplate',
  summary: 'Name and health above the head',
  meaning:
    'A label hovers above each character with their name, and often a level and health bar. In a crowd you can tell who is who, and who is a friend.',
  ask: 'Add a floating nameplate: name, level and a thin health bar above each head, always facing the camera, colored for friend or enemy, fading with distance and never overlapping.',
  right: ['It stays above the right head while moving', 'Friends and enemies differ in color'],
  wrong: ['Names overlapping into an unreadable pile', 'Plates showing through walls'],
  searches:
    'name tag above player mmo username overhead label health bar world of warcraft multiplayer who is who',
  confusedWith: ['segmented-health-bar', 'floating-damage-numbers', 'team-colors'],
  order: 12,
  picture: {
    kind: 'motion',
    background: '#c9b6e4',
    loop: 4,
    still: 1,
    frames: [0.2, 1, 1.8, 2.6, 3.5],
    draw({ c, block }, time, on) {
      rect(c, -900, 420, 3000, 900, '#7d63a8');
      const people: [string, number, string, number, string][] = [
        ['Bramble', 12, '#ffc93c', 0.9, '#62e07c'],
        ['Ogrin', 30, enemyRed, 0.45, '#ff6a55'],
        ['Pip', 8, '#63b4ff', 0.7, '#62e07c'],
      ];
      for (const [i, [name, level, color, health, side]] of people.entries()) {
        const x = 140 + i * 240 + Math.sin(time * 1.57 + i * 2) * 12;
        const size = i === 1 ? 150 : 104;
        const y = 420 - Math.abs(Math.sin(time * 5 + i)) * 14;
        block(x, y, { size, color });
        if (!on) continue;
        const top = y - size - 50;
        write(c, name, x, top - 22, 38, side, { edge: true });
        rect(c, x - 78, top + 4, 156, 24, ink, 8);
        rect(c, x - 72, top + 10, 144 * health, 12, side, 4);
        disc(c, x - 92, top + 16, 25, ink);
        write(c, String(level), x - 92, top + 18, 26);
      }
    },
  },
});
