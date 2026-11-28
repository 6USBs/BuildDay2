import { useId } from 'react';
import './deliveryChoice.css';

const options = [
  'Not yet confident',
  'A little more confident',
  'Somewhat confident',
  'Very confident',
  'Ready to try it myself',
];

export function ConfidenceCheck({ question }: { question: string }) {
  const name = useId();

  return (
    <fieldset className="practice-options">
      <legend>{question}</legend>
      {options.map((option) => (
        <label key={option}>
          <input type="radio" name={name} value={option} />
          <span>{option}</span>
        </label>
      ))}
    </fieldset>
  );
}
