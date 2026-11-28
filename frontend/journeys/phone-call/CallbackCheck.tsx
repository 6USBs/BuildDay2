import { useState } from 'react';
import { PracticeButton, Step, type FinishJourney } from '../../practice/Step';
import type { TrustedContact } from '../../trust/contacts';
import { details } from './details';

type Props = {
  contact: TrustedContact;
  caller: string;
  saved: boolean;
  finish: FinishJourney;
};

export function CallbackCheck({ contact, caller, saved, finish }: Props) {
  const [error, setError] = useState('');

  return (
    <Step journey={details.title} number={5} title="Which number would you use?" error={error}>
      <p>You’ve hung up. Choose a number to check whether {contact.name} really called.</p>
      <div className="actions">
        <PracticeButton
          onClick={() =>
            setError('That number came from the unexpected call. Try the number you already know.')
          }
        >
          {caller} · Recent call
        </PracticeButton>
        <PracticeButton
          onClick={() =>
            finish(
              6,
              `You called ${contact.name} on the number you already knew. That gives you a separate way to check who called.`,
            )
          }
        >
          {contact.phone} · {saved ? 'Saved contact' : 'Usual number'}
        </PracticeButton>
      </div>
    </Step>
  );
}
