import { useState, type ComponentPropsWithoutRef } from 'react';
import { PracticeButton } from '../Step';
import './passwordField.css';

type Props = Omit<ComponentPropsWithoutRef<'input'>, 'id' | 'type' | 'value'> & {
  id: string;
  label: string;
  value: string;
};

export function PracticePasswordField({ id, label, value, ...inputProps }: Props) {
  const [showPreview, setShowPreview] = useState(true);

  return (
    <>
      <label htmlFor={id}>{label}</label>
      <div className="password-field">
        <input
          {...inputProps}
          id={id}
          type="password"
          value={value}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          maxLength={120}
        />
        {showPreview && (
          <div className="password-preview" aria-hidden="true">
            <span>Password preview</span>
            <span className="password-preview-value">{value || '—'}</span>
          </div>
        )}
      </div>
      <div className="password-preview-toggle">
        <PracticeButton onClick={() => setShowPreview((visible) => !visible)}>
          {showPreview ? 'Hide preview' : 'Show preview'}
        </PracticeButton>
      </div>
    </>
  );
}
