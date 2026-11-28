import type { Journey } from '../journeys';
import './journeyIcons.css';

export function JourneyIcon({ journey }: { journey: Journey }) {
  return (
    <div className={`journey-icon journey-icon--${journey}`} aria-hidden="true">
      <span />
    </div>
  );
}
