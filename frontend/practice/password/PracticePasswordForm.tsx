import { useState } from 'react';
import type { TrustedContact } from '../../trust/contacts';
import { PracticeButton } from '../Step';
import { PracticePasswordField } from './PracticePasswordField';
import { passwordFeedback, samplePassword } from './passwordExamples';

type Props = {
  busy?: boolean;
  contacts: readonly TrustedContact[];
  submitLabel: string;
  onSubmit: (password: string) => void;
};

export function PracticePasswordForm({ busy = false, contacts, submitLabel, onSubmit }: Props) {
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
        onSubmit(password);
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
        {passwordFeedback(
          password,
          contacts.map(({ name }) => name),
        )}
      </p>
      <p id="password-error" className="error" role="alert">
        {error}
      </p>
      {contacts.length > 0 && (
        <details className="sample">
          <summary>Compare with a contact name</summary>
          <label htmlFor="password-contact">Try a name as a password</label>
          <select
            id="password-contact"
            value=""
            onChange={(event) => {
              if (!event.target.value) return;
              setPassword(event.target.value);
              setError('');
            }}
          >
            <option value="">Choose a practice contact</option>
            {contacts.map(({ name }) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </details>
      )}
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
