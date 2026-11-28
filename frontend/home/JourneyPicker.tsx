import { journeys, type Journey } from '../journeys';
import { JourneyIcon } from './JourneyIcon';

type Props = {
  hidden: boolean;
  onStart: (journey: Journey, button: HTMLButtonElement) => void;
};

export function JourneyPicker({ hidden, onStart }: Props) {
  return (
    <section aria-labelledby="welcome" hidden={hidden}>
      <div className="hero">
        <div>
          <h1 id="welcome">
            Build your
            {' '}
            online confidence.
          </h1>
          <p>
            Practise everyday online tasks at your own pace.
          </p>
          <a className="button" href="#journeys">
            Choose a journey <span aria-hidden="true">↓</span>
          </a>
        </div>
        <div className="art" aria-hidden="true">
          <div className="device">
            <div className="speaker"></div>
            <div className="check">✓</div>
            <div className="lines"></div>
          </div>
          <span className="spark one">✦</span>
          <span className="spark two">✦</span>
        </div>
      </div>
      <h2 id="journeys" tabIndex={-1}>
        Choose a practice journey
      </h2>
      <div className="cards">
        {(Object.keys(journeys) as Journey[]).map((id) => {
          const item = journeys[id];
          return (
            <article className="card" key={id}>
              <JourneyIcon journey={id} />
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <button
                className="secondary"
                aria-label={`Start practice: ${item.title}`}
                onClick={(event) => {
                  onStart(id, event.currentTarget);
                }}
              >
                Start practice
              </button>
            </article>
          );
        })}
      </div>
      <details className="help">
        <summary>Practising with someone?</summary>
        <p>
          Let them choose each answer. Ask what they would do next time.
        </p>
      </details>
    </section>
  );
}
