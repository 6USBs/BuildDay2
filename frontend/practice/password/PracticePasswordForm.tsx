import { useState } from 'react';
import { PracticeButton } from '../Step';
import { passwordFeedback, samplePassword } from './passwordExamples';

type Props = {
  busy?: boolean;
  submitLabel: string;
  onSubmit: () => void;
};

export function PracticePasswordForm({ busy = false, submitLabel, onSubmit }: Props) {
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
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
      <label htmlFor="practice-password">Practice password</label>
      <input
        id="practice-password"
        type={show ? 'text' : 'password'}
        value={password}
        autoComplete="off"
        maxLength={120}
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
            setShow(true);
            setError('');
          }}
        >
          Try three random words
        </PracticeButton>
        <PracticeButton onClick={() => setShow(!show)}>
          {show ? 'Hide password' : 'Show password'}
        </PracticeButton>
        <button disabled={busy}>{submitLabel}</button>
      </div>
    </form>
  );
}
