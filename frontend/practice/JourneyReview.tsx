import { ConfidenceCheck } from './ConfidenceCheck';
import { PracticeButton, Step } from './Step';

type Props = {
  title: string;
  step: number;
  feedback: string;
  evidence?: readonly string[];
  takeaways: string[];
  reflection?: { practice: string; question: string; prompt: string };
  onLeave: () => void;
  onRestart: () => void;
};

export function JourneyReview({ title, step, feedback, evidence, takeaways, reflection, onLeave, onRestart }: Props) {
  return (
    <Step journey={title} number={step} title={reflection ? 'Well done!' : 'What to remember'}>
      <div className="feedback">
        <p>{feedback}</p>
      </div>
      {evidence && (
        <section className="sample">
          <h2>Clues in this email</h2>
          <ul>{evidence.map((clue) => <li key={clue}>{clue}</li>)}</ul>
        </section>
      )}
      {reflection && <h2>What to remember</h2>}
      <ul>
        {takeaways.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
      {reflection && (
        <>
          <h2>Something to practise again</h2>
          <p>{reflection.practice}</p>
          <ConfidenceCheck question={reflection.question} />
          <p>{reflection.prompt}</p>
        </>
      )}
      <div className="actions">
        <button type="button" onClick={onLeave}>
          Choose another journey
        </button>
        <PracticeButton onClick={onRestart}>Practise again</PracticeButton>
      </div>
    </Step>
  );
}
