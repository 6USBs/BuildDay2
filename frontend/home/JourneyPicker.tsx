import { useRef } from 'react';
import { journeys, type Journey } from '../journeys';
import { JourneyIcon } from './JourneyIcon';
import { LearningCheck } from './LearningCheck';
import { cardTitles, categories } from './journeyCatalog';
import './journeyPicker.css';

const callImage = new URL('../journeys/phone-call/images/incoming-call.svg?no-inline', import.meta.url)
  .href;
const emailImage = new URL('../journeys/bank-email/images/bank-envelope.svg?no-inline', import.meta.url)
  .href;

type Props = {
  hidden: boolean;
  completed: ReadonlySet<Journey>;
  onStart: (journey: Journey, button: HTMLButtonElement) => void;
};

export function JourneyPicker({ hidden, completed, onStart }: Props) {
  const help = useRef<HTMLDialogElement>(null);

  return (
    <section className="journey-picker" aria-labelledby="welcome" hidden={hidden}>
      <div className="welcome-hero">
        <div>
          <h1 id="welcome">Practise online tasks with confidence.</h1>
          <p>Try signing in, shopping online, and checking unexpected calls or emails.</p>
          <p className="welcome-reassurance">These are practice activities. Go at your own pace.</p>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <img className="welcome-art-call" src={callImage} alt="" width="160" height="108" />
          <img className="welcome-art-email" src={emailImage} alt="" width="160" height="108" />
        </div>
      </div>
      <aside className="journey-tools" aria-labelledby="practice-support">
        <div>
          <h2 id="practice-support">Practising with someone?</h2>
          <p>Find tips and a short confidence check to try together.</p>
        </div>
        <button type="button" className="secondary" onClick={() => help.current?.showModal()}>
          Practice tips
        </button>
      </aside>
      {categories.map(({ id: group, label, journeys: ids }) => (
        <section className="journey-group" key={group} aria-labelledby={group}>
          <h2 id={group}>{label}</h2>
          <ul className="journey-list" role="list">
            {ids.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  id={`journey-option-${id}`}
                  className="journey-option"
                  aria-label={cardTitles[id]}
                  aria-describedby={completed.has(id)
                    ? `journey-description-${id} journey-completed-${id}`
                    : `journey-description-${id}`}
                  onClick={(event) => onStart(id, event.currentTarget)}
                >
                  <JourneyIcon journey={id} />
                  <span className="journey-copy">
                    <strong>{cardTitles[id]}</strong>
                    <span className="journey-description" id={`journey-description-${id}`}>
                      {journeys[id].description}
                    </span>
                    {completed.has(id) && (
                      <span className="journey-completed" id={`journey-completed-${id}`}>
                        <span aria-hidden="true">✓</span> Completed this visit
                      </span>
                    )}
                  </span>
                  <span className="journey-arrow" aria-hidden="true">→</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <dialog ref={help} className="journey-help" aria-labelledby="journey-help-title">
        <h2 id="journey-help-title">Practising with someone?</h2>
        <p>
          <strong>
            {completed.size} of {Object.keys(journeys).length} journeys finished in this visit.
          </strong>
        </p>
        <ul>
          <li>Let the learner make each choice.</li>
          <li>Notice when they need a prompt.</li>
          <li>Ask what they’d do if a code arrived unexpectedly.</li>
        </ul>
        <LearningCheck />
        <details className="sample">
          <summary>What happens to practice data?</summary>
          <p>
            Use made-up details in the simulator. If live delivery is available, the send screen explains
            what is shared before you request a code.
          </p>
          <p>Trusted contacts, progress and check answers clear when you reload or close this tab.</p>
          <p>
            The server checks practice codes and Willow Shop passwords. Temporary practice records expire
            after 15 minutes.
          </p>
        </details>
        <button type="button" onClick={() => help.current?.close()}>
          Close
        </button>
      </dialog>
    </section>
  );
}
