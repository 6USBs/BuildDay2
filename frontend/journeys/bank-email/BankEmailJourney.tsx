import { useState } from 'react';
import { ScenarioCard } from '../../practice/ScenarioCard';
import { PracticeButton, Step, type JourneyProps } from '../../practice/Step';
import { CompareContact } from '../../trust/CompareContact';
import { exampleContacts } from '../../trust/contacts';
import { details } from './details';
import '../../practice/practiceInbox.css';
import './bankEmail.css';

const sceneImage = new URL('./images/bank-envelope.svg?no-inline', import.meta.url).href;
const bank = 'Alder Bank';
const incoming = 'alerts@account-check.example.invalid';
const exampleContact = exampleContacts.find(({ name }) => name === bank);

const messages = {
  routine: {
    subject: 'A reminder about your monthly statement',
    body: 'Your monthly statement is ready. Use the statement link or open Statements in your usual bank app.',
    time: 'Yesterday',
  },
  urgent: {
    subject: 'Your account will be locked today',
    body: 'We noticed unusual activity. Sign in within 30 minutes to keep using your account.',
    time: 'Just now',
  },
};

type Message = keyof typeof messages;
type Screen = 'inbox' | Message | 'app' | 'contact' | 'login' | 'consequences';

export function BankEmailJourney({ finish, contacts }: JourneyProps) {
  const [screen, setScreen] = useState<Screen>('inbox');
  const [activeMessage, setActiveMessage] = useState<Message>('urgent');
  const [guided, setGuided] = useState(true);
  const [opened, setOpened] = useState<Message[]>([]);
  const [followedLink, setFollowedLink] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const saved = contacts.find(({ name }) => name.toLowerCase() === bank.toLowerCase());
  const trustedAddress = saved?.email || exampleContact?.email;
  const trustedNumber = saved?.phone || exampleContact?.phone;

  function openMessage(message: Message) {
    setActiveMessage(message);
    setFollowedLink(false);
    setSubmitted(false);
    setOpened((previous) => previous.includes(message) ? previous : [...previous, message]);
    setScreen(message);
  }

  function returnToInbox() {
    setOpened([]);
    setFollowedLink(false);
    setSubmitted(false);
    setScreen('inbox');
  }

  const evidence = activeMessage === 'urgent'
    ? ['The email used a familiar bank name, but the full sender address differed from the bank’s example contact.',
      'It gave you 30 minutes to act.',
      'It asked you to sign in through the message. The bank’s trusted route showed no restriction.']
    : ['The reminder gave you no deadline.',
      'You could find the statement through your usual app.',
      'The bank confirmed that the statement was ready.'];

  function trustedFeedback() {
    if (activeMessage === 'routine') {
      return 'You confirmed the statement was ready by checking through a trusted route. You can use that same habit for unexpected messages.';
    }
    if (submitted) return 'After sharing the example details, you contacted the bank through a trusted route. Do this promptly if you ever share real details.';
    if (followedLink) return 'You backed out of the lookalike page and checked through a trusted route. The email tried to rush you into sharing your password.';
    return 'You checked independently. The bank confirmed there was no account restriction, and you kept your password private.';
  }

  const messageList = (
    <section className="bank-inbox-list" aria-label="Inbox messages">
      <header className="practice-inbox-header">
        <h2>Inbox</h2>
        <span>{opened.length < 2 ? `${2 - opened.length} unread` : '2 messages'}</span>
      </header>
      {(['urgent', 'routine'] as const).map((id) => (
        <button type="button" className="practice-email-row bank-message-row" key={id}
          aria-current={screen === id ? 'true' : undefined}
          onClick={() => openMessage(id)}>
          <span className="practice-email-avatar" aria-hidden="true">A</span>
          <span className="practice-email-subject">
            <strong>{bank}</strong>
            <span>{messages[id].subject}</span>
          </span>
          <span className="practice-email-time">{messages[id].time}</span>
        </button>
      ))}
    </section>
  );

  if (screen === 'inbox') {
    return (
      <Step journey={details.title} number={1} title="Your practice inbox">
        <ScenarioCard kind="email" image={sceneImage}>
          <p>Review the inbox and decide what you would do.</p>
        </ScenarioCard>
        <div className="actions" role="group" aria-label="How would you like to practise?">
          <button type="button" className={guided ? undefined : 'secondary'}
            aria-pressed={guided} onClick={() => setGuided(true)}>Guided</button>
          <button type="button" className={guided ? 'secondary' : undefined}
            aria-pressed={!guided} onClick={() => setGuided(false)}>Independent</button>
        </div>
        {guided && <p className="bank-email-prompt">Open a message and look at what it asks you to do.</p>}
        <div className="practice-inbox">{messageList}</div>
      </Step>
    );
  }

  if (screen === 'routine' || screen === 'urgent') {
    const urgent = screen === 'urgent';
    const message = messages[screen];
    const sender = urgent ? incoming : (exampleContact?.email ?? 'help@alder.example.invalid');

    return (
      <Step journey={details.title} number={2} title={message.subject}>
        <div className="practice-inbox bank-mail-layout">
          {messageList}
          <div className="bank-mail-open">
            <header className="practice-inbox-header"><h2>Practice email</h2><span>{message.time}</span></header>
            <div className="bank-mail-back"><PracticeButton onClick={() => setScreen('inbox')}>Back to inbox</PracticeButton></div>
            <div className="practice-email-body">
              <p><strong>From</strong> {bank}</p>
              <details>
                <summary>Show sender address</summary>
                <p>{sender}</p>
              </details>
              <p>{message.body}</p>
              {trustedAddress && (
                <CompareContact name={bank} source={saved?.email ? 'Saved contact' : 'Example contact'}
                  incoming={sender} saved={trustedAddress} channel="email" />
              )}
            </div>
          </div>
        </div>
        {guided ? (
          <p className="sample">Check the full sender address, whether the email is rushing you, and what it wants you to do.</p>
        ) : (
          <details className="sample">
            <summary>Show a hint</summary>
            <p>Check the full sender address, whether there is a deadline, and what the email asks for.</p>
          </details>
        )}
        <p>What would you do next?</p>
        <div className="bank-email-decisions">
          <button type="button" onClick={() => setScreen('app')}>Open my usual bank app</button>
          <button type="button" onClick={() => setScreen('contact')}>Use a trusted contact</button>
          <button type="button" onClick={() => {
            setFollowedLink(true);
            setScreen('login');
          }}>Follow the email link</button>
        </div>
      </Step>
    );
  }

  if (screen === 'app' || screen === 'contact') {
    const contactRoute = screen === 'contact';
    const routine = activeMessage === 'routine';

    return (
      <Step journey={details.title} number={3} title={contactRoute ? 'Check with your bank' : 'Your usual bank app'}>
        {contactRoute && trustedNumber && (
          <p className="sample">{saved?.phone ? 'Saved' : 'Example'} practice number for {bank} · <strong>{trustedNumber}</strong></p>
        )}
        <div className="sample">
          <h2>{contactRoute ? 'Simulated response from your bank' : routine ? 'Statements' : 'Account alerts'}</h2>
          <p><strong>{routine ? 'Statement available' : 'No account restriction found'}</strong></p>
          <p>{routine ? 'Your monthly statement is ready, as the reminder said.'
            : 'The bank shows no matching alert for the email’s claim.'}</p>
        </div>
        <p>You checked through a route you already know. On your own device, which route would you use?</p>
        <div className="actions">
          <button type="button" onClick={() => finish(4, trustedFeedback(), evidence)}>Review what you learned</button>
          <PracticeButton onClick={returnToInbox}>Try again from the inbox</PracticeButton>
        </div>
      </Step>
    );
  }

  if (screen === 'consequences') {
    return (
      <Step journey={details.title} number={4} title="What could happen next?">
        <p>A fake sign-in page could capture the password you submitted. If this happens with real details, contact your bank promptly through a route you already trust.</p>
        <div className="actions">
          <button type="button" onClick={() => setScreen('contact')}>Check with the bank</button>
          <PracticeButton onClick={returnToInbox}>Try again from the inbox</PracticeButton>
        </div>
      </Step>
    );
  }

  if (activeMessage === 'routine') {
    return (
      <Step journey={details.title} number={3} title="Your monthly statement">
        <div className="sample"><p><strong>Address shown</strong> · alder.example.invalid</p></div>
        <p>This practice link leads to the bank’s statement page. You can also find the same statement by opening your usual app directly.</p>
        <div className="actions">
          <button type="button" onClick={() => setScreen('app')}>Open my usual bank app</button>
          <button type="button" onClick={() => finish(4, 'This link led to the expected statement. Opening your usual app directly is a habit you can use when you’re unsure about a message.', evidence)}>
            Review what you learned
          </button>
          <button type="button" onClick={returnToInbox}>Try the other message</button>
        </div>
      </Step>
    );
  }

  return (
    <Step journey={details.title} number={3} title={`${bank} practice sign-in`}>
      <div className="sample"><p><strong>Address shown</strong> · account-check.example.invalid</p></div>
      <label htmlFor="example-user">Practice username</label>
      <input id="example-user" readOnly value="practice-learner" />
      <label htmlFor="example-password">Practice password</label>
      <input id="example-password" readOnly value="demo-only" />
      <div className="actions">
        <button type="button" onClick={() => setScreen('app')}>Leave and check separately</button>
        <button type="button" onClick={() => {
          setSubmitted(true);
          setScreen('consequences');
        }}>Submit example details</button>
      </div>
    </Step>
  );
}
