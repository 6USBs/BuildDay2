import { useRef } from 'react';
import { journeys, type Journey } from '../journeys';
import { JourneyIcon } from './JourneyIcon';
import { LearningCheck } from './LearningCheck';
import { cardTitles, categories, journeyOrder } from './journeyOrder';
import { TrustedContactsDialog } from '../trust/TrustedContactsDialog';
import type { TrustedContact } from '../trust/contacts';
import './journeyPicker.css';

type Props = {
  hidden: boolean;
  completed: ReadonlySet<Journey>;
  contacts: readonly TrustedContact[];
  onContactsChange: (contacts: TrustedContact[]) => void;
  onStart: (journey: Journey, button: HTMLButtonElement) => void;
};

export function JourneyPicker({ hidden, completed, contacts, onContactsChange, onStart }: Props) {
  const help = useRef<HTMLDialogElement>(null);
  const next = journeyOrder.find((id) => !completed.has(id));

  return (
    <section className="journey-picker" aria-labelledby="welcome" hidden={hidden}>
      <h1 id="welcome">Choose a journey</h1>
      <div className="journey-tools">
        <TrustedContactsDialog contacts={contacts} onChange={onContactsChange} />
        <button
          type="button"
          className="secondary journey-tool-button"
          onClick={() => help.current?.showModal()}
        >
          Practice tips
        </button>
      </div>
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
                    id={`journey-option-${id}`}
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
      <dialog ref={help} className="journey-help" aria-labelledby="journey-help-title">
        <h2 id="journey-help-title">Practising with someone?</h2>
        <p>
          <strong>
            {completed.size} of {journeyOrder.length} journeys finished in this visit.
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
          <p>Use made-up details. Calls, texts and emails stay inside Secure Steps.</p>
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
