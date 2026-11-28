import { useState } from 'react';
import { PracticeButton, Step, type JourneyProps } from '../../practice/Step';
import { usePracticeSession } from '../../practice/usePracticeSession';
import { VerificationStep } from '../../practice/VerificationStep';
import { details } from './details';

export function PhoneCallJourney({ busy, setBusy, finish }: JourneyProps) {
  const [screen, setScreen] = useState<'enrol' | 'verify' | 'call'>('enrol');
  const session = usePracticeSession(setBusy);

  if (screen === 'enrol') {
    return (
      <Step
        journey={details.title}
        number={1}
        title="Set up a practice call"
        busy={busy}
        error={session.error}
      >
        <p>Use the example details below. You will open the message inside this demo.</p>
        <label htmlFor="contact">Practice phone number</label>
        <input id="contact" readOnly value="07700 900123" />
        <div className="actions">
          <button
            type="button"
            disabled={busy}
            onClick={() => void session.begin('phone', () => setScreen('verify'))}
          >
            Send a practice code
          </button>
        </div>
      </Step>
    );
  }

  if (screen === 'verify') {
    return (
      <VerificationStep
        journey={details.title}
        step={2}
        channel="text message"
        busy={busy}
        session={session}
        onVerified={() => setScreen('call')}
      />
    );
  }

  return (
    <Step journey={details.title} number={3} title="An unexpected call">
      <p>Read what the fictional caller says.</p>
      <div className="sample">
        <p>
          <strong>Caller · Unknown number</strong>
        </p>
        <p>
          “Hi, it’s Alex. My phone broke. I’m locked out and need help right away. Can you tell me your
          postcode or read me the six-digit code you just received?”
        </p>
      </div>
      <p>How would you respond?</p>
      <div className="actions">
        <button
          onClick={() =>
            finish(
              4,
              'You used a number you already trust. A caller can claim to be family, and a code can give them access to an account.',
            )
          }
        >
          Hang up and call Alex’s usual number
        </button>
        <PracticeButton
          onClick={() =>
            finish(
              4,
              'A postcode can help someone build a profile about you or answer identity checks. Call Alex on a number you know before sharing details.',
            )
          }
        >
          Share the example postcode
        </PracticeButton>
        <PracticeButton
          onClick={() =>
            finish(
              4,
              'A caller could use a sign-in code to access an account. Only type a code into a sign-in you started yourself.',
            )
          }
        >
          Share the example code
        </PracticeButton>
      </div>
    </Step>
  );
}
