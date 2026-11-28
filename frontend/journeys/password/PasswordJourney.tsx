import { useState } from 'react';
import { PracticeButton, Step, type JourneyProps } from '../../practice/Step';
import { usePracticeSession } from '../../practice/usePracticeSession';
import { VerificationStep } from '../../practice/VerificationStep';
import { passwordFeedback, samplePassword } from './passwordExamples';
import { details } from './details';

export function PasswordJourney({ busy, setBusy, finish }: JourneyProps) {
  const [screen, setScreen] = useState<'password' | 'signin' | 'verify'>('password');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const session = usePracticeSession(setBusy);

  if (screen === 'password') {
    return (
      <Step
        journey={details.title}
        number={1}
        title="Make an example password"
        busy={busy}
        error={session.error}
      >
        <p>
          Make up a practice password or try three random words. Keep your real passwords private. The
          words generated here are for practice only.
        </p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!password.trim()) {
              session.setError('Enter an example password or try three random words first.');
              return;
            }
            void session.createAccount(password, () => {
              setPassword('');
              setVisible(false);
              setScreen('signin');
            });
          }}
        >
          <label htmlFor="password">Practice password</label>
          <input
            id="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            type={visible ? 'text' : 'password'}
            autoComplete="off"
            maxLength={120}
            aria-describedby="strength error"
          />
          <p id="strength" role="status">
            {passwordFeedback(password)}
          </p>
          <div className="actions">
            <PracticeButton onClick={() => setVisible(!visible)}>
              {visible ? 'Hide password' : 'Show password'}
            </PracticeButton>
            <PracticeButton
              onClick={() => {
                setPassword(samplePassword());
                setVisible(true);
              }}
            >
              Try three random words
            </PracticeButton>
            <button disabled={busy}>Practise signing in</button>
          </div>
        </form>
      </Step>
    );
  }

  if (screen === 'signin') {
    return (
      <Step
        journey={details.title}
        number={2}
        title="Sign in to your practice account"
        busy={busy}
        error={session.error}
      >
        <p>Type the example password you just made. The account name is filled in for you.</p>
        <label htmlFor="username">Practice username</label>
        <input id="username" readOnly value="practice-learner" />
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const value = String(new FormData(event.currentTarget).get('password') ?? '');
            void session.signIn(value, () => setScreen('verify'));
          }}
        >
          <label htmlFor="sign-password">Practice password</label>
          <input
            id="sign-password"
            name="password"
            type="password"
            autoComplete="off"
            maxLength={120}
            aria-invalid={!!session.error}
            aria-describedby="error"
          />
          <div className="actions">
            <button disabled={busy}>Sign in</button>
            <button
              type="button"
              className="secondary"
              disabled={busy}
              onClick={() => {
                session.reset();
                setScreen('password');
              }}
            >
              Reset example password
            </button>
          </div>
        </form>
      </Step>
    );
  }

  return (
    <VerificationStep
      journey={details.title}
      step={3}
      channel="text message"
      busy={busy}
      session={session}
      onVerified={() =>
        finish(
          4,
          'You signed in using a password and a second check. If a code arrives when you did not try to sign in, keep it private.',
        )
      }
    />
  );
}
