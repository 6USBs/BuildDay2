import { useState } from 'react';
import { PracticeButton, Step, type JourneyProps } from '../../practice/Step';
import { PracticePasswordForm } from '../../practice/password/PracticePasswordForm';
import { PracticePasswordField } from '../../practice/password/PracticePasswordField';
import { VerificationStep } from '../../practice/VerificationStep';
import type { usePracticeSession } from '../../practice/usePracticeSession';
import { details } from './details';

type Props = Pick<JourneyProps, 'busy' | 'finish' | 'contacts'> & {
  session: ReturnType<typeof usePracticeSession>;
};

export function ShopAccountSteps({ busy, finish, contacts, session }: Props) {
  const [screen, setScreen] = useState<
    'created' | 'signin' | 'sms' | 'signed-in' | 'recovery' | 'reset-code' | 'new-password'
  >('created');
  const [password, setPassword] = useState('');

  function requestReset() {
    void session.shopRecover(() => {
      setPassword('');
      setScreen('reset-code');
    });
  }

  if (screen === 'created') {
    return (
      <Step journey={details.title} number={4} title="You created your practice account">
        <p>Your email is confirmed. Try signing back in to Willow Shop.</p>
        <div className="actions">
          <button type="button" onClick={() => setScreen('signin')}>
            Sign back in
          </button>
          <PracticeButton
            onClick={() => finish(5, 'You signed up at Willow Shop and confirmed the practice email.')}
          >
            Finish for now
          </PracticeButton>
        </div>
      </Step>
    );
  }

  if (screen === 'signin') {
    return (
      <Step
        journey={details.title}
        number={5}
        title="Willow Shop sign-in"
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
        step={resetting ? 9 : 6}
        channel={resetting ? 'email' : 'text message'}
        busy={busy}
        session={session}
        keepSession
        context={
          resetting
            ? 'You asked Willow Shop for this reset.'
            : 'You started this sign-in at Willow Shop.'
        }
        onVerified={() => setScreen(resetting ? 'new-password' : 'signed-in')}
      />
    );
  }

  if (screen === 'signed-in') {
    return (
      <Step
        journey={details.title}
        number={7}
        title="You’re back in Willow Shop"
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
            onClick={() => finish(8, 'You created an account and signed back in with a second check.')}
          >
            Finish for now
          </PracticeButton>
        </div>
      </Step>
    );
  }

  if (screen === 'recovery') {
    return (
      <Step
        journey={details.title}
        number={8}
        title="Willow Shop sign-in"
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
      number={10}
      title="Choose a new practice password"
      busy={busy}
      error={session.error}
    >
      <p>Make up a new password for the same Willow Shop account.</p>
      <PracticePasswordForm
        contacts={contacts}
        busy={busy}
        submitLabel="Reset password"
        onSubmit={(newPassword) =>
          void session.shopReset(newPassword, () =>
            finish(11, 'You reset the same practice account through Willow Shop’s own sign-in page.'),
          )
        }
      />
    </Step>
  );
}
