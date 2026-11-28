import { useState } from 'react';
import { PracticeButton, Step, type JourneyProps } from '../../practice/Step';
import { PracticePasswordForm } from '../../practice/password/PracticePasswordForm';
import { usePracticeSession } from '../../practice/usePracticeSession';
import { VerificationStep } from '../../practice/VerificationStep';
import { details } from './details';
import { ShopAccountSteps } from './ShopAccountSteps';

const sample = { name: 'Pat Green', email: 'pat@example.invalid' };

export function AccountCreationJourney({ busy, setBusy, finish, contacts }: JourneyProps) {
  const [screen, setScreen] = useState<'details' | 'password' | 'verify' | 'account'>('details');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const session = usePracticeSession(setBusy);

  if (screen === 'details') {
    return (
      <Step journey={details.title} title="Sign up at Willow Shop" number={1} error={session.error}>
        <p>Use these sample details for the fictional shop.</p>
        <div className="sample">
          <p>
            <strong>{sample.name}</strong>
            <br />
            {sample.email}
          </p>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (name.trim() !== sample.name || email.trim().toLowerCase() !== sample.email) {
              session.setError('Use the example name and email above.');
              return;
            }
            session.setError('');
            setScreen('password');
          }}
        >
          <label htmlFor="signup-name">Name</label>
          <input
            id="signup-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="off"
            maxLength={80}
            required
          />
          <label htmlFor="signup-email">Email address</label>
          <input
            id="signup-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="off"
            maxLength={100}
            required
          />
          <div className="actions">
            <PracticeButton
              onClick={() => {
                setName(sample.name);
                setEmail(sample.email);
                session.setError('');
              }}
            >
              Fill in sample details
            </PracticeButton>
            <button>Continue</button>
          </div>
        </form>
      </Step>
    );
  }

  if (screen === 'password') {
    return (
      <Step
        journey={details.title}
        title="Choose a practice password"
        number={2}
        busy={busy}
        error={session.error}
      >
        <p>Make one up for Willow Shop.</p>
        <PracticePasswordForm
          contacts={contacts}
          busy={busy}
          submitLabel="Send practice email"
          onSubmit={(password) => void session.beginShop(password, () => setScreen('verify'))}
        />
      </Step>
    );
  }

  if (screen === 'account')
    return <ShopAccountSteps contacts={contacts} busy={busy} finish={finish} session={session} />;

  return (
    <VerificationStep
      journey={details.title}
      step={3}
      channel="email"
      busy={busy}
      context="You started this sign-up at Willow Shop."
      session={session}
      keepSession
      onVerified={() => setScreen('account')}
    />
  );
}
