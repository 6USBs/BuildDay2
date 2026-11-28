import { Step } from '../../practice/Step';
import '../../practice/deliveryChoice.css';

const confidenceOptions = [
  'Not yet confident',
  'A little more confident',
  'Somewhat confident',
  'Very confident',
  'Ready to try it myself',
];

type Props = {
  title: string;
  takeaways: string[];
  guided: boolean;
  onLeave: () => void;
  onReplay: (guided: boolean) => void;
};

export function ShoppingReview({ title, takeaways, guided, onLeave, onReplay }: Props) {
  return (
    <Step journey={title} number={8} title="Well done!">
      <p>You’ve completed your practice shopping journey.</p>
      <h2>What you’ve learned</h2>
      <ul>
        <li>Creating a strong, unique password</li>
        <li>Verifying an email address and keeping unexpected codes private</li>
        <li>Creating an online shopping account and checking your order</li>
        <li>How two-step verification adds another check when signing in</li>
      </ul>
      <details className="sample">
        <summary>Password and sign-in tips to remember</summary>
        <ul>{takeaways.map((tip) => <li key={tip}>{tip}</li>)}</ul>
      </details>
      <h2>Something to practise again</h2>
      <p>Recognising suspicious delivery messages. If an unexpected message asks you to pay, open the shopping website directly and check your order there.</p>
      <fieldset className="practice-options">
        <legend>How confident do you now feel shopping online?</legend>
        {confidenceOptions.map((option) => (
          <label key={option}>
            <input type="radio" name="shopping-confidence" value={option} />
            <span>{option}</span>
          </label>
        ))}
      </fieldset>
      <p>Before you finish, say one thing you would do next time.</p>
      <div className="actions">
        <button type="button" onClick={onLeave}>Choose another journey</button>
        <button type="button" className="secondary" onClick={() => onReplay(guided)}>Practise again</button>
        {guided && <button type="button" className="secondary" onClick={() => onReplay(false)}>Try independently</button>}
      </div>
    </Step>
  );
}
