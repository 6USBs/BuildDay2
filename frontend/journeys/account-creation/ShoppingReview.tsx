import { Step } from '../../practice/Step';
import { BasketSummary } from './PracticeBasket';
import { ConfidenceCheck } from '../../practice/ConfidenceCheck';

type Props = {
  title: string;
  takeaways: string[];
  guided: boolean;
  basket: string[];
  onLeave: () => void;
  onReplay: (guided: boolean) => void;
};

export function ShoppingReview({ title, takeaways, guided, basket, onLeave, onReplay }: Props) {
  return (
    <Step journey={title} number={8} title="Well done!">
      <p>You’ve completed your practice shopping journey.</p>
      <details className="sample">
        <summary>Practice receipt</summary>
        <BasketSummary basket={basket} />
        <p>No money was charged.</p>
      </details>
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
      <ConfidenceCheck question="How confident do you now feel shopping online?" />
      <p>Before you finish, say one thing you would do next time.</p>
      <div className="actions">
        <button type="button" onClick={onLeave}>Choose another journey</button>
        <button type="button" className="secondary" onClick={() => onReplay(guided)}>Practise again</button>
        {guided && <button type="button" className="secondary" onClick={() => onReplay(false)}>Try independently</button>}
      </div>
    </Step>
  );
}
