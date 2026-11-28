import { useEffect, useRef, useState } from 'react';
import { PracticeButton } from '../practice/Step';
import './learningCheck.css';

const examples = [
  {
    message: 'A text says it’s from your friend Jo. It gives a new number and asks for a sign-in code.',
    choices: ['Call Jo on the number you already use.', 'Reply to the new number with the code.'],
    answer: 0,
  },
  {
    message: 'An email says it’s from Willow Shop. It says to use its link and enter a sign-in code.',
    choices: ['Open the link from the email.', 'Open the shop through the app you usually use.'],
    answer: 1,
  },
];

type Answer = { correct: boolean; confidence: string };

export function LearningCheck() {
  const [answers, setAnswers] = useState<Answer[]>([]);
  const example = examples[answers.length];
  const step = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (answers.length) step.current?.focus();
  }, [answers.length]);

  return (
    <details className="sample learning-check">
      <summary>Try a before-and-after check</summary>
      {example ? (
        <>
          <p ref={step} tabIndex={-1}>
            <strong>{answers.length ? 'After practice' : 'Before practice'}</strong>
          </p>
          {answers.length === 1 && <p>Try a journey first, then come back for this example.</p>}
          <p>{example.message}</p>
          <form
            key={answers.length}
            onSubmit={(event) => {
              event.preventDefault();
              const fields = new FormData(event.currentTarget);
              const choice = fields.get('learning-choice');
              const confidence = fields.get('learning-confidence');
              if (choice === null || typeof confidence !== 'string' || !confidence) return;
              setAnswers([...answers, { correct: Number(choice) === example.answer, confidence }]);
            }}
          >
            <fieldset>
              <legend>What would you do?</legend>
              {example.choices.map((choice, index) => (
                <label key={choice} className="learning-choice">
                  <input type="radio" name="learning-choice" value={index} required />
                  <span>{choice}</span>
                </label>
              ))}
            </fieldset>
            <label htmlFor="learning-confidence">How sure do you feel about your choice?</label>
            <select id="learning-confidence" name="learning-confidence" defaultValue="" required>
              <option value="" disabled>
                Choose how you feel
              </option>
              <option>Not sure yet</option>
              <option>A little sure</option>
              <option>Very sure</option>
            </select>
            <div className="actions">
              <button type="submit">Record my choice</button>
            </div>
          </form>
        </>
      ) : (
        <>
          <p ref={step} tabIndex={-1}>
            Both choices recorded for this visit.
          </p>
          <ul>
            {answers.map((answer, index) => (
              <li key={index}>
                {index ? 'After' : 'Before'} practice:{' '}
                {answer.correct ? 'Chose a trusted route' : 'Used the message’s route'}.{' '}
                {answer.confidence}.
              </li>
            ))}
          </ul>
          <p>If someone asks for a code unexpectedly, use a number or app you already know to check.</p>
          <PracticeButton onClick={() => setAnswers([])}>Clear my answers</PracticeButton>
        </>
      )}
    </details>
  );
}
