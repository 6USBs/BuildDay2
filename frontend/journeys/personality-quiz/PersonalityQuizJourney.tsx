import { PracticeButton, Step, type JourneyProps } from '../../practice/Step';
import { details } from './details';

export function PersonalityQuizJourney({ finish }: JourneyProps) {
  return (
    <Step journey={details.title} number={1} title="A quiz asks about your first pet">
      <div className="sample">
        <p>
          <strong>What kind of explorer are you?</strong>
        </p>
        <p>What was the name of your first pet? Use the example answer to see what happens.</p>
      </div>
      <label htmlFor="pet">Example answer</label>
      <input id="pet" readOnly value="Biscuit" />
      <p>How would you respond?</p>
      <div className="actions">
        <button
          onClick={() =>
            finish(
              2,
              'You kept an account recovery clue private. Think about where else you use the information a quiz asks for.',
            )
          }
        >
          Skip the question
        </button>
        <PracticeButton
          onClick={() =>
            finish(
              2,
              'A public answer about a pet could help someone guess an account recovery answer. This demo kept the example in this tab.',
            )
          }
        >
          Post the example answer
        </PracticeButton>
      </div>
    </Step>
  );
}
