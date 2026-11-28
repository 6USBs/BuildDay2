import { useEffect, useRef, useState } from 'react';
import { JourneyPicker } from './home/JourneyPicker';
import { cardTitles, journeyOrder } from './home/journeyOrder';
import { journeys, type Journey } from './journeys';
import { JourneyReview } from './practice/JourneyReview';
import type { TrustedContact } from './trust/contacts';

export function App() {
  const [journey, setJourney] = useState<Journey | null>(null);
  const [review, setReview] = useState<{ step: number; feedback: string } | null>(null);
  const [completed, setCompleted] = useState<ReadonlySet<Journey>>(() => new Set());
  const [contacts, setContacts] = useState<TrustedContact[]>([]);
  const [large, setLarge] = useState(false);
  const [busy, setBusy] = useState(false);
  const launchButton = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!journey) launchButton.current?.focus();
  }, [journey]);

  useEffect(() => {
    document.documentElement.classList.toggle('large', large);
  }, [large]);

  function leave() {
    setReview(null);
    setJourney(null);
  }

  function completeJourney() {
    if (journey) setCompleted((previous) => new Set([...previous, journey]));
  }

  const current = journey ? journeys[journey] : null;
  const next = journeyOrder.find((id) => !completed.has(id));

  function openNext(id: Journey) {
    launchButton.current = document.querySelector<HTMLButtonElement>(`#journey-option-${id}`);
    setReview(null);
    setJourney(id);
  }

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="top">
        <div className="wrap bar">
          <button type="button" className="brand" disabled={busy} onClick={leave}>
            <span aria-hidden="true">✓</span> Safe Steps
          </button>
          <button type="button" className="secondary" onClick={() => setLarge((enabled) => !enabled)}>
            {large ? 'Smaller text' : 'Larger text'}
          </button>
        </div>
      </header>
      <main id="main" className="wrap" tabIndex={-1}>
        <JourneyPicker
          hidden={!!journey}
          completed={completed}
          contacts={contacts}
          onContactsChange={setContacts}
          onStart={(id, button) => {
            launchButton.current = button;
            setJourney(id);
          }}
        />
        {current && (
          <section id="practice" aria-labelledby="step-title">
            <button type="button" className="secondary" disabled={busy} onClick={leave}>
              ← All journeys
            </button>
            {review ? (
              <JourneyReview
                title={current.title}
                takeaways={current.takeaways}
                reflection={journey === 'bank' || journey === 'quiz' ? journeys[journey].reflection : undefined}
                {...review}
                next={next ? { title: cardTitles[next], open: () => openNext(next) } : undefined}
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
                finish={(step, feedback) => {
                  setReview({ step, feedback });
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
