import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { api } from './api';
import { journeys, words, type Journey } from './journeys';
import './styles.css';

type Screen = 'home' | 'enrol' | 'verify' | 'inbox' | 'email' | 'login' | 'call' | 'quiz' | 'password' | 'signin' | 'finish';

function PracticeButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return <button type="button" className="secondary" onClick={onClick}>{children}</button>;
}

function samplePassword() {
  const picks = crypto.getRandomValues(new Uint8Array(words.length));
  return words.map((list, i) => list[picks[i] % list.length]).join('-');
}

function passwordFeedback(password: string) {
  const normalised = password.trim().toLowerCase();
  if (!normalised) return 'Type an example to get feedback.';
  if (/password|qwerty|12345|^(.)\1+$/.test(normalised)) return 'Easy to guess. Try unrelated words instead of common patterns.';
  if (password.length < 12) return 'Short example. Try a longer password made from three unrelated words.';
  return 'Good length. Choose unrelated words and use a different password for every account.';
}

function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [journey, setJourney] = useState<Journey>('bank');
  const [large, setLarge] = useState(false);
  const [bank, setBank] = useState('Alder Bank');
  const [timing, setTiming] = useState('Now');
  const [code, setCode] = useState('');
  const [codeVersion, setCodeVersion] = useState(0);
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [review, setReview] = useState({ step: 1, feedback: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const sessionId = useRef<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const launchButton = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (screen === 'home') launchButton.current?.focus();
    else heading.current?.focus();
  }, [screen, codeVersion]);
  useEffect(() => {
    document.documentElement.classList.toggle('large', large);
  }, [large]);
  useEffect(() => {
    function discardOnLeave(event: PageTransitionEvent) {
      if (!event.persisted && sessionId.current) void api.discard(sessionId.current).catch(() => {});
    }
    window.addEventListener('pagehide', discardOnLeave);
    return () => window.removeEventListener('pagehide', discardOnLeave);
  }, []);

  function discard() {
    const id = sessionId.current;
    sessionId.current = null;
    if (id) void api.discard(id).catch(() => {});
  }

  function move(next: Screen) {
    setError('');
    setScreen(next);
  }

  function start(id: Journey) {
    discard();
    setJourney(id);
    setBank('Alder Bank');
    setTiming('Now');
    setPassword('');
    setVisible(false);
    setCode('');
    move(id === 'quiz' || id === 'password' ? id : 'enrol');
  }

  function leave() {
    discard();
    setPassword('');
    setCode('');
    move('home');
  }

  function finish(step: number, feedback: string) {
    setReview({ step, feedback });
    move('finish');
  }

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (failure) {
      setError(failure instanceof TypeError
        ? 'The practice server is unavailable. Please try again.'
        : failure instanceof Error ? failure.message : 'Please try again.');
    } finally {
      setBusy(false);
    }
  }

  function read(event: FormEvent<HTMLFormElement>, name: string) {
    event.preventDefault();
    return String(new FormData(event.currentTarget).get(name) ?? '');
  }

  const isBank = journey === 'bank';
  let title = '';
  let step = 1;
  let content: ReactNode;

  switch (screen) {
    case 'enrol':
      title = isBank ? 'Set up a practice email' : 'Set up a practice call';
      content = <>
        <p>Use the example details below. You will open the message inside this demo.</p>
        {isBank && <><label htmlFor="bank">Fictional bank</label>
          <select id="bank" value={bank} onChange={event => setBank(event.target.value)}><option>Alder Bank</option><option>Fern Bank</option></select></>}
        <label htmlFor="contact">Practice {isBank ? 'email address' : 'phone number'}</label>
        <input id="contact" readOnly value={isBank ? 'learner@example.invalid' : '07700 900123'} />
        {isBank && <><label htmlFor="timing">When should the email arrive?</label>
          <select id="timing" value={timing} onChange={event => setTiming(event.target.value)}><option>Now</option><option>Tomorrow at 10:00</option></select></>}
        <div className="actions"><button type="button" disabled={busy} onClick={() => void run(async () => {
          const result = await api.beginVerification(isBank ? 'bank' : 'phone');
          sessionId.current = result.sessionId;
          setCode(result.code);
          move('verify');
        })}>Send a practice code</button></div>
      </>;
      break;
    case 'verify': {
      const channel = isBank ? 'email' : 'text message';
      title = 'Enter your practice code';
      step = journey === 'password' ? 3 : 2;
      content = <>
        <p>Open the simulated {channel}. Type its six-digit code below.</p>
        <details className="sample" key={`message-${codeVersion}`}><summary>Open practice {channel}</summary><p>Your practice code is <strong>{code}</strong>.</p></details>
        <form key={codeVersion} onSubmit={event => {
          const value = read(event, 'code').trim();
          void run(async () => {
            await api.verify(sessionId.current!, value);
            sessionId.current = null;
            setCode('');
            if (journey === 'password') finish(4, 'You signed in using a password and a second check. If a code arrives when you did not try to sign in, keep it private.');
            else move(isBank ? 'inbox' : 'call');
          });
        }}>
          <label htmlFor="code">Six-digit code</label>
          <input id="code" name="code" inputMode="numeric" autoComplete="off" maxLength={6} aria-invalid={!!error} aria-describedby="error" />
          <div className="actions"><button disabled={busy}>Check code</button>
            <button type="button" className="secondary" disabled={busy} onClick={() => void run(async () => {
              const result = await api.resend(sessionId.current!);
              setCode(result.code);
              setCodeVersion(version => version + 1);
            })}>Get a new code</button>
          </div>
        </form>
      </>;
      break;
    }
    case 'inbox': {
      const later = timing !== 'Now';
      title = later ? 'Your practice email is scheduled' : 'Your practice email is ready';
      step = 3;
      content = <><p>{later ? 'You chose tomorrow at 10:00. In this demo you can move straight to that time.' : 'Open the simulated inbox to read the message.'}</p>
        <button type="button" onClick={() => move('email')}>{later ? 'Jump to tomorrow' : 'Open inbox'}</button></>;
      break;
    }
    case 'email':
      title = 'Read the practice email';
      step = 4;
      content = <>
        <div className="sample"><p><strong>From</strong> · {bank} &lt;alerts@account-check.example.invalid&gt;</p>
          <p><strong>Subject</strong> · Your account will be locked today</p>
          <p>We noticed unusual activity. Sign in within 30 minutes to keep using your account.</p></div>
        <p>What would you do?</p>
        <div className="actions"><button onClick={() => finish(5, 'You chose a trusted route to check your account. The message used urgency and came from an unfamiliar domain.')}>Open my usual bank app</button>
          <PracticeButton onClick={() => move('login')}>Follow the email link</PracticeButton></div>
      </>;
      break;
    case 'login':
      title = `${bank} practice sign-in`;
      step = 5;
      content = <>
        <div className="sample"><p><strong>Address shown</strong> · account-check.example.invalid</p></div>
        <p>This pretend page is where the email link leads. Use the example details if you want to see what happens next.</p>
        <label htmlFor="example-user">Practice username</label><input id="example-user" readOnly value="practice-learner" />
        <label htmlFor="example-password">Practice password</label><input id="example-password" readOnly value="demo-only" />
        <div className="actions"><button onClick={() => finish(6, 'You noticed the unusual address before submitting. Open the bank through a trusted route.')}>Leave and check separately</button>
          <PracticeButton onClick={() => finish(6, 'A scammer could capture details submitted to a lookalike page. This demo used fictional details and sent nothing.')}>Submit example details</PracticeButton></div>
      </>;
      break;
    case 'call':
      title = 'An unexpected call';
      step = 3;
      content = <>
        <p>Read what the fictional caller says.</p>
        <div className="sample"><p><strong>Caller · Unknown number</strong></p>
          <p>“Hi, it’s Alex. My phone broke. I’m locked out and need help right away. Can you tell me your postcode or read me the six-digit code you just received?”</p></div>
        <p>How would you respond?</p>
        <div className="actions"><button onClick={() => finish(4, 'You used a number you already trust. A caller can claim to be family, and a code can give them access to an account.')}>Hang up and call Alex’s usual number</button>
          <PracticeButton onClick={() => finish(4, 'A postcode can help someone build a profile about you or answer identity checks. Call Alex on a number you know before sharing details.')}>Share the example postcode</PracticeButton>
          <PracticeButton onClick={() => finish(4, 'A caller could use a sign-in code to access an account. Only type a code into a sign-in you started yourself.')}>Share the example code</PracticeButton></div>
      </>;
      break;
    case 'quiz':
      title = 'A quiz asks about your first pet';
      content = <>
        <div className="sample"><p><strong>What kind of explorer are you?</strong></p><p>What was the name of your first pet? Use the example answer to see what happens.</p></div>
        <label htmlFor="pet">Example answer</label><input id="pet" readOnly value="Biscuit" />
        <p>How would you respond?</p>
        <div className="actions"><button onClick={() => finish(2, 'You kept an account recovery clue private. Think about where else you use the information a quiz asks for.')}>Skip the question</button>
          <PracticeButton onClick={() => finish(2, 'A public answer about a pet could help someone guess an account recovery answer. This demo kept the example in this tab.')}>Post the example answer</PracticeButton></div>
      </>;
      break;
    case 'password':
      title = 'Make an example password';
      content = <>
        <p>Make up a practice password or try three random words. Keep your real passwords private. The words generated here are for practice only.</p>
        <form onSubmit={event => {
          event.preventDefault();
          if (!password.trim()) {
            setError('Enter an example password or try three random words first.');
            return;
          }
          void run(async () => {
            const result = await api.createAccount(password);
            sessionId.current = result.sessionId;
            setPassword('');
            setVisible(false);
            move('signin');
          });
        }}>
          <label htmlFor="password">Practice password</label>
          <input id="password" value={password} onChange={event => setPassword(event.target.value)} type={visible ? 'text' : 'password'} autoComplete="off" maxLength={120} aria-describedby="strength error" />
          <p id="strength" role="status">{passwordFeedback(password)}</p>
          <div className="actions">
            <PracticeButton onClick={() => setVisible(!visible)}>{visible ? 'Hide password' : 'Show password'}</PracticeButton>
            <PracticeButton onClick={() => { setPassword(samplePassword()); setVisible(true); }}>Try three random words</PracticeButton>
            <button disabled={busy}>Practise signing in</button>
          </div>
        </form>
      </>;
      break;
    case 'signin':
      title = 'Sign in to your practice account';
      step = 2;
      content = <>
        <p>Type the example password you just made. The account name is filled in for you.</p>
        <label htmlFor="username">Practice username</label><input id="username" readOnly value="practice-learner" />
        <form onSubmit={event => {
          const value = read(event, 'password');
          void run(async () => {
            const result = await api.signIn(sessionId.current!, value);
            setCode(result.code);
            move('verify');
          });
        }}>
          <label htmlFor="sign-password">Practice password</label>
          <input id="sign-password" name="password" type="password" autoComplete="off" maxLength={120} aria-invalid={!!error} aria-describedby="error" />
          <div className="actions"><button disabled={busy}>Sign in</button>
            <button type="button" className="secondary" disabled={busy} onClick={() => start('password')}>Reset example password</button></div>
        </form>
      </>;
      break;
    case 'finish':
      title = 'What to remember';
      step = review.step;
      content = <>
        <div className="feedback"><p>{review.feedback}</p></div>
        <ul>{journeys[journey].takeaways.map(tip => <li key={tip}>{tip}</li>)}</ul>
        <p>Before you finish, say one thing you would do next time.</p>
        <div className="actions"><button onClick={leave}>Choose another journey</button>
          <PracticeButton onClick={() => start(journey)}>Practise again</PracticeButton></div>
      </>;
      break;
  }

  return <>
    <a className="skip" href="#main">Skip to content</a>
    <header className="top"><div className="wrap bar">
      <button type="button" className="brand" disabled={busy} onClick={leave}><span aria-hidden="true">✓</span> Safe Steps</button>
      <button type="button" className="secondary" aria-pressed={large} onClick={() => setLarge(!large)}>Larger text</button>
    </div></header>
    <div className="notice"><div className="wrap"><strong>Practice only.</strong> Every account, message and call in this demo is fictional.</div></div>
    <main id="main" className="wrap" tabIndex={-1}>
      <section aria-labelledby="welcome" hidden={screen !== 'home'}>
        <div className="hero">
          <div><h1 id="welcome">Build your<br />online confidence.</h1>
            <p>Try everyday situations at your own pace. Make a choice, see what happens and learn what to do on your own device.</p>
            <a className="button" href="#journeys">Choose a journey <span aria-hidden="true">↓</span></a></div>
          <div className="art" aria-hidden="true"><div className="device"><div className="speaker"></div><div className="check">✓</div><div className="lines"></div></div><span className="spark one">✦</span><span className="spark two">✦</span></div>
        </div>
        <h2 id="journeys" tabIndex={-1}>Choose a practice journey</h2>
        <div className="cards">{(Object.keys(journeys) as Journey[]).map(id => {
          const item = journeys[id];
          return <article className="card" key={id}><div className="icon" aria-hidden="true">{item.icon}</div><h3>{item.title}</h3><p>{item.description}</p>
            <button className="secondary" aria-label={`Start practice: ${item.title}`} onClick={event => {
              launchButton.current = event.currentTarget;
              start(id);
            }}>Start practice</button></article>;
        })}</div>
        <details className="help"><summary>Practising with someone?</summary><p>Let the learner choose and tap each answer. Ask what they noticed and what they would do next time. They can repeat any journey.</p></details>
      </section>
      {screen !== 'home' && <section id="practice" aria-labelledby="step-title">
        <button type="button" className="secondary" disabled={busy} onClick={leave}>← All journeys</button>
        <div className="panel" aria-busy={busy}>
          <p className="progress">{journeys[journey].title} · Step {step}</p>
          <h1 id="step-title" tabIndex={-1} ref={heading}>{title}</h1>
          <div key={screen}>{content}</div>
          <p className="error" id="error" role="alert">{error}</p>
        </div>
      </section>}
    </main>
    <footer className="wrap">Safe Steps · Build Day 2 <span>Practice sessions expire automatically. Use fictional details only.</span></footer>
  </>;
}

createRoot(document.getElementById('root')!).render(<App />);
