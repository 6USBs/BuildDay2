import { useState } from 'react';
import { PracticeButton } from '../Step';
import { PracticePasswordField } from './PracticePasswordField';
import { passwordFeedback, samplePassword } from './passwordExamples';

type Props = {
  busy?: boolean;
  submitLabel: string;
  onSubmit: () => void;
};

export function PracticePasswordForm({ busy = false, submitLabel, onSubmit }: Props) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!password.trim()) {
          setError('Enter a practice password or try three random words.');
          return;
        }
        setError('');
        onSubmit();
      }}
    >
      <PracticePasswordField
        id="practice-password"
        label="Practice password"
        value={password}
        aria-describedby="password-feedback password-error"
        aria-invalid={!!error}
        onChange={(event) => {
          setPassword(event.target.value);
          setError('');
        }}
      />
      <p id="password-feedback" role="status">
        {passwordFeedback(password)}
      </p>
      <p id="password-error" className="error" role="alert">
        {error}
      </p>
      <div className="actions">
        <PracticeButton
          onClick={() => {
            setPassword(samplePassword());
            setError('');
          }}
        >
          Try three random words
        </PracticeButton>
        <button disabled={busy}>{submitLabel}</button>
      </div>
    </form>
  );
}
