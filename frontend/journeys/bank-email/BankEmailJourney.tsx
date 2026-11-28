import { useState } from 'react';
import { PracticeButton, Step, type JourneyProps } from '../../practice/Step';
import { usePracticeSession } from '../../practice/usePracticeSession';
import { VerificationStep } from '../../practice/VerificationStep';
import { ScenarioCard } from '../../practice/ScenarioCard';
import { details } from './details';
import { CompareContact } from '../../trust/CompareContact';
import { exampleContacts } from '../../trust/contacts';

const sceneImage = new URL('./images/bank-envelope.svg?no-inline', import.meta.url).href;

const sender = 'alerts@account-check.example.invalid';

export function BankEmailJourney({ busy, setBusy, finish, contacts }: JourneyProps) {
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
        <p>Use the example details below.</p>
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
        {later && <p>Due tomorrow at 10:00.</p>}
        <button type="button" onClick={() => setScreen('email')}>
          {later ? 'Jump to tomorrow' : 'Open inbox'}
        </button>
      </Step>
    );
  }

  if (screen === 'email') {
    const saved = contacts.find(
      (contact) => contact.name.toLowerCase() === bank.toLowerCase() && contact.email,
    );
    const address = saved?.email ?? exampleContacts.find((contact) => contact.name === bank)?.email;

    return (
      <Step journey={details.title} number={4} title="Read the practice email">
        <ScenarioCard kind="email" image={sceneImage}>
          <p>
            <strong>Subject</strong> · Your account will be locked today
          </p>
          <p>
            <strong>From</strong> · {bank} &lt;{sender}&gt;
          </p>
          <p>We noticed unusual activity. Sign in within 30 minutes to keep using your account.</p>
        </ScenarioCard>
        {address && (
          <CompareContact
            name={bank}
            source={saved ? 'Saved contact' : 'Example contact'}
            incoming={sender}
            saved={address}
            channel="email"
          />
        )}
        <p>Look at the sender and what they ask you to do. How would you check?</p>
        <div className="actions">
          <button
            onClick={() =>
              finish(5, 'Your usual app is a safer way to check. The email tried to rush you.')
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
      <p>This is a pretend sign-in page.</p>
      <label htmlFor="example-user">Practice username</label>
      <input id="example-user" readOnly value="practice-learner" />
      <label htmlFor="example-password">Practice password</label>
      <input id="example-password" readOnly value="demo-only" />
      <div className="actions">
        <button onClick={() => finish(6, 'You spotted the unusual address before sharing details.')}>
          Leave and check separately
        </button>
        <PracticeButton onClick={() => finish(6, 'A fake sign-in page can steal your password.')}>
          Submit example details
        </PracticeButton>
      </div>
    </Step>
  );
}
