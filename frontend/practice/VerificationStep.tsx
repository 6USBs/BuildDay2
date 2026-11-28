import { useState, type ReactNode } from 'react';
import { PracticeInbox } from './PracticeInbox';
import { Step } from './Step';
import type { usePracticeSession } from './usePracticeSession';

type VerificationProps = {
  journey: string;
  step: number;
  channel: 'email' | 'text message';
  busy: boolean;
  session: Pick<ReturnType<typeof usePracticeSession>, 'code' | 'error' | 'expired' | 'liveChannel' | 'resend' | 'verify'>;
  onVerified: () => void;
  emailSender?: string;
  emailPurpose?: 'signup' | 'reset';
  guided?: boolean;
  context?: string;
  keepSession?: boolean;
  onExpired?: () => void;
  onLiveResend?: () => void;
  onUseSimulation?: () => void;
  renderPracticeMessage?: (code: string) => ReactNode;
};

export function VerificationStep({
  journey,
  step,
  channel,
  busy,
  session,
  onVerified,
  emailSender,
  emailPurpose,
  guided = true,
  context,
  keepSession = false,
  onExpired,
  onLiveResend,
  onUseSimulation,
  renderPracticeMessage,
}: VerificationProps) {
  const [revision, setRevision] = useState(0);

  return (
    <Step
      journey={journey}
      number={step}
      title="Enter your practice code"
      busy={busy}
      error={onExpired && session.expired
        ? 'This practice code expired. Start verification again to continue.'
        : session.error}
      revision={revision}
    >
      {context && <p><strong>{context}</strong></p>}
      {session.liveChannel ? (
        channel === 'email' ? (
          <div className="sample">
            <p><strong>Check your email inbox</strong></p>
            <p>Open the message titled “Your Secure Step training code” and enter its six digits here. Check your junk folder if it hasn’t arrived.</p>
          </div>
        ) : <p>Check your own text messages for the Secure Step training code.</p>
      ) : guided ? (
        <p>{renderPracticeMessage
          ? 'Read the practice message and enter its six-digit code on this sign-in screen.'
          : `Open the simulated ${channel} and enter its six-digit code.`}</p>
      ) : (
        <details className="sample">
          <summary>Show a hint</summary>
          <p>Open the practice {channel === 'email' ? 'inbox' : 'text message'} and copy the six digits into the code field.</p>
        </details>
      )}
      <div className={!session.liveChannel && renderPracticeMessage ? 'verification-with-message' : undefined}
        key={`${session.liveChannel ?? 'simulated'}-${revision}`}>
        {session.liveChannel ? null : renderPracticeMessage ? renderPracticeMessage(session.code) : emailSender ? (
          <PracticeInbox sender={emailSender} code={session.code} purpose={emailPurpose} />
        ) : (
          <details className="sample">
            <summary>Open practice {channel}</summary>
            <p>Your practice code is <strong className="verification-code">{session.code}</strong>.</p>
          </details>
        )}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const value = String(new FormData(event.currentTarget).get('code') ?? '').trim();
            void session.verify(value, onVerified, keepSession);
          }}
        >
          <label htmlFor="code">Six-digit code</label>
          <input
            id="code"
            name="code"
            inputMode="numeric"
            autoComplete={session.liveChannel ? 'one-time-code' : 'off'}
            maxLength={6}
            aria-invalid={!!session.error}
            aria-describedby="error"
          />
          <div className="actions">
            <button disabled={busy}>Check code</button>
            <button
              type="button"
              className="secondary"
              disabled={busy}
              onClick={() => {
                const refresh = () => setRevision((version) => version + 1);
                if (onExpired && session.expired) {
                  onExpired();
                } else if (session.liveChannel && onLiveResend) {
                  onLiveResend();
                } else {
                  void session.resend(refresh);
                }
              }}
            >
              {onExpired && session.expired ? 'Start verification again' : session.liveChannel ? 'Request another code' : 'Get a new code'}
            </button>
            {session.liveChannel && onUseSimulation && !session.expired && (
              <button type="button" className="secondary" disabled={busy} onClick={onUseSimulation}>
                Switch to simulation
              </button>
            )}
          </div>
        </form>
      </div>
    </Step>
  );
}
