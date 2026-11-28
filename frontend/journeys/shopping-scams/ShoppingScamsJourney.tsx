import { useState } from 'react';
import { PracticeButton, Step, type JourneyProps } from '../../practice/Step';
import { ScenarioCard } from '../../practice/ScenarioCard';
import { details } from './details';

const sceneImage = new URL('./images/city-bike.svg?no-inline', import.meta.url).href;

export function ShoppingScamsJourney({ finish }: JourneyProps) {
  const [contacted, setContacted] = useState(false);

  if (!contacted) {
    return (
      <Step journey={details.title} title="A bike on Willow Market" number={1}>
        <ScenarioCard kind="market" image={sceneImage}>
          <h2>Used city bike</h2>
          <p>
            <strong>£45</strong>
          </p>
          <p>Good condition. Collection only.</p>
        </ScenarioCard>
        <button type="button" onClick={() => setContacted(true)}>
          Read the seller’s reply
        </button>
      </Step>
    );
  }

  return (
    <Step journey={details.title} title="The seller asks for a bank transfer" number={2}>
      <div className="sample">
        <p>“Pay me directly today and I’ll hold the bike. Don’t pay through Willow Market.”</p>
      </div>
      <p>What would you do?</p>
      <div className="actions">
        <button
          type="button"
          onClick={() =>
            finish(
              3,
              'You kept the purchase on the marketplace. Check its buyer protection before paying.',
            )
          }
        >
          Pay only through the marketplace
        </button>
        <PracticeButton
          onClick={() =>
            finish(3, 'Paying outside the marketplace can leave you without its buyer protection.')
          }
        >
          Agree to a bank transfer
        </PracticeButton>
      </div>
    </Step>
  );
}
