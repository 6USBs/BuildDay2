import { useEffect, useRef, useState } from 'react';
import { JourneyPicker } from './home/JourneyPicker';
import { journeys, type Journey } from './journeys';
import { JourneyReview } from './practice/JourneyReview';
import { TrustedContactsDialog } from './trust/TrustedContactsDialog';
import type { TrustedContact } from './trust/contacts';

export function App() {
  const [journey, setJourney] = useState<Journey | null>(null);
  const [review, setReview] = useState<{ step: number; feedback: string; evidence?: readonly string[] } | null>(null);
  const [completed, setCompleted] = useState<ReadonlySet<Journey>>(() => new Set());
  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [busy, setBusy] = useState(false);
  const launchButton = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!journey) launchButton.current?.focus();
  }, [journey]);

  function leave() {
    setReview(null);
    setJourney(null);
  }

  function completeJourney() {
    if (journey) setCompleted((previous) => new Set([...previous, journey]));
  }

  const current = journey ? journeys[journey] : null;
  const reflection = journey === 'bank' || journey === 'quiz' || journey === 'shopping'
    || journey === 'permissions' || journey === 'recovery' || journey === 'mfa'
    ? journeys[journey].reflection
    : undefined;

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="top">
        <div className="wrap bar">
          <button type="button" className="brand" disabled={busy} onClick={leave}>
            <span aria-hidden="true">✓</span> Secure Step
          </button>
          <TrustedContactsDialog contacts={contacts} onChange={setContacts} />
        </div>
      </header>
      <main id="main" className="wrap" tabIndex={-1}>
        <JourneyPicker
          hidden={!!journey}
          completed={completed}
          onStart={(id, button) => {
            launchButton.current = button;
            setJourney(id);
          }}
        />
        {current && (
          <section id="practice" aria-labelledby="step-title">
            <button type="button" className="secondary" disabled={busy} onClick={leave}>
              All journeys
            </button>
            {review ? (
              <JourneyReview
                title={current.title}
                takeaways={current.takeaways}
                reflection={reflection}
                {...review}
                onLeave={leave}
                onRestart={() => setReview(null)}
              />
            ) : (
              <current.Component
                contacts={contacts}
                busy={busy}
                setBusy={setBusy}
                onLeave={leave}
                onComplete={completeJourney}
                finish={(step, feedback, evidence) => {
                  setReview({ step, feedback, evidence });
                  completeJourney();
                }}
              />
            )}
          </section>
        )}
      </main>
    </>
  );
}
