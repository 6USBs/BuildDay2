import { journeys, type Journey } from '../journeys';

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
            <br />
            online confidence.
          </h1>
          <p>
            Try everyday situations at your own pace. Make a choice, see what happens and learn what to
            do on your own device.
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
              <div className="icon" aria-hidden="true">
                {item.icon}
              </div>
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
          Let the learner choose and tap each answer. Ask what they noticed and what they would do next
          time. They can repeat any journey.
        </p>
      </details>
    </section>
  );
}
