import { useState } from 'react';
import { PracticeInbox } from './PracticeInbox';
import { Step } from './Step';
import type { usePracticeSession } from './usePracticeSession';

type VerificationProps = {
  journey: string;
  step: number;
  channel: 'email' | 'text message';
  busy: boolean;
  session: Pick<ReturnType<typeof usePracticeSession>, 'code' | 'error' | 'expired' | 'resend' | 'verify'>;
  onVerified: () => void;
  emailSender?: string;
  guided?: boolean;
  onNewSession?: (onReady: () => void) => Promise<void>;
};

export function VerificationStep({
  journey,
  step,
  channel,
  busy,
  session,
  onVerified,
  emailSender,
  guided = true,
  onNewSession,
}: VerificationProps) {
  const [revision, setRevision] = useState(0);

  return (
    <Step
      journey={journey}
      number={step}
      title="Enter your practice code"
      busy={busy}
      error={onNewSession && session.expired
        ? 'This practice code expired. Get a new code to continue.'
        : session.error}
      revision={revision}
    >
      {guided ? (
        <p>Open the simulated {channel}. Type its six-digit code below.</p>
      ) : (
        <details className="sample">
          <summary>Show a hint</summary>
          <p>Open the practice inbox and copy the six digits into the code field.</p>
        </details>
      )}
      <div key={revision}>
        {emailSender ? (
          <PracticeInbox sender={emailSender} code={session.code} />
        ) : (
          <details className="sample">
            <summary>Open practice {channel}</summary>
            <p>Your practice code is <strong>{session.code}</strong>.</p>
          </details>
        )}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const value = String(new FormData(event.currentTarget).get('code') ?? '').trim();
            void session.verify(value, onVerified);
          }}
        >
          <label htmlFor="code">Six-digit code</label>
          <input
            id="code"
            name="code"
            inputMode="numeric"
            autoComplete="off"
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
                if (onNewSession && session.expired) {
                  void onNewSession(refresh);
                } else {
                  void session.resend(refresh);
                }
              }}
            >
              Get a new code
            </button>
          </div>
        </form>
      </div>
    </Step>
  );
}
