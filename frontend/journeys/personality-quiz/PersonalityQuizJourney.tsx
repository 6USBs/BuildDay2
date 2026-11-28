import { PracticeButton, Step, type JourneyProps } from '../../practice/Step';
import { details } from './details';

export function PersonalityQuizJourney({ finish }: JourneyProps) {
  return (
    <Step journey={details.title} number={1} title="A quiz asks about your first pet">
      <div className="sample">
        <p>
          <strong>What kind of explorer are you?</strong>
        </p>
        <p>What was the name of your first pet?</p>
      </div>
      <label htmlFor="pet">Example answer</label>
      <input id="pet" readOnly value="Biscuit" />
      <p>How would you respond?</p>
      <div className="actions">
        <button
          onClick={() =>
            finish(
              2,
              'Skipping keeps your private answer safe.',
            )
          }
        >
          Skip the question
        </button>
        <PracticeButton
          onClick={() =>
            finish(
              2,
              'A scammer could use a pet’s name to guess a password reset answer.',
            )
          }
        >
          Post the example answer
        </PracticeButton>
      </div>
    </Step>
  );
}
