import { useState } from 'react';
import { PracticeButton } from './Step';
import { passwordFeedback, samplePassword } from './passwordExamples';

export function PasswordCoach({ password, onChange }: {
  password: string;
  onChange: (password: string) => void;
}) {
  const [visible, setVisible] = useState(false);
  const { rating, advice } = passwordFeedback(password);

  return (
    <>
      <label htmlFor="password">Practice password</label>
      <input
        id="password"
        value={password}
        onChange={(event) => onChange(event.target.value)}
        type={visible ? 'text' : 'password'}
        autoComplete="off"
        maxLength={120}
        aria-describedby="strength error"
      />
      <div id="strength" className="feedback password-feedback" role="status" aria-atomic="true">
        <p><strong>{rating}</strong></p>
        <p>{advice}</p>
      </div>
      <div className="actions">
        <PracticeButton onClick={() => setVisible(!visible)}>
          {visible ? 'Hide password' : 'Show password'}
        </PracticeButton>
        <PracticeButton onClick={() => {
          onChange(samplePassword());
          setVisible(true);
        }}>
          Try three random words
        </PracticeButton>
      </div>
      <p className="password-guidance">
        Three unrelated words can make a password longer and easier to remember. The rating and
        generated examples are for practice only.
      </p>
    </>
  );
}
