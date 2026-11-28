import { useState } from 'react';
import { PracticeButton, Step, type JourneyProps } from '../../practice/Step';
import { usePracticeSession } from '../../practice/usePracticeSession';
import { VerificationStep } from '../../practice/VerificationStep';
import { details } from './details';

export function BankEmailJourney({ busy, setBusy, finish }: JourneyProps) {
  const [screen, setScreen] = useState<'enrol' | 'verify' | 'inbox' | 'email' | 'login'>('enrol');
  const [bank, setBank] = useState('Alder Bank');
  const [timing, setTiming] = useState('Now');
  const session = usePracticeSession(setBusy);

  if (screen === 'enrol') {
    return (
      <Step
        journey={details.title}
        number={1}
        title="Set up a practice email"
        busy={busy}
        error={session.error}
      >
        <p>Use the example details below. You will open the message inside this demo.</p>
        <label htmlFor="bank">Fictional bank</label>
        <select id="bank" value={bank} onChange={(event) => setBank(event.target.value)}>
          <option>Alder Bank</option>
          <option>Fern Bank</option>
        </select>
        <label htmlFor="contact">Practice email address</label>
        <input id="contact" readOnly value="learner@example.invalid" />
        <label htmlFor="timing">When should the email arrive?</label>
        <select id="timing" value={timing} onChange={(event) => setTiming(event.target.value)}>
          <option>Now</option>
          <option>Tomorrow at 10:00</option>
        </select>
        <div className="actions">
          <button
            type="button"
            disabled={busy}
            onClick={() => void session.begin('bank', () => setScreen('verify'))}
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
        channel="email"
        busy={busy}
        session={session}
        onVerified={() => setScreen('inbox')}
      />
    );
  }

  if (screen === 'inbox') {
    const later = timing !== 'Now';
    return (
      <Step
        journey={details.title}
        number={3}
        title={later ? 'Your practice email is scheduled' : 'Your practice email is ready'}
      >
        <p>
          {later
            ? 'You chose tomorrow at 10:00. In this demo you can move straight to that time.'
            : 'Open the simulated inbox to read the message.'}
        </p>
        <button type="button" onClick={() => setScreen('email')}>
          {later ? 'Jump to tomorrow' : 'Open inbox'}
        </button>
      </Step>
    );
  }

  if (screen === 'email') {
    return (
      <Step journey={details.title} number={4} title="Read the practice email">
        <div className="sample">
          <p>
            <strong>From</strong> · {bank} &lt;alerts@account-check.example.invalid&gt;
          </p>
          <p>
            <strong>Subject</strong> · Your account will be locked today
          </p>
          <p>We noticed unusual activity. Sign in within 30 minutes to keep using your account.</p>
        </div>
        <p>What would you do?</p>
        <div className="actions">
          <button
            onClick={() =>
              finish(
                5,
                'You chose a trusted route to check your account. The message used urgency and came from an unfamiliar domain.',
              )
            }
          >
            Open my usual bank app
          </button>
          <PracticeButton onClick={() => setScreen('login')}>Follow the email link</PracticeButton>
        </div>
      </Step>
    );
  }

  return (
    <Step journey={details.title} number={5} title={`${bank} practice sign-in`}>
      <div className="sample">
        <p>
          <strong>Address shown</strong> · account-check.example.invalid
        </p>
      </div>
      <p>
        This pretend page is where the email link leads. Use the example details if you want to see what
        happens next.
      </p>
      <label htmlFor="example-user">Practice username</label>
      <input id="example-user" readOnly value="practice-learner" />
      <label htmlFor="example-password">Practice password</label>
      <input id="example-password" readOnly value="demo-only" />
      <div className="actions">
        <button
          onClick={() =>
            finish(
              6,
              'You noticed the unusual address before submitting. Open the bank through a trusted route.',
            )
          }
        >
          Leave and check separately
        </button>
        <PracticeButton
          onClick={() =>
            finish(
              6,
              'A scammer could capture details submitted to a lookalike page. This demo used fictional details and sent nothing.',
            )
          }
        >
          Submit example details
        </PracticeButton>
      </div>
    </Step>
  );
}
