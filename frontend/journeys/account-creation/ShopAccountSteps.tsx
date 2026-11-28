import { useState } from 'react';
import { PracticeButton, Step, type JourneyProps } from '../../practice/Step';
import { PracticePasswordForm } from '../../practice/password/PracticePasswordForm';
import { PracticePasswordField } from '../../practice/password/PracticePasswordField';
import { VerificationStep } from '../../practice/VerificationStep';
import type { usePracticeSession } from '../../practice/usePracticeSession';
import { details } from './details';

type Props = Pick<JourneyProps, 'busy' | 'contacts'> & {
  onExpired: () => void;
  onDone: (feedback: string) => void;
  guided: boolean;
  session: ReturnType<typeof usePracticeSession>;
};

export function ShopAccountSteps({ busy, contacts, session, onExpired, onDone, guided }: Props) {
  const [screen, setScreen] = useState<
    'signin' | 'sms' | 'signed-in' | 'recovery' | 'reset-code' | 'new-password'
  >('signin');
  const [password, setPassword] = useState('');

  function requestReset() {
    void session.shopRecover(() => {
      setPassword('');
      setScreen('reset-code');
    });
  }

  if (session.expired && screen !== 'sms' && screen !== 'reset-code') {
    return (
      <Step journey={details.title} number={8} title="Your practice account expired">
        <p>Choose a new practice password and verify the email again. Your basket is still here.</p>
        <button type="button" onClick={onExpired}>Restart account setup</button>
      </Step>
    );
  }

  if (screen === 'signin') {
    return (
      <Step
        journey={details.title}
        number={8}
        title="Practice Shop sign-in"
        busy={busy}
        error={session.error}
      >
        <p>Use the practice password you just made.</p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            void session.shopSignIn(password, () => {
              setPassword('');
              setScreen('sms');
            });
          }}
        >
          <PracticePasswordField
            id="shop-signin-password"
            label="Practice password"
            value={password}
            required
            aria-describedby="error"
            onChange={(event) => setPassword(event.target.value)}
          />
          <div className="actions">
            <button disabled={busy}>Sign in</button>
            <button type="button" className="secondary" disabled={busy} onClick={requestReset}>
              Forgot password?
            </button>
          </div>
        </form>
      </Step>
    );
  }

  if (screen === 'sms' || screen === 'reset-code') {
    const resetting = screen === 'reset-code';
    return (
      <VerificationStep
        journey={details.title}
        step={resetting ? 12 : 9}
        channel={resetting ? 'email' : 'text message'}
        guided={guided}
        emailSender={resetting ? 'Practice Shop' : undefined}
        emailPurpose={resetting ? 'reset' : undefined}
        busy={busy}
        session={session}
        keepSession
        onExpired={onExpired}
        context={
          resetting
            ? 'You asked Practice Shop for this reset.'
            : 'You started this sign-in at Practice Shop.'
        }
        onVerified={() => setScreen(resetting ? 'new-password' : 'signed-in')}
      />
    );
  }

  if (screen === 'signed-in') {
    return (
      <Step
        journey={details.title}
        number={10}
        title="You’re back in Practice Shop"
        busy={busy}
        error={session.error}
      >
        <p>
          You used a password and a second check. Try what happens if you forget the password next time.
        </p>
        <div className="actions">
          <button type="button" disabled={busy} onClick={() => setScreen('recovery')}>
            Open the sign-in page
          </button>
          <PracticeButton
            onClick={() => onDone('You created an account and signed back in with a second check.')}
          >
            Return to checkout
          </PracticeButton>
        </div>
      </Step>
    );
  }

  if (screen === 'recovery') {
    return (
      <Step
        journey={details.title}
        number={11}
        title="Practice Shop sign-in"
        busy={busy}
        error={session.error}
      >
        <p>You’ve forgotten your password. Ask for a reset from the shop’s own sign-in page.</p>
        <button type="button" disabled={busy} onClick={requestReset}>
          Forgot password?
        </button>
      </Step>
    );
  }

  return (
    <Step
      journey={details.title}
      number={13}
      title="Choose a new practice password"
      busy={busy}
      error={session.error}
    >
      <p>Make up a new password for the same Practice Shop account.</p>
      <PracticePasswordForm
        contacts={contacts}
        busy={busy}
        submitLabel="Reset password"
        onSubmit={(newPassword) =>
          void session.shopReset(newPassword, () =>
            onDone('You reset the same practice account through Practice Shop’s own sign-in page.'),
          )
        }
      />
    </Step>
  );
}
