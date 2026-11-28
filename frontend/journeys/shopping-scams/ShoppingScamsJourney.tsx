import { useState } from 'react';
import { PracticeButton, Step, type JourneyProps } from '../../practice/Step';
import { details } from './details';
import './shoppingScams.css';

const sceneImage = new URL('./images/city-bike.svg?no-inline', import.meta.url).href;
type Screen = 'listing' | 'chat' | 'checkout' | 'transfer' | 'walk-away';

const outcomes = {
  checkout: {
    title: 'Review marketplace checkout',
    heading: 'Buyer protection for this practice listing',
    explanation: 'Willow Market can help if an eligible item isn’t handed over and you pay through its checkout. Check the listing and the terms before paying.',
    feedback: 'You checked what buyer protection covers before deciding whether to pay.',
  },
  transfer: {
    title: 'The bike isn’t handed over',
    heading: 'This payment was outside Willow Market',
    explanation: 'In this practice outcome the seller stops replying. The marketplace can’t use its buyer protection to recover the direct transfer. If this happens with real money, contact your bank promptly and report the seller.',
    feedback: 'A direct transfer can leave you without marketplace protection. Contact your bank promptly if you already sent money.',
  },
  'walk-away': {
    title: 'You walked away',
    heading: 'The purchase stopped here',
    explanation: 'The seller wanted payment outside the marketplace. You can leave the chat and look for another listing.',
    feedback: 'You can walk away when you’re uncomfortable with how a seller wants you to pay.',
  },
};

export function ShoppingScamsJourney({ finish }: JourneyProps) {
  const [screen, setScreen] = useState<Screen>('listing');
  const [guided, setGuided] = useState(true);
  const listing = (
    <div className="market-listing">
      <img src={sceneImage} alt="" width="160" height="108" />
      <div><h2>Used city bike</h2><p><strong>£45</strong> · Collection only</p><p>Good condition.</p></div>
    </div>
  );

  if (screen === 'listing') {
    return (
      <Step journey={details.title} title="A bike on Willow Market" number={1}>
        <div className="market-frame">
          <header className="market-header"><strong>Willow Market</strong><span>Practice listing</span></header>
          {listing}
        </div>
        <div className="actions" role="group" aria-label="How would you like to practise?">
          <button type="button" className={guided ? undefined : 'secondary'} aria-pressed={guided}
            onClick={() => setGuided(true)}>Guided</button>
          <button type="button" className={guided ? 'secondary' : undefined} aria-pressed={!guided}
            onClick={() => setGuided(false)}>Independent</button>
        </div>
        <div className="actions"><button type="button" onClick={() => setScreen('chat')}>Message seller</button></div>
      </Step>
    );
  }

  if (screen === 'chat') {
    const hint = 'Check where the money would go and who could help if the item isn’t handed over.';
    return (
      <Step journey={details.title} title="Messages with the seller" number={2}>
        <section className="market-frame" aria-label="Seller chat">
          <header className="market-header"><strong>Willow Market</strong><span>Seller chat</span></header>
          {listing}
          <ol className="market-chat">
            <li className="market-chat-learner"><strong>You</strong><p>Is the bike still available for collection?</p></li>
            <li><strong>Seller</strong><p>Yes, you can collect it tomorrow.</p></li>
            <li><strong>Seller</strong><p>Send me a bank transfer today and I’ll hold it. Pay me directly, outside Willow Market.</p></li>
          </ol>
        </section>
        {guided ? <p className="sample">{hint}</p> : <details className="sample"><summary>Show a hint</summary><p>{hint}</p></details>}
        <h2>What would you do?</h2>
        <div className="market-decisions">
          <button type="button" onClick={() => setScreen('checkout')}>Check payment and buyer protection</button>
          <button type="button" onClick={() => setScreen('transfer')}>Agree to pay directly</button>
          <button type="button" onClick={() => setScreen('walk-away')}>Walk away</button>
        </div>
      </Step>
    );
  }

  const outcome = outcomes[screen];
  return (
    <Step journey={details.title} title={outcome.title} number={3}>
      <section className="market-frame">
        <header className="market-header"><strong>Willow Market</strong><span>{screen === 'checkout' ? 'Practice checkout' : 'Practice outcome'}</span></header>
        {listing}
        <div className="market-outcome">
          {screen === 'checkout' && (
            <dl className="market-payment">
              <div><dt>Payment route</dt><dd>Willow Market checkout</dd></div>
              <div><dt>Amount due</dt><dd>£45</dd></div>
            </dl>
          )}
          <h2>{outcome.heading}</h2>
          <p>{outcome.explanation}</p>
        </div>
      </section>
      <div className="actions">
        <button type="button" onClick={() => finish(4, outcome.feedback)}>Review what you learned</button>
        <PracticeButton onClick={() => setScreen('chat')}>Return to seller chat</PracticeButton>
      </div>
    </Step>
  );
}
