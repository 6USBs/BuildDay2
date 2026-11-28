import { ConfidenceCheck } from './ConfidenceCheck';
import { PracticeButton, Step } from './Step';

type Props = {
  title: string;
  step: number;
  feedback: string;
  takeaways: string[];
  reflection?: { practice: string; question: string; prompt: string };
  next?: { title: string; open: () => void };
  onLeave: () => void;
  onRestart: () => void;
};

export function JourneyReview({ title, step, feedback, takeaways, reflection, next, onLeave, onRestart }: Props) {
  return (
    <Step journey={title} number={step} title={reflection ? 'Well done!' : 'What to remember'}>
      <div className="feedback">
        <p>{feedback}</p>
      </div>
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
        {next ? (
          <>
            <button type="button" onClick={next.open}>
              Next: {next.title}
            </button>
            <PracticeButton onClick={onLeave}>Choose another journey</PracticeButton>
          </>
        ) : (
          <button type="button" onClick={onLeave}>
            Choose another journey
          </button>
        )}
        <PracticeButton onClick={onRestart}>Practise again</PracticeButton>
      </div>
    </Step>
  );
}
