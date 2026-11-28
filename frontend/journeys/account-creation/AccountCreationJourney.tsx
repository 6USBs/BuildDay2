import { useState, type FormEvent } from 'react';
import type { Delivery } from '../../practice/api';
import { PasswordCoach } from '../../practice/PasswordCoach';
import { Step, type JourneyProps } from '../../practice/Step';
import { usePracticeSession } from '../../practice/usePracticeSession';
import { VerificationStep } from '../../practice/VerificationStep';
import { BasketSummary, ProductList, basketTotal } from './PracticeBasket';
import { DeliveryChoice } from '../../practice/DeliveryChoice';
import { ShoppingReview } from './ShoppingReview';
import { ShopAccountSteps } from './ShopAccountSteps';
import { details } from './details';
import './shop.css';

const shopName = 'Practice Shop';
const practiceEmail = 'jamie@example.invalid';
const checkoutStages = ['Basket', 'Account', 'Verify', 'Order'] as const;

function Help({ guided, message }: { guided: boolean; message: string }) {
  return guided ? <p>{message}</p> : (
    <details className="sample"><summary>Show a hint</summary><p>{message}</p></details>
  );
}

export function AccountCreationJourney({ busy, setBusy, onLeave, onComplete, contacts }: JourneyProps) {
  const [screen, setScreen] = useState<'shop' | 'basket' | 'details' | 'password' | 'email' | 'verify' | 'checkout' | 'account' | 'success'>('shop');
  const [guided, setGuided] = useState(true);
  const [basket, setBasket] = useState<string[]>([]);
  const [emailChoice, setEmailChoice] = useState<Delivery>();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [accountFeedback, setAccountFeedback] = useState('');
  const [basketPreview, setBasketPreview] = useState<typeof screen | null>(null);
  const session = usePracticeSession(setBusy);
  const journey = details.title;

  function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!password.trim()) {
      session.setError('Enter an example password or try three random words first.');
      return;
    }
    void session.beginShop(password, () => {
      setName('');
      setPassword('');
      setScreen('email');
    });
  }

  function removeProduct(id: string) {
    setBasket((items) => {
      const index = items.lastIndexOf(id);
      return items.filter((_, itemIndex) => itemIndex !== index);
    });
  }

  function renderScreen() {
    switch (screen) {
      case 'shop':
        return (
          <Step journey={journey} number={1} title="Find something you like">
            <p>Browse our practice products to get started.</p>
            <p id="account-mode">How would you like to practise?</p>
            <div className="actions" role="group" aria-labelledby="account-mode">
              <button type="button" className={guided ? undefined : 'secondary'}
                aria-pressed={guided} onClick={() => setGuided(true)}>
                Guided
              </button>
              <button type="button" className={guided ? 'secondary' : undefined}
                aria-pressed={!guided} onClick={() => setGuided(false)}>
                Independent
              </button>
            </div>
            <Help guided={guided} message="Add a product to your basket, then open the basket to check your items." />
            <ProductList basket={basket} add={(id) => setBasket((items) => [...items, id])} />
            <button className="shop-checkout-button" type="button" disabled={!basket.length}
              onClick={() => setScreen('basket')}>Review basket</button>
          </Step>
        );
      case 'basket':
        return (
          <Step journey={journey} number={2} title="Your basket">
            {basket.length ? (
              <>
                <BasketSummary basket={basket} remove={removeProduct} />
                <Help guided={guided} message="Check your basket, then create a practice account to continue." />
              </>
            ) : <p>Your basket is empty.</p>}
            <div className="actions">
              {basket.length > 0 && <button onClick={() => setScreen('details')}>Create an account</button>}
              <button className="secondary" onClick={() => setScreen('shop')}>Continue shopping</button>
            </div>
          </Step>
        );
      case 'details':
        return (
          <DeliveryChoice
            journey={journey}
            step={3}
            channel="email"
            practiceEmail={practiceEmail}
            busy={busy}
            error={session.error}
            registrationDetails={(
              <>
                <p>Use a fictional name for this practice account.</p>
                <Help guided={guided} message="Type a made-up name and choose where to receive your verification code later." />
                <label htmlFor="practice-name">Practice name (for example, Jamie Reed)</label>
                <input id="practice-name" value={name} maxLength={80} autoComplete="off" required
                  aria-invalid={!!session.error} aria-describedby="error"
                  onChange={(event) => setName(event.target.value)} />
              </>
            )}
            onSend={(delivery) => {
              if (!name.trim()) {
                session.setError('Enter a made-up name, such as Jamie Reed.');
                return;
              }
              session.setError('');
              setEmailChoice(delivery);
              setScreen('password');
            }}
          />
        );
      case 'password':
        return (
          <Step journey={journey} number={4} title="Create a practice password" busy={busy} error={session.error}>
            <p>Make up a practice password.</p>
            <form onSubmit={submitPassword}>
              <PasswordCoach password={password} onChange={setPassword} />
              <details className="sample shop-password-tips">
                <summary>Password tips</summary>
                <ul>
                  <li>Choose unrelated words you can remember. Leave out birthdays, names and familiar phrases.</li>
                  <li>Use a unique password for every account so a leak from one service can’t expose your other accounts.</li>
                  <li>A password manager can create and remember a different password for each account.</li>
                </ul>
                {guided && <p>Try the three-word example, change one word, and see what the feedback says.</p>}
              </details>
              <div className="actions"><button disabled={busy}>Continue to email verification</button></div>
            </form>
          </Step>
        );
      case 'email':
        if (emailChoice) {
          const live = emailChoice.delivery === 'email';
          return (
            <Step journey={journey} number={5} title="Let’s verify your email address" busy={busy} error={session.error}>
              <div className="sample shop-delivery-card">
                <div>
                  <h2>{live ? 'Your email inbox' : 'Practice inbox'}</h2>
                  <p>{live ? emailChoice.destination : practiceEmail}</p>
                </div>
                <button type="button" className="secondary" disabled={busy} onClick={() => {
                  session.setError('');
                  setEmailChoice(undefined);
                }}>Change method</button>
              </div>
              {live && <p>Sending the code shares this address with Brevo to deliver the verification code.</p>}
              <div className="actions">
                <button type="button" disabled={busy} onClick={() => {
                  void session.changeDelivery(emailChoice, () => {
                    setEmailChoice(undefined);
                    setScreen('verify');
                  });
                }}>{live ? 'Send my training code' : 'Send a practice email code'}</button>
              </div>
            </Step>
          );
        }
        return (
          <DeliveryChoice journey={journey} step={5} channel="email" practiceEmail={practiceEmail}
            busy={busy} error={session.error} retryingLive={session.liveChannel === 'email'}
            onSend={(delivery) => void session.changeDelivery(delivery, () => setScreen('verify'))} />
        );
      case 'verify':
        return (
          <VerificationStep
            journey={journey}
            step={6}
            channel="email"
            busy={busy}
            session={session}
            emailSender={shopName}
            guided={guided}
            keepSession
            onLiveResend={() => {
              session.setError('');
              setScreen('email');
            }}
            onUseSimulation={() => void session.changeDelivery({ delivery: 'simulated' }, () => {})}
            onExpired={() => {
              session.reset();
              setScreen('details');
            }}
            onVerified={() => setScreen('checkout')}
          />
        );
      case 'checkout':
        return (
          <Step journey={journey} number={7} title="Practice account created">
            <p>Email verification is complete. Review your basket and place the simulated order when you’re ready.</p>
            <h2>Order summary</h2>
            <BasketSummary basket={basket} />
            {accountFeedback && <p className="feedback">{accountFeedback}</p>}
            <div className="actions">
              <button onClick={() => {
                session.reset();
                onComplete();
                setScreen('success');
              }}>Place practice order</button>
              <button className="secondary" onClick={() => setScreen('account')}>Practise signing back in</button>
            </div>
          </Step>
        );
      case 'account':
        return (
          <ShopAccountSteps
            busy={busy}
            contacts={contacts}
            guided={guided}
            session={session}
            onExpired={() => {
              session.reset();
              setScreen('details');
            }}
            onDone={(feedback) => {
              session.setError('');
              setAccountFeedback(feedback);
              setScreen('checkout');
            }}
          />
        );
      case 'success':
        return (
          <ShoppingReview
            title={journey}
            takeaways={details.takeaways}
            basket={basket}
            guided={guided}
            onLeave={onLeave}
            onReplay={(guidedMode) => {
              setBasket([]);
              setAccountFeedback('');
              setBasketPreview(null);
              setGuided(guidedMode);
              setScreen('shop');
            }}
          />
        );
    }
  }

  const previewOpen = basketPreview === screen;
  const stage = screen === 'shop' || screen === 'basket' ? 0
    : screen === 'details' || screen === 'password' ? 1
      : screen === 'email' || screen === 'verify' ? 2 : 3;
  const basketLabel = `Basket (${basket.length})${basket.length ? ` · ${basketTotal(basket)}` : ''}`;

  return (
    <div className="shop-shell">
      <header className="shop-header">
        <strong>{shopName}</strong>
        {screen === 'basket' ? (
          <span role="status">{basketLabel}</span>
        ) : screen !== 'success' && (
          <button
            type="button"
            aria-expanded={screen === 'shop' ? undefined : previewOpen}
            aria-controls={screen === 'shop' ? undefined : 'shop-basket-preview'}
            onClick={() => {
              if (screen === 'shop') setScreen('basket');
              else setBasketPreview(previewOpen ? null : screen);
            }}
          >
            <span aria-hidden="true">🛒</span>
            <span role="status">{basketLabel}</span>
          </button>
        )}
      </header>
      <ol className="shop-stages" aria-label="Shop progress">
        {checkoutStages.map((label, index) => (
          <li key={label} aria-current={index === stage ? 'step' : undefined}>
            {label}<span className="shop-stage-number"> · {index + 1} of {checkoutStages.length}</span>
          </li>
        ))}
      </ol>
      <section id="shop-basket-preview" className="shop-basket-preview" hidden={!previewOpen}
        aria-labelledby="shop-basket-preview-title">
        {previewOpen && (
          <>
            <h2 id="shop-basket-preview-title">Basket</h2>
            <BasketSummary basket={basket} />
          </>
        )}
      </section>
      {renderScreen()}
    </div>
  );
}
