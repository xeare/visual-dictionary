import { Check, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { findWord } from '@/dictionary/dictionary';
import { referenceFile, referenceAddress, requestFor } from '@/dictionary/request';
import type { Word } from '@/dictionary/word';
import { cn } from '@/lib/utils';
import { drawReferenceSheet } from '@/pictures/reference-sheet';
import { CopyButton } from './CopyButton';
import { Picture } from './Picture';

interface Props {
  word: Word;
  onOpen: (id: string) => void;
  /** Picked to be asked for together with others. */
  isPicked: boolean;
  onPick: (id: string) => void;
}

function copyImage(word: Word) {
  const png = drawReferenceSheet(word).then(
    (sheet) =>
      new Promise<Blob>((resolve, reject) =>
        sheet.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new Error('The image could not be made'))),
          'image/png',
        ),
      ),
  );
  return navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);
}

export function Detail({ word, onOpen, isPicked, onPick }: Props) {
  const lookAlikes = word.confusedWith.map(findWord).filter((other) => other !== undefined);
  return (
    <article className="@container phone:px-3 space-y-4 px-5 py-4">
      <header className="space-y-1.5">
        <h2 className="phone:text-3xl text-4xl font-extrabold wrap-break-word">{word.name}</h2>
        <p className="text-lg text-pretty">{word.meaning}</p>
      </header>

      <div className="phone:landscape:grid-cols-2 grid gap-2 @min-[860px]:grid-cols-2">
        {[false, true].map((on) => (
          <figure
            key={String(on)}
            className={cn('relative overflow-hidden rounded-lg', on && 'ring-primary ring-4')}
          >
            <Picture
              word={word}
              on={on}
              plays
              className="phone:landscape:h-[60vh] h-[clamp(150px,calc((100vh-400px)/2),440px)] w-full @min-[860px]:h-[clamp(220px,calc(100vh-460px),760px)]"
            />
            <figcaption
              className={cn(
                'absolute top-0 left-0 rounded-br-lg px-3.5 py-1.5 text-xl font-extrabold',
                on ? 'bg-primary text-primary-foreground' : 'bg-black text-white',
              )}
            >
              {on ? `With ${word.name.toLowerCase()}` : 'Without'}
            </figcaption>
          </figure>
        ))}
      </div>

      <section className="bg-card space-y-3 rounded-lg border p-4">
        <p className="text-lg leading-snug font-semibold select-all">{word.ask}</p>
        {referenceAddress(word, location.href) && (
          <a
            href={referenceFile(word)}
            target="_blank"
            rel="noreferrer"
            className="text-primary inline-block font-semibold underline"
          >
            {word.id}.png
          </a>
        )}
        <div className="flex flex-wrap gap-2">
          <CopyButton
            size="lg"
            className="h-11 flex-1 text-base font-bold"
            copy={() => navigator.clipboard.writeText(requestFor(word, location.href))}
          >
            Copy with image
          </CopyButton>
          <CopyButton
            size="lg"
            variant="outline"
            className="h-11 flex-1 text-base font-semibold"
            copy={() => navigator.clipboard.writeText(word.ask)}
          >
            Copy text
          </CopyButton>
          <CopyButton
            size="lg"
            variant="outline"
            className="h-11 flex-1 text-base font-semibold"
            copy={() => copyImage(word)}
          >
            Copy image
          </CopyButton>
        </div>
        <Button
          size="lg"
          variant={isPicked ? 'default' : 'outline'}
          aria-pressed={isPicked}
          className="h-11 w-full text-base font-semibold"
          onClick={() => onPick(word.id)}
        >
          {isPicked ? <Check /> : <Plus />}
          Combine with other words
        </Button>
      </section>

      {(
        [
          ['right', "It's right when you see", Check],
          ['wrong', "It's wrong when you see", X],
        ] as const
      ).map(([kind, title, Icon]) => (
        <section key={kind}>
          <h3 className="mb-1 font-bold">{title}</h3>
          <ul className="space-y-1.5">
            {word[kind].map((sign) => (
              <li key={sign} className="flex gap-2">
                <Icon className="mt-1 size-4 shrink-0" />
                {sign}
              </li>
            ))}
          </ul>
        </section>
      ))}

      {lookAlikes.length > 0 && (
        <section>
          <h3 className="mb-1.5 font-bold">Easily confused with</h3>
          <div className="flex flex-wrap gap-2">
            {lookAlikes.map((other) => (
              <Button
                key={other.id}
                variant="outline"
                className="h-auto min-h-11 shrink text-left text-base whitespace-normal"
                onClick={() => onOpen(other.id)}
              >
                <span>
                  <b>{other.name}</b>: {other.summary.toLowerCase()}
                </span>
              </Button>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
