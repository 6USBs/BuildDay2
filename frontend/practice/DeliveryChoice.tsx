import { useEffect, useState, type ReactNode } from 'react';
import { api, type Delivery, type LiveChannel } from './api';
import { Step } from './Step';
import './deliveryChoice.css';

type Props = {
  journey: string;
  step: number;
  channel: LiveChannel;
  practiceEmail?: string;
  busy: boolean;
  error: string;
  retryingLive?: boolean;
  initialDelivery?: Delivery;
  registrationDetails?: ReactNode;
  onSend: (delivery: Delivery) => void;
};

export function DeliveryChoice({
  journey, step, channel, practiceEmail, busy, error, retryingLive, initialDelivery, registrationDetails, onSend,
}: Props) {
  const [method, setMethod] = useState<'simulated' | 'live'>(
    retryingLive || initialDelivery?.delivery === channel ? 'live' : 'simulated',
  );
  const [enabled, setEnabled] = useState<boolean>();
  const [destination, setDestination] = useState(
    initialDelivery?.delivery === channel ? initialDelivery.destination : '',
  );
  const email = channel === 'email';
  const live = method === 'live';
  const isRegistration = registrationDetails !== undefined;

  useEffect(() => {
    let active = true;
    void api.deliveryOptions().then((options) => {
      if (active) setEnabled(options[channel]);
    }).catch(() => {
      if (active) setEnabled(false);
    });
    return () => { active = false; };
  }, [channel]);

  return (
    <Step journey={journey} number={step}
      title={isRegistration ? 'Enter your practice details' : email ? 'Let’s verify your email address' : 'Choose how to receive your sign-in code'}
      busy={busy} error={error}>
      {email && !isRegistration && <p>Send a six-digit code to the inbox you want to use to finish setting up your account.</p>}
      <form onSubmit={(event) => {
        event.preventDefault();
        if (live && !enabled) return;
        onSend(live ? { delivery: channel, destination: destination.trim() } : { delivery: 'simulated' });
      }}>
        {registrationDetails}
        <fieldset className="practice-options" disabled={busy}>
          <legend>{email ? 'Which email address would you like to use?' : 'How would you like to practise?'}</legend>
          <label>
            <input type="radio" name="delivery-method" checked={!live} onChange={() => {
              setMethod('simulated');
              setDestination('');
            }} />
            <span><strong>{email ? 'Use a practice inbox' : 'Use a practice text message'}</strong>
              Practise without sharing personal information.</span>
          </label>
          {(email || enabled || retryingLive) && (
            <label>
              <input type="radio" name="delivery-method" checked={live} onChange={() => setMethod('live')} />
              <span><strong>{email ? 'Use my own email address' : 'Send a code to my phone'}</strong>
                {enabled ? 'Receive a Secure Step training code.' : 'Requires live delivery.'}</span>
            </label>
          )}
        </fieldset>
        {!live ? (
          <>
            {email && (
              <>
                <label htmlFor="verify-practice-email">Your practice email address</label>
                <input id="verify-practice-email" type="email" value={practiceEmail} readOnly />
                <p>We’ll put a verification message in your virtual inbox. No real email will be sent.</p>
              </>
            )}
          </>
        ) : enabled ? (
          <>
            <label htmlFor="delivery-destination">{email ? 'Your email address' : 'Your mobile number, including country code'}</label>
            <input id="delivery-destination" type={email ? 'email' : 'tel'} value={destination}
              onChange={(event) => setDestination(event.target.value)} maxLength={email ? 254 : 16}
              autoComplete={email ? 'email' : 'tel'} aria-describedby="delivery-privacy" required />
            <p id="delivery-privacy">
              When you request a code, you agree to share this {email ? 'address with Brevo' : 'number with Twilio'} for delivery.
              {email ? ' Use an address you can open.' : ' Live SMS is limited to pilot recipients.'}
              {' '}You can switch to simulation at any time.
            </p>
          </>
        ) : (
          <div className="sample" role="status"><p>{enabled === undefined
            ? 'Checking whether live delivery is available…'
            : 'Live delivery is unavailable. Select the simulated option to receive a code.'}</p></div>
        )}
        {(!live || enabled) && (
          <div className="actions">
            <button disabled={busy}>
              {isRegistration ? 'Continue to password' : live ? 'Send my training code'
                : email ? 'Send a practice email code' : 'Open the practice text message'}
            </button>
          </div>
        )}
      </form>
    </Step>
  );
}
