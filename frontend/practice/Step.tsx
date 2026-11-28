import { useEffect, useRef, type ReactNode } from 'react';
import type { TrustedContact } from '../trust/contacts';

export type FinishJourney = (step: number, feedback: string) => void;

export type JourneyProps = {
  contacts: readonly TrustedContact[];
  busy: boolean;
  setBusy: (busy: boolean) => void;
  finish: FinishJourney;
  onLeave: () => void;
  onComplete: () => void;
};

type StepProps = {
  journey: string;
  number: number;
  title: string;
  children: ReactNode;
  busy?: boolean;
  error?: string;
  revision?: number;
};

export function Step({
  journey,
  number,
  title,
  children,
  busy = false,
  error = '',
  revision,
}: StepProps) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, [journey, number, title, revision]);

  return (
    <div className="panel" aria-busy={busy}>
      <p className="progress">
        Practice · {journey} · Step {number}
      </p>
      <h1 id="step-title" tabIndex={-1} ref={heading}>
        {title}
      </h1>
      {children}
      <p className="error" id="error" role="alert">
        {error}
      </p>
    </div>
  );
}

export function PracticeButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" className="secondary" onClick={onClick}>
      {children}
    </button>
  );
}
