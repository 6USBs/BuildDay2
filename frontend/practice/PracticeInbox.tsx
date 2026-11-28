import { useState } from 'react';
import './practiceInbox.css';

export function PracticeInbox({ sender, code }: { sender: string; code: string }) {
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
            <span>Verify your practice account</span>
          </span>
          <span className="practice-email-time">Just now</span>
        </summary>
        <div className="practice-email-body">
          <h3>Verify your practice account</h3>
          <p><strong>From</strong> {sender} &lt;accounts@practiceshop.example.invalid&gt;</p>
          <p>Thanks for creating a practice account. Enter this six-digit code on the shop’s verification screen.</p>
          <p className="practice-email-code"><strong>{code}</strong></p>
          <p>If you didn’t start this registration, keep the code private.</p>
        </div>
      </details>
    </section>
  );
}
