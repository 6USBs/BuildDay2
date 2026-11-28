import { useState } from 'react';
import { Step } from './Step';
import type { usePracticeSession } from './usePracticeSession';

type VerificationProps = {
  journey: string;
  step: number;
  channel: 'email' | 'text message';
  busy: boolean;
  context?: string;
  keepSession?: boolean;
  session: Pick<ReturnType<typeof usePracticeSession>, 'code' | 'error' | 'resend' | 'verify'>;
  onVerified: () => void;
};

export function VerificationStep({
  journey,
  step,
  channel,
  busy,
  context,
  keepSession = false,
  session,
  onVerified,
}: VerificationProps) {
  const [revision, setRevision] = useState(0);

  return (
    <Step
      journey={journey}
      number={step}
      title="Enter your practice code"
      busy={busy}
      error={session.error}
      revision={revision}
    >
      {context && (
        <p>
          <strong>{context}</strong>
        </p>
      )}
      <p>Open the practice {channel} and enter the code.</p>
      <div key={revision}>
        <details className="sample">
          <summary>Open practice {channel}</summary>
          <p>
            <strong className="verification-code">{session.code}</strong>
          </p>
        </details>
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
              onClick={() => void session.resend(() => setRevision((version) => version + 1))}
            >
              Get a new code
            </button>
          </div>
        </form>
      </div>
    </Step>
  );
}
