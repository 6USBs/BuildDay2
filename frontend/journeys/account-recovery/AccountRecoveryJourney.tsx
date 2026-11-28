import { useState } from 'react';
import { Step, type JourneyProps } from '../../practice/Step';
import { PracticePasswordForm } from '../../practice/password/PracticePasswordForm';
import { usePracticeSession } from '../../practice/usePracticeSession';
import { VerificationStep } from '../../practice/VerificationStep';
import { ScenarioCard } from '../../practice/ScenarioCard';
import { details } from './details';

const sceneImage = new URL('./images/password-reset.svg?no-inline', import.meta.url).href;

export function AccountRecoveryJourney({ busy, setBusy, finish, contacts }: JourneyProps) {
  const [screen, setScreen] = useState<'sign-in' | 'request' | 'verify' | 'password'>('sign-in');
  const session = usePracticeSession(setBusy);

  if (screen === 'sign-in') {
    return (
      <Step journey={details.title} title="Willow Shop sign-in" number={1}>
        <ScenarioCard kind="account" image={sceneImage}>
          <p>You opened the shop’s own sign-in page. You’ve forgotten your practice password.</p>
        </ScenarioCard>
        <button type="button" onClick={() => setScreen('request')}>
          Forgot password?
        </button>
      </Step>
    );
  }

  if (screen === 'request') {
    return (
      <Step
        journey={details.title}
        title="Request a password reset"
        number={2}
        busy={busy}
        error={session.error}
      >
        <div className="sample">
          <p>
            Practice email <strong>pat@example.invalid</strong>
          </p>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => void session.begin('recovery', () => setScreen('verify'))}
        >
          Send a reset code
        </button>
      </Step>
    );
  }

  if (screen === 'verify') {
    return (
      <VerificationStep
        journey={details.title}
        step={3}
        channel="email"
        busy={busy}
        context="You asked Willow Shop for this reset."
        session={session}
        onVerified={() => setScreen('password')}
      />
    );
  }

  return (
    <Step journey={details.title} title="Choose a new practice password" number={4}>
      <PracticePasswordForm
        contacts={contacts}
        submitLabel="Reset password"
        onSubmit={() => finish(5, 'You reset the password from a sign-in page you opened yourself.')}
      />
    </Step>
  );
}
