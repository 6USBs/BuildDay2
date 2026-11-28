import { useRef } from 'react';
import { journeys, type Journey } from '../journeys';
import { JourneyIcon } from './JourneyIcon';
import './journeyPicker.css';

const categories = [
  { label: 'Start here', journeys: ['phone', 'signup', 'mfa', 'bank'] },
  { label: 'Follow-ups', journeys: ['recovery', 'quiz', 'shopping', 'permissions'] },
] as const satisfies readonly { label: string; journeys: readonly Journey[] }[];

const journeyOrder: Journey[] = categories.flatMap((category): readonly Journey[] => category.journeys);

const cardTitles: Record<Journey, string> = {
  phone: 'Voice call',
  signup: 'Sign up',
  mfa: 'Sign-in code',
  bank: 'Urgent email',
  recovery: 'Reset password',
  quiz: 'Quiz privacy',
  shopping: 'Shopping scams',
  permissions: 'App permissions',
};

type Props = {
  hidden: boolean;
  completed: ReadonlySet<Journey>;
  onStart: (journey: Journey, button: HTMLButtonElement) => void;
};

export function JourneyPicker({ hidden, completed, onStart }: Props) {
  const help = useRef<HTMLDialogElement>(null);
  const next = journeyOrder.find((id) => !completed.has(id));

  return (
    <section className="journey-picker" aria-labelledby="welcome" hidden={hidden}>
      <h1 id="welcome">Choose a journey</h1>
      {categories.map(({ label, journeys: ids }, index) => (
        <section className="journey-group" key={label} aria-labelledby={`journey-group-${index}`}>
          <h2 id={`journey-group-${index}`}>{label}</h2>
          <ol className="journey-list" role="list" start={journeyOrder.indexOf(ids[0]) + 1}>
            {ids.map((id) => {
              const item = journeys[id];
              const status = completed.has(id) ? 'Done' : id === next ? 'Next' : null;
              return (
                <li key={id}>
                  <button
                    type="button"
                    className="journey-option"
                    data-next={status === 'Next' ? true : undefined}
                    aria-label={cardTitles[id]}
                    aria-describedby={`journey-description-${id} journey-status-${id}`}
                    onClick={(event) => onStart(id, event.currentTarget)}
                  >
                    <span className="journey-number" aria-hidden="true">
                      {journeyOrder.indexOf(id) + 1}
                    </span>
                    <JourneyIcon journey={id} />
                    <span className="journey-copy">
                      <strong>{cardTitles[id]}</strong>
                      <span className="journey-description" id={`journey-description-${id}`}>
                        {item.description}
                      </span>
                    </span>
                    <span className="journey-status" id={`journey-status-${id}`}>
                      {status ?? (
                        <span className="journey-arrow" aria-hidden="true">
                          →
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
      <button type="button" className="secondary journey-help-trigger" onClick={() => help.current?.showModal()}>
        Practising with someone?
      </button>
      <dialog ref={help} className="journey-help" aria-labelledby="journey-help-title">
        <h2 id="journey-help-title">Practising with someone?</h2>
        <p>Let them choose each answer. Ask what they would do next time.</p>
        <button type="button" onClick={() => help.current?.close()}>
          Close
        </button>
      </dialog>
    </section>
  );
}
