import { useEffect, useRef, useState } from 'react';
import { JourneyPicker } from './home/JourneyPicker';
import { journeys, type Journey } from './journeys';
import { JourneyReview } from './practice/JourneyReview';

export function App() {
  const [journey, setJourney] = useState<Journey | null>(null);
  const [review, setReview] = useState<{ step: number; feedback: string } | null>(null);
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

  const current = journey ? journeys[journey] : null;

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
                {...review}
                onLeave={leave}
                onRestart={() => setReview(null)}
              />
            ) : (
              <current.Component
                busy={busy}
                setBusy={setBusy}
                onLeave={leave}
                finish={(step, feedback) => setReview({ step, feedback })}
              />
            )}
          </section>
        )}
      </main>
    </>
  );
}
