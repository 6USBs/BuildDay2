import { useState } from 'react';
import { Step } from '../../practice/Step';

type Props = {
  journey: string;
  practiceEmail: string;
  busy: boolean;
  error: string;
  onSend: () => void;
};

export function EmailChoice({ journey, practiceEmail, busy, error, onSend }: Props) {
  const [method, setMethod] = useState<'practice' | 'own'>('practice');

  return (
    <Step journey={journey} number={5} title="Let’s verify your email address" busy={busy} error={error}>
      <p>Websites often ask you to confirm that you can open the email inbox you signed up with.</p>
      <fieldset className="shop-options" disabled={busy}>
        <legend>How would you like to practise?</legend>
        <label>
          <input type="radio" name="email-method" checked={method === 'practice'} onChange={() => setMethod('practice')} />
          <span><strong>Use a practice inbox</strong>Practise without sharing personal information.</span>
        </label>
        <label>
          <input type="radio" name="email-method" checked={method === 'own'} onChange={() => setMethod('own')} />
          <span><strong>Use my own email address</strong>Preview the option for receiving a training email in your own inbox.</span>
        </label>
      </fieldset>
      {method === 'practice' ? (
        <>
          <label htmlFor="verify-practice-email">Your practice email address</label>
          <input id="verify-practice-email" type="email" value={practiceEmail} readOnly />
          <p>We’ll put a verification message in your virtual inbox. No real email will be sent.</p>
          <button type="button" disabled={busy} onClick={onSend}>Send a practice email code</button>
        </>
      ) : (
        <div className="sample">
          <p><strong>Interactive design preview.</strong> Live email delivery is unavailable in this demo. Select the practice inbox to continue.</p>
        </div>
      )}
    </Step>
  );
}
