import { PracticeButton, Step } from './Step';

type Props = {
  title: string;
  step: number;
  feedback: string;
  takeaways: string[];
  next?: { title: string; open: () => void };
  onLeave: () => void;
  onRestart: () => void;
};

export function JourneyReview({ title, step, feedback, takeaways, next, onLeave, onRestart }: Props) {
  return (
    <Step journey={title} number={step} title="What to remember">
      <div className="feedback">
        <p>{feedback}</p>
      </div>
      <ul>
        {takeaways.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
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
