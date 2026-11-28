import type { ReactNode } from 'react';
import './scenarioCard.css';

type Props = {
  image: string;
  kind: 'call' | 'email' | 'message' | 'account' | 'quiz' | 'market' | 'settings';
  children: ReactNode;
};

export function ScenarioCard({ image, kind, children }: Props) {
  return (
    <div className={`scenario-card scenario-card--${kind}`}>
      <div className="scenario-art">
        <img src={image} alt="" width="160" height="108" />
      </div>
      <div className="scenario-copy">{children}</div>
    </div>
  );
}
