import { useState } from 'react';
import { DeliveryChoice } from '../../practice/DeliveryChoice';
import type { PracticeAccount } from '../../practice/api';
import { PracticePasswordField } from '../../practice/password/PracticePasswordField';
import { PracticeButton, Step, type JourneyProps } from '../../practice/Step';
import { usePracticeSession } from '../../practice/usePracticeSession';
import { VerificationStep } from '../../practice/VerificationStep';
import { PracticeTexts } from './PracticeTexts';
import { details } from './details';
import { PasskeyPractice } from './PasskeyPractice';

const decisions = {
  private: 'You kept the code private. You didn’t start this sign-in.',
  check: 'You opened the service through your usual route. You can review unfamiliar activity without sharing a code.',
  share: 'Sharing the code could let someone into your account. Keep unexpected codes private.',
};

export function MfaJourney({ busy, setBusy, finish }: JourneyProps) {
  const [screen, setScreen] = useState<'start' | 'sign-in' | 'delivery' | 'verify' | 'success' | 'unexpected' | 'outcome'>(
    'start',
  );
  const [account, setAccount] = useState<PracticeAccount | null>(null);
  const session = usePracticeSession(setBusy);
  const [guided, setGuided] = useState(true);
  const [decision, setDecision] = useState<keyof typeof decisions>();
  const [password, setPassword] = useState('');
  const [recognised, setRecognised] = useState(false);
  const [recognitionError, setRecognitionError] = useState('');

  function restart() {
    session.reset();
    setAccount(null);
    setPassword('');
    setRecognised(false);
    setRecognitionError('');
    setDecision(undefined);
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
        <p>Practise a sign-in you started, then decide what to do when a code arrives unexpectedly.</p>
        <div className="actions" role="group" aria-label="How would you like to practise?">
          <button type="button" className={guided ? undefined : 'secondary'} aria-pressed={guided}
            onClick={() => setGuided(true)}>Guided</button>
          <button type="button" className={guided ? 'secondary' : undefined} aria-pressed={!guided}
            onClick={() => setGuided(false)}>Independent</button>
        </div>
        <div className="actions">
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
        </div>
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
        <div className="mfa-sign-in">
          <div className="sample">
            <h2>Practice credentials</h2>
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
        </div>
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
        guided={guided}
        context="You started this sign-in."
        renderPracticeMessage={(code) => <PracticeTexts code={code} />}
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

  if (screen === 'outcome' && decision) {
    return (
      <Step journey={details.title} number={6}
        title={decision === 'check' ? 'Account activity in your usual app' : 'What your choice means'}>
        {decision === 'check' && <p className="sample"><strong>Account activity.</strong> Your earlier sign-in succeeded. There’s no new completed sign-in.</p>}
        <p className="feedback">{decisions[decision]}</p>
        <div className="actions">
          <button type="button" onClick={() => finish(7, decisions[decision])}>Review what you learned</button>
          <PracticeButton onClick={() => setScreen('unexpected')}>Try a different response</PracticeButton>
        </div>
      </Step>
    );
  }

  return (
    <Step journey={details.title} number={5}
      title={recognised ? 'Someone asks for the code' : 'A new code arrives'} error={recognitionError}>
      <p>Later that day, you’re making tea when a new sign-in code arrives.</p>
      <PracticeTexts code="694217" showRequest={recognised} />
      {guided ? (
        <p>{recognised ? 'Think about who started the sign-in and where that code belongs.' : 'Think about what you were doing when the text arrived.'}</p>
      ) : (
        <details className="sample">
          <summary>Show a hint</summary>
          <p>Use a code only on the sign-in screen you opened yourself.</p>
        </details>
      )}
      {!recognised ? (
        <>
          <p><strong>Did you start a sign-in just now?</strong></p>
          <div className="actions">
            <PracticeButton onClick={() =>
              setRecognitionError('Your earlier sign-in is over. What were you doing just before this code arrived?')
            }>Yes, I started it</PracticeButton>
            <button type="button" onClick={() => {
              setRecognitionError('');
              setRecognised(true);
            }}>No, I didn’t start it</button>
          </div>
        </>
      ) : (
        <>
          <p><strong>What would you do?</strong></p>
          <div className="mfa-decisions">
            {([
              ['private', 'Keep the code private'],
              ['check', 'Check through my usual app'],
              ['share', 'Share the example code'],
            ] as const).map(([id, label]) => (
              <button type="button" key={id} onClick={() => {
                setDecision(id);
                setScreen('outcome');
              }}>{label}</button>
            ))}
          </div>
        </>
      )}
    </Step>
  );
}
