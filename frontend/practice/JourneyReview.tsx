import { PracticeButton, Step } from './Step';

type Props = {
  title: string;
  step: number;
  feedback: string;
  takeaways: string[];
  onLeave: () => void;
  onRestart: () => void;
};

export function JourneyReview({ title, step, feedback, takeaways, onLeave, onRestart }: Props) {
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
        <button type="button" onClick={onLeave}>
          Choose another journey
        </button>
        <PracticeButton onClick={onRestart}>Practise again</PracticeButton>
      </div>
    </Step>
  );
}
