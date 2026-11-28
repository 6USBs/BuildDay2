import { useState } from 'react';
import { DeliveryChoice } from '../../practice/DeliveryChoice';
import type { PracticeAccount } from '../../practice/api';
import { PracticePasswordField } from '../../practice/password/PracticePasswordField';
import { PracticeButton, Step, type JourneyProps } from '../../practice/Step';
import { usePracticeSession } from '../../practice/usePracticeSession';
import { VerificationStep } from '../../practice/VerificationStep';
import { ScenarioCard } from '../../practice/ScenarioCard';
import { details } from './details';
import { PasskeyPractice } from './PasskeyPractice';

const sceneImage = new URL('./images/text-message.svg?no-inline', import.meta.url).href;

export function MfaJourney({ busy, setBusy, finish }: JourneyProps) {
  const [screen, setScreen] = useState<'start' | 'sign-in' | 'delivery' | 'verify' | 'success' | 'unexpected'>(
    'start',
  );
  const [account, setAccount] = useState<PracticeAccount | null>(null);
  const session = usePracticeSession(setBusy);
  const [password, setPassword] = useState('');
  const [recognised, setRecognised] = useState(false);
  const [recognitionError, setRecognitionError] = useState('');

  function restart() {
    session.reset();
    setAccount(null);
    setPassword('');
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
            void session.signIn(password, () => {
              setAccount(null);
              setPassword('');
              setScreen('delivery');
            });
          }}
        >
          <PracticePasswordField
            id="mfa-password"
            label="Enter the practice password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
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

  if (screen === 'delivery') {
    return (
      <DeliveryChoice journey={details.title} step={2} channel="sms" busy={busy} error={session.error}
        retryingLive={session.liveChannel === 'sms'}
        onSend={(delivery) => void session.changeDelivery(delivery, () => setScreen('verify'))} />
    );
  }

  if (screen === 'verify') {
    return (
      <VerificationStep
        journey={details.title}
        step={3}
        onExpired={restart}
        onLiveResend={() => {
          session.setError('');
          setScreen('delivery');
        }}
        onUseSimulation={() => void session.changeDelivery({ delivery: 'simulated' }, () => {})}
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
      <Step journey={details.title} number={4} title="You’re signed in">
        <div className="feedback">
          <p>You started the sign-in and entered the code on the same screen.</p>
        </div>
        <PasskeyPractice />
        <button type="button" onClick={() => setScreen('unexpected')}>
          Try the next situation
        </button>
      </Step>
    );
  }

  return (
    <Step
      journey={details.title}
      number={5}
      title={recognised ? 'Someone asks for the code' : 'A new code arrives'}
      error={recognitionError}
    >
      <p>
        <strong>Later that day, you’re making tea. Your phone gets a new text.</strong>
      </p>
      <ScenarioCard kind="message" image={sceneImage}>
        <p>
          <strong>Practice text message</strong>
        </p>
        <p>Your sign-in code</p>
        <p>
          <strong className="verification-code">694217</strong>
        </p>
      </ScenarioCard>
      {!recognised ? (
        <>
          <p>
            <strong>Did you start a sign-in just now?</strong>
          </p>
          <div className="actions">
            <PracticeButton
              onClick={() =>
                setRecognitionError(
                  'Your earlier sign-in is over. What were you doing just before this code arrived?',
                )
              }
            >
              Yes, I started it
            </PracticeButton>
            <button
              type="button"
              onClick={() => {
                setRecognitionError('');
                setRecognised(true);
              }}
            >
              No, I didn’t start it
            </button>
          </div>
        </>
      ) : (
        <>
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
              onClick={() => finish(6, 'You kept the code private. You didn’t start this sign-in.')}
            >
              Keep the code private
            </button>
            <PracticeButton
              onClick={() =>
                finish(
                  6,
                  'Sharing the code could let someone into your account. You didn’t start this sign-in.',
                )
              }
            >
              Share the example code
            </PracticeButton>
          </div>
        </>
      )}
    </Step>
  );
}
