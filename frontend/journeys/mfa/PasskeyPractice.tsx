import { useState } from 'react';
import { PracticeButton } from '../../practice/Step';

export function PasskeyPractice() {
  const [feedback, setFeedback] = useState('');

  return (
    <details className="sample">
      <summary>Try a practice passkey</summary>
      <p>
        Some services let you sign in with a passkey. You unlock your own device to confirm it’s you.
      </p>
      <p>
        <strong>You opened the service yourself. What do you do next?</strong>
      </p>
      <div className="actions">
        <PracticeButton
          onClick={() =>
            setFeedback('That’s right. Your device uses its usual face check, fingerprint or PIN.')
          }
        >
          Use my device’s usual unlock
        </PracticeButton>
        <PracticeButton
          onClick={() =>
            setFeedback('Keep your PIN private. A passkey check happens on your own device.')
          }
        >
          Send my PIN to support
        </PracticeButton>
      </div>
      <p role="status">{feedback}</p>
    </details>
  );
}
