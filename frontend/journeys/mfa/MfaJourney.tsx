import { useState } from 'react';
import type { PracticeAccount } from '../../practice/api';
import { PracticeButton, Step, type JourneyProps } from '../../practice/Step';
import { usePracticeSession } from '../../practice/usePracticeSession';
import { VerificationStep } from '../../practice/VerificationStep';
import { details } from './details';

export function MfaJourney({ busy, setBusy, finish }: JourneyProps) {
  const [screen, setScreen] = useState<'start' | 'sign-in' | 'verify' | 'success' | 'unexpected'>(
    'start',
  );
  const [account, setAccount] = useState<PracticeAccount | null>(null);
  const session = usePracticeSession(setBusy);

  function restart() {
    session.reset();
    setAccount(null);
    setScreen('start');
  }

  if (screen === 'start') {
    return (
      <Step
        journey={details.title}
        number={1}
        title="Start a practice sign-in"
        busy={busy}
        error={session.error}
      >
        <p>Use a password, then a code. This is called a second sign-in check, or MFA.</p>
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            void session.beginMfa((practiceAccount) => {
              setAccount(practiceAccount);
              setScreen('sign-in');
            })
          }
        >
          Open practice account
        </button>
      </Step>
    );
  }

  if (screen === 'sign-in' && account) {
    return (
      <Step
        journey={details.title}
        number={1}
        title="Sign in to the practice account"
        busy={busy}
        error={session.error}
      >
        <div className="sample">
          <p>
            Username <strong>{account.username}</strong>
          </p>
          <p>
            Practice password <strong>{account.password}</strong>
          </p>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const password = String(new FormData(event.currentTarget).get('password') ?? '');
            void session.signIn(password, () => {
              setAccount(null);
              setScreen('verify');
            });
          }}
        >
          <label htmlFor="mfa-password">Enter the practice password</label>
          <input
            id="mfa-password"
            name="password"
            type="password"
            autoComplete="off"
            maxLength={120}
            aria-invalid={!!session.error}
            aria-describedby="error"
            required
          />
          <div className="actions">
            <button disabled={busy}>Sign in</button>
            {session.error && (
              <button type="button" className="secondary" disabled={busy} onClick={restart}>
                Restart sign-in
              </button>
            )}
          </div>
        </form>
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
        context="You started this sign-in."
        session={session}
        onVerified={() => setScreen('success')}
      />
    );
  }

  if (screen === 'success') {
    return (
      <Step journey={details.title} number={3} title="You’re signed in">
        <div className="feedback">
          <p>You started the sign-in and entered the code on the same screen.</p>
        </div>
        <button type="button" onClick={() => setScreen('unexpected')}>
          Try the next situation
        </button>
      </Step>
    );
  }

  return (
    <Step journey={details.title} number={4} title="A code you didn’t ask for">
      <p>
        <strong>Later that day, a code arrives. You haven’t tried to sign in again.</strong>
      </p>
      <div className="sample">
        <p>
          <strong>Practice text message</strong>
        </p>
        <p>
          Your sign-in code is <strong>694217</strong>.
        </p>
      </div>
      <div className="sample">
        <p>
          <strong>Message from an unknown number</strong>
        </p>
        <p>“This is account support. Can you send me the code you just got?”</p>
      </div>
      <p>What would you do?</p>
      <div className="actions">
        <button
          type="button"
          onClick={() => finish(5, 'You kept the code private. You didn’t start this sign-in.')}
        >
          Keep the code private
        </button>
        <PracticeButton
          onClick={() =>
            finish(
              5,
              'Sharing the code could let someone into your account. You didn’t start this sign-in.',
            )
          }
        >
          Share the example code
        </PracticeButton>
      </div>
    </Step>
  );
}
