import { useState, type ReactNode } from 'react';
import { PasswordCoach } from '../../practice/PasswordCoach';
import { PracticeButton, Step, type JourneyProps } from '../../practice/Step';
import { usePracticeSession } from '../../practice/usePracticeSession';
import { VerificationStep } from '../../practice/VerificationStep';
import { details } from './details';
import '../account-creation/shop.css';
import '../../practice/practiceInbox.css';

const practiceEmail = 'pat@example.invalid';

type Screen = 'sign-in' | 'request' | 'verify' | 'password' | 'try-password' | 'success' | 'unexpected' | 'account-check';

function RecoveryHint({ guided, children }: { guided: boolean; children: ReactNode }) {
  return guided ? <p>{children}</p> : (
    <details className="sample"><summary>Show a hint</summary><p>{children}</p></details>
  );
}

export function AccountRecoveryJourney({ busy, setBusy, finish }: JourneyProps) {
  const [screen, setScreen] = useState<Screen>('sign-in');
  const [guided, setGuided] = useState(true);
  const [newPassword, setNewPassword] = useState('');
  const session = usePracticeSession(setBusy);
  const title = details.title;

  function finishRecovery(feedback: string) {
    setNewPassword('');
    finish(8, feedback);
  }

  function renderScreen() {
    switch (screen) {
      case 'sign-in':
        return (
          <Step journey={title} title="Sign in to Practice Shop" number={1}>
            <label htmlFor="recovery-email">Email address</label>
            <input id="recovery-email" value={practiceEmail} readOnly />
            <p>You’ve forgotten the password for this example account.</p>
            <div className="actions" role="group" aria-label="How would you like to practise?">
              <button type="button" className={guided ? undefined : 'secondary'} aria-pressed={guided}
                onClick={() => setGuided(true)}>Guided</button>
              <button type="button" className={guided ? 'secondary' : undefined} aria-pressed={!guided}
                onClick={() => setGuided(false)}>Independent</button>
            </div>
            <RecoveryHint guided={guided}>Start from the shop’s own sign-in page and look for the password reset option.</RecoveryHint>
            <button type="button" onClick={() => setScreen('request')}>Forgot password?</button>
          </Step>
        );
      case 'request':
        return (
          <Step journey={title} title="Request a password reset" number={2} busy={busy} error={session.error}>
            <p className="sample">Practice inbox <strong>{practiceEmail}</strong></p>
            <RecoveryHint guided={guided}>The reset message will appear in the practice inbox. Use it because you requested it here.</RecoveryHint>
            <button type="button" disabled={busy} onClick={() => void session.begin('recovery', () => setScreen('verify'))}>
              Send a reset code
            </button>
          </Step>
        );
      case 'verify':
        return (
          <VerificationStep journey={title} step={3} channel="email" busy={busy} session={session}
            emailSender="Practice Shop" emailPurpose="reset" guided={guided}
            context="You asked Practice Shop for this reset."
            onExpired={() => {
              session.reset();
              setScreen('request');
            }}
            onVerified={() => setScreen('password')} />
        );
      case 'password':
        return (
          <Step journey={title} title="Choose a new practice password" number={4} error={session.error}>
            <p>Make up a new password for this practice account.</p>
            <form onSubmit={(event) => {
              event.preventDefault();
              if (!newPassword.trim()) {
                session.setError('Enter a made-up password or try three random words.');
                return;
              }
              session.setError('');
              setScreen('try-password');
            }}>
              <PasswordCoach password={newPassword} onChange={setNewPassword} />
              <details className="sample">
                <summary>Password tips</summary>
                <p>Choose a unique password. Leave out names and birthdays, or use a password manager to generate and remember it.</p>
              </details>
              <button>Save practice password</button>
            </form>
          </Step>
        );
      case 'try-password':
        return (
          <Step journey={title} title="Sign in to Practice Shop" number={5} error={session.error}>
            <p>Try signing in with the new practice password you just chose.</p>
            <label htmlFor="recovery-check-email">Email address</label>
            <input id="recovery-check-email" value={practiceEmail} readOnly />
            <form onSubmit={(event) => {
              event.preventDefault();
              const value = new FormData(event.currentTarget).get('password');
              if (value !== newPassword) {
                session.setError('That password didn’t match. Try again or choose a new one.');
                return;
              }
              setNewPassword('');
              session.setError('');
              setScreen('success');
            }}>
              <label htmlFor="recovery-check-password">New practice password</label>
              <input id="recovery-check-password" name="password" type="password" autoComplete="off" required
                maxLength={120} aria-invalid={!!session.error} aria-describedby="error" />
              <div className="actions">
                <button>Sign in</button>
                <PracticeButton onClick={() => {
                  setNewPassword('');
                  session.setError('');
                  setScreen('password');
                }}>Choose a new password</PracticeButton>
              </div>
            </form>
          </Step>
        );
      case 'success':
        return (
          <Step journey={title} title="You’re back in" number={6}>
            <p className="feedback">You requested a reset from the shop’s sign-in page and signed back in with your new practice password.</p>
            <div className="actions">
              <button type="button" onClick={() => finishRecovery('You reset your password through a route you opened yourself.')}>
                Review what you learned
              </button>
              <PracticeButton onClick={() => setScreen('unexpected')}>Try an unexpected reset email</PracticeButton>
            </div>
          </Step>
        );
      case 'unexpected':
        return (
          <Step journey={title} title="A password reset email arrives unexpectedly" number={7}>
            <p>Later, you receive a reset message. You haven’t asked for another reset.</p>
            <div className="practice-inbox">
              <header className="practice-inbox-header"><h2>Practice email</h2><span>Just now</span></header>
              <div className="practice-email-body">
                <p><strong>From</strong> · Practice Shop</p>
                <p><strong>Subject</strong> · Reset your password</p>
                <p>Use the reset link to choose a new password.</p>
              </div>
            </div>
            <RecoveryHint guided={guided}>Think about whether you asked for this message and how you would check without using its link.</RecoveryHint>
            <div className="actions">
              <button type="button" onClick={() => setScreen('account-check')}>Open Practice Shop directly</button>
              <button type="button" onClick={() => finishRecovery('You left the unexpected reset message alone. If you’re concerned, check through the shop’s own site.')}>
                Leave the email alone
              </button>
              <button type="button" onClick={() => finishRecovery('A reset link you didn’t request can lead somewhere unsafe. Open the shop directly to check instead.')}>
                Follow the example link
              </button>
            </div>
          </Step>
        );
      case 'account-check':
        return (
          <Step journey={title} title="Check your account" number={7}>
            <p className="sample">Practice Shop shows no new reset for this practice account.</p>
            <button type="button" onClick={() => finishRecovery('You checked the unexpected message by opening the shop directly.')}>
              Review what you learned
            </button>
          </Step>
        );
    }
  }

  return (
    <div className="shop-shell">
      <header className="shop-header"><strong>Practice Shop</strong><span>Practice account</span></header>
      {renderScreen()}
    </div>
  );
}
