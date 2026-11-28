import { useState } from 'react';
import './practiceInbox.css';

export function PracticeInbox({ sender, code, purpose = 'signup' }: {
  sender: string;
  code: string;
  purpose?: 'signup' | 'reset';
}) {
  const resetting = purpose === 'reset';
  const subject = resetting ? 'Reset your practice password' : 'Verify your practice account';
  const [unread, setUnread] = useState(true);

  return (
    <section className="practice-inbox" aria-label="Practice inbox">
      <header className="practice-inbox-header">
        <h2>Practice inbox</h2>
        <span>{unread ? '1 unread' : '1 message'}</span>
      </header>
      <details onToggle={(event) => {
        if (event.currentTarget.open) setUnread(false);
      }}>
        <summary className="practice-email-row">
          <span className="practice-email-avatar" aria-hidden="true">{sender.slice(0, 1)}</span>
          <span className="practice-email-subject">
            <strong>{sender}</strong>
            <span>{subject}</span>
          </span>
          <span className="practice-email-time">Just now</span>
        </summary>
        <div className="practice-email-body">
          <h3>{subject}</h3>
          <p><strong>From</strong> {sender} &lt;accounts@practiceshop.example.invalid&gt;</p>
          <p>{resetting ? 'Enter this six-digit code to reset your practice password.' : 'Thanks for creating a practice account. Enter this six-digit code on the shop’s verification screen.'}</p>
          <p className="practice-email-code"><strong>{code}</strong></p>
          <p>{resetting ? 'If you didn’t request a password reset, keep the code private.' : 'If you didn’t start this registration, keep the code private.'}</p>
        </div>
      </details>
    </section>
  );
}
