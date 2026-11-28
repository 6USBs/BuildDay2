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
    body: 'Your monthly statement is ready. You can see it under Statements in your usual bank app.',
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
  const [guided, setGuided] = useState(true);
  const [opened, setOpened] = useState<Message[]>([]);
  const [followedLink, setFollowedLink] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const saved = contacts.find(({ name }) => name.toLowerCase() === bank.toLowerCase());
  const trustedAddress = saved?.email || exampleContact?.email;
  const trustedNumber = saved?.phone || exampleContact?.phone;

  function openMessage(message: Message) {
    setOpened((previous) => previous.includes(message) ? previous : [...previous, message]);
    setScreen(message);
  }

  function returnToInbox() {
    setOpened([]);
    setFollowedLink(false);
    setSubmitted(false);
    setScreen('inbox');
  }

  function trustedFeedback() {
    if (submitted) return 'After sharing the example details, you contacted the bank through a trusted route. Do this promptly if you ever share real details.';
    if (followedLink) return 'You backed out of the lookalike page and checked through a trusted route. The email tried to rush you into sharing your password.';
    return 'You checked independently. The bank confirmed there was no account restriction, and you kept your password private.';
  }

  if (screen === 'inbox') {
    return (
      <Step journey={details.title} number={1} title="Your practice inbox">
        <ScenarioCard kind="email" image={sceneImage}>
          <p>These messages are fictional. Review the inbox and decide what you would do.</p>
        </ScenarioCard>
        <div className="actions" role="group" aria-label="How would you like to practise?">
          <button type="button" className={guided ? undefined : 'secondary'}
            aria-pressed={guided} onClick={() => setGuided(true)}>Guided</button>
          <button type="button" className={guided ? 'secondary' : undefined}
            aria-pressed={!guided} onClick={() => setGuided(false)}>Independent</button>
        </div>
        {guided && <p className="bank-email-prompt">Open a message and look at what it asks you to do.</p>}
        <section className="practice-inbox" aria-label="Inbox messages">
          <header className="practice-inbox-header">
            <h2>Inbox</h2>
            <span>{opened.length < 2 ? `${2 - opened.length} unread` : '2 messages'}</span>
          </header>
          {(['urgent', 'routine'] as const).map((id) => (
            <button type="button" className="practice-email-row bank-message-row" key={id}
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
      </Step>
    );
  }

  if (screen === 'routine' || screen === 'urgent') {
    const urgent = screen === 'urgent';
    const message = messages[screen];
    const sender = urgent ? incoming : (exampleContact?.email ?? 'help@alder.example.invalid');

    return (
      <Step journey={details.title} number={2} title={message.subject}>
        <div className="practice-inbox">
          <header className="practice-inbox-header"><h2>Practice email</h2><span>{message.time}</span></header>
          <div className="practice-email-body">
            <p><strong>From</strong> {bank}</p>
            <details>
              <summary>Show sender address</summary>
              <p>{sender}</p>
            </details>
            <p>{message.body}</p>
          </div>
        </div>
        {urgent ? (
          <>
            {guided ? (
              <p className="sample">Check the full sender address, how soon the email says you must act, and what it wants you to do.</p>
            ) : (
              <details className="sample">
                <summary>Show a hint</summary>
                <p>Check the full sender address, the deadline, and what the email asks for.</p>
              </details>
            )}
            {trustedAddress && (
              <CompareContact name={bank} source={saved?.email ? 'Saved contact' : 'Example contact'}
                incoming={incoming} saved={trustedAddress} channel="email" />
            )}
            <p>How would you check this claim?</p>
            <div className="actions">
              <button type="button" onClick={() => setScreen('app')}>Open my usual bank app</button>
              <PracticeButton onClick={() => setScreen('contact')}>Use a trusted contact</PracticeButton>
              <PracticeButton onClick={() => {
                setFollowedLink(true);
                setScreen('login');
              }}>Follow the email link</PracticeButton>
            </div>
          </>
        ) : (
          <p>To see your statement, open the app the way you normally do.</p>
        )}
        <div className="actions"><PracticeButton onClick={() => setScreen('inbox')}>Back to inbox</PracticeButton></div>
      </Step>
    );
  }

  if (screen === 'app' || screen === 'contact') {
    const contactRoute = screen === 'contact';

    return (
      <Step journey={details.title} number={3} title={contactRoute ? 'Check with your bank' : 'Your usual bank app'}>
        {contactRoute && trustedNumber && (
          <p className="sample">{saved?.phone ? 'Saved' : 'Example'} practice number for {bank} · <strong>{trustedNumber}</strong></p>
        )}
        <div className="sample">
          <h2>{contactRoute ? 'Simulated response from your bank' : 'Account alerts'}</h2>
          <p>Your monthly statement is ready. There is no alert about your account being locked.</p>
        </div>
        <p>You checked the claim through a route you already know. On your own device, which route would you use?</p>
        <div className="actions">
          <button type="button" onClick={() => finish(4, trustedFeedback())}>Review what you learned</button>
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

  return (
    <Step journey={details.title} number={3} title={`${bank} practice sign-in`}>
      <div className="sample"><p><strong>Address shown</strong> · account-check.example.invalid</p></div>
      <p>This is a pretend sign-in page. The fields use fictional details.</p>
      <label htmlFor="example-user">Practice username</label>
      <input id="example-user" readOnly value="practice-learner" />
      <label htmlFor="example-password">Practice password</label>
      <input id="example-password" readOnly value="demo-only" />
      <div className="actions">
        <button type="button" onClick={() => setScreen('app')}>Leave and check separately</button>
        <PracticeButton onClick={() => {
          setSubmitted(true);
          setScreen('consequences');
        }}>Submit example details</PracticeButton>
      </div>
    </Step>
  );
}
