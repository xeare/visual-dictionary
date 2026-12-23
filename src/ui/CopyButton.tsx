import { useEffect, useState, type ComponentProps } from 'react';
import { Button } from '@/components/ui/button';

type Props = Omit<ComponentProps<typeof Button>, 'onClick' | 'children'> & {
  children: string;
  copy: () => Promise<void>;
};

/** Runs a copy and says how it went, on the button itself. */
export function CopyButton({ copy, children, ...props }: Props) {
  const [outcome, setOutcome] = useState<'Copied' | 'Could not copy'>();
  useEffect(() => {
    if (!outcome) return;
    const timer = setTimeout(() => setOutcome(undefined), 1500);
    return () => clearTimeout(timer);
  }, [outcome]);
  return (
    <Button
      {...props}
      onClick={(event) => {
        event.stopPropagation();
        copy().then(
          () => setOutcome('Copied'),
          () => setOutcome('Could not copy'),
        );
      }}
    >
      {outcome ?? children}
    </Button>
  );
}
