import type { Word } from '../dictionary/word';
import { drawPicture } from './draw';

const sheetWidth = 1512;
const edge = 24;
const lineHeight = 29;
const meaningFont = '500 22px';
const labelHeight = 40;
const family = '"Figtree Variable", system-ui, sans-serif';

function wrapped(text: string, font: string, width: number): string[] {
  const c = document.createElement('canvas').getContext('2d')!;
  c.font = font;
  const lines = [''];
  for (const word of text.split(' ')) {
    const longer = `${lines.at(-1)} ${word}`.trim();
    if (c.measureText(longer).width > width) lines.push(word);
    else lines[lines.length - 1] = longer;
  }
  return lines;
}

/**
 * One still image that explains a word to an agent: the same thing without and with it. Anything
 * that moves becomes two film strips showing the same five moments, because agents that read
 * images generally see only the first frame of an animation.
 */
export async function drawReferenceSheet(word: Word): Promise<HTMLCanvasElement> {
  await Promise.all([document.fonts.load(`800 40px ${family}`), document.fonts.load(`500 22px ${family}`)]);
  const lines = wrapped(word.meaning, `${meaningFont} ${family}`, sheetWidth - edge * 2);
  const headerHeight = 83 + lines.length * lineHeight;
  const { frames } = word.picture;
  const across = frames?.length ?? 1;
  const gap = frames ? 8 : 16;
  const pictureWidth = Math.floor(
    (sheetWidth - edge * 2 - gap * (frames ? across - 1 : 1)) / (frames ? across : 2),
  );
  const pictureHeight = frames ? 236 : Math.round(pictureWidth * 0.82);
  const rowHeight = labelHeight + pictureHeight + 18;

  const sheet = document.createElement('canvas');
  sheet.width = sheetWidth;
  sheet.height = headerHeight + rowHeight * (frames ? 2 : 1) + 6;
  const c = sheet.getContext('2d')!;
  const write = (text: string, x: number, y: number, font: string, color: string, maxWidth?: number) => {
    c.font = `${font} ${family}`;
    c.fillStyle = color;
    c.fillText(text, x, y, maxWidth);
    return c.measureText(text).width;
  };
  c.fillStyle = '#fff';
  c.fillRect(0, 0, sheet.width, sheet.height);
  write(word.name, edge, 50, '800 40px', '#111');
  lines.forEach((line, i) => write(line, edge, 86 + i * lineHeight, meaningFont, '#111'));

  const picture = document.createElement('canvas');
  picture.width = pictureWidth;
  picture.height = pictureHeight;
  const place = (x: number, y: number, time: number, on: boolean) => {
    drawPicture(picture, word, { time, on });
    c.drawImage(picture, x, y);
  };
  const label = (x: number, y: number, on: boolean) => {
    const text = on ? `WITH ${word.name.toUpperCase()}` : 'WITHOUT';
    c.font = `800 24px ${family}`;
    const width = c.measureText(text).width + 24;
    c.fillStyle = on ? '#0b57d0' : '#111';
    c.fillRect(x, y, width, 34);
    write(text, x + 12, y + 26, '800 24px', '#fff');
    return width;
  };

  for (const [row, on] of [false, true].entries()) {
    if (!frames) {
      const x = edge + row * (pictureWidth + gap);
      label(x, headerHeight, on);
      place(x, headerHeight + labelHeight, word.picture.still, on);
      continue;
    }
    const y = headerHeight + row * rowHeight;
    const guides =
      word.picture.kind === 'motion'
        ? '; faint shapes, arrows and lines are guides, not part of the effect'
        : '';
    const note = on ? `same moments as above${guides}` : 'time runs left to right';
    write(note, edge + label(edge, y, on) + 14, y + 25, '500 20px', '#444');
    for (const [i, time] of frames.entries()) {
      const x = edge + i * (pictureWidth + gap);
      place(x, y + labelHeight, time, on);
      c.fillStyle = '#000c';
      c.fillRect(x, y + labelHeight, 34, 34);
      write(String(i + 1), x + 11, y + labelHeight + 25, '800 22px', '#fff');
    }
  }
  return sheet;
}
