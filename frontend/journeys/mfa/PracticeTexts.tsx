import './mfa.css';

export function PracticeTexts({ code, showRequest = false }: { code: string; showRequest?: boolean }) {
  return (
    <section className="mfa-phone" aria-label="Practice text messages">
      <header><strong>Messages</strong><span>Practice phone</span></header>
      <div className="mfa-message">
        <strong>Secure Step</strong>
        <p>Your sign-in code is <strong className="verification-code">{code}</strong>.</p>
      </div>
      {showRequest && (
        <div className="mfa-message">
          <strong>Unknown number</strong>
          <p>“This is account support. Can you send me the code you just got?”</p>
        </div>
      )}
    </section>
  );
}
