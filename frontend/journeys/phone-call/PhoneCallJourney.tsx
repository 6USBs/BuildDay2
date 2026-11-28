import { useState } from 'react';
import { PracticeButton, Step, type JourneyProps } from '../../practice/Step';
import { usePracticeSession } from '../../practice/usePracticeSession';
import { VerificationStep } from '../../practice/VerificationStep';
import { CallbackCheck } from './CallbackCheck';
import { ScenarioCard } from '../../practice/ScenarioCard';
import { details } from './details';
import { useCallAudio } from './useCallAudio';
import { CompareContact } from '../../trust/CompareContact';
import { exampleContacts, unknownCallerNumbers, type TrustedContact } from '../../trust/contacts';

const sceneImage = new URL('./images/incoming-call.svg?no-inline', import.meta.url).href;

export function PhoneCallJourney({ busy, setBusy, finish, contacts }: JourneyProps) {
  const [screen, setScreen] = useState<'enrol' | 'verify' | 'ready' | 'ringing' | 'call' | 'callback'>(
    'enrol',
  );
  const session = usePracticeSession(setBusy);
  const audio = useCallAudio();
  const [contactName, setContactName] = useState('');
  const [callContact, setCallContact] = useState<{ contact: TrustedContact; saved: boolean } | null>(
    null,
  );
  const phoneContacts = contacts.filter((contact) => contact.phone);
  const saved = phoneContacts.find((contact) => contact.name === contactName);
  const contact = callContact?.contact ?? saved ?? exampleContacts[0];
  const isSavedContact = callContact?.saved ?? !!saved;
  const caller =
    contact.phone === unknownCallerNumbers[0] ? unknownCallerNumbers[1] : unknownCallerNumbers[0];
  const message = `Hi, it’s ${contact.name}. My phone broke. I need your help now. What’s your postcode? Can you read me the code you just got?`;

  if (screen === 'enrol') {
    return (
      <Step
        journey={details.title}
        number={1}
        title="Set up a practice call"
        busy={busy}
        error={session.error}
      >
        <p>Use the example details below.</p>
        <label htmlFor="contact">Practice phone number</label>
        <input id="contact" readOnly value="07700 900123" />
        <div className="actions">
          <button
            type="button"
            disabled={busy}
            onClick={() => void session.begin('phone', () => setScreen('verify'))}
          >
            Send a practice code
          </button>
        </div>
      </Step>
    );
  }

  if (screen === 'verify') {
    return (
      <VerificationStep
        journey={details.title}
        step={2}
        channel="text message"
        busy={busy}
        session={session}
        onVerified={() => setScreen('ready')}
      />
    );
  }

  if (screen === 'ready') {
    return (
      <Step journey={details.title} number={3} title="Ready for a practice call?">
        <p>You may hear a short ring.</p>
        {phoneContacts.length > 0 && (
          <>
            <label htmlFor="call-contact">Choose a contact for this practice call</label>
            <select
              id="call-contact"
              value={contactName}
              onChange={(event) => setContactName(event.target.value)}
            >
              <option value="">Sam (example)</option>
              {phoneContacts.map((savedContact) => (
                <option key={savedContact.name}>{savedContact.name}</option>
              ))}
            </select>
          </>
        )}
        <div className="actions">
          <button
            type="button"
            onClick={() => {
              setCallContact({ contact, saved: !!saved });
              audio.ring();
              setScreen('ringing');
            }}
          >
            Start the practice call
          </button>
        </div>
      </Step>
    );
  }

  if (screen === 'ringing') {
    return (
      <Step journey={details.title} number={3} title="Incoming practice call">
        <ScenarioCard kind="call" image={sceneImage}>
          <p>
            <strong>Unknown number</strong>
          </p>
          <p>{caller}</p>
        </ScenarioCard>
        <div className="actions">
          <button
            type="button"
            onClick={() => {
              audio.speak(message);
              setScreen('call');
            }}
          >
            Answer
          </button>
          <PracticeButton
            onClick={() => {
              audio.stop();
              finish(4, 'Call back on a number you already know.');
            }}
          >
            Decline
          </PracticeButton>
        </div>
      </Step>
    );
  }

  if (screen === 'callback') {
    return <CallbackCheck contact={contact} caller={caller} saved={isSavedContact} finish={finish} />;
  }

  return (
    <Step journey={details.title} number={4} title="An unexpected call">
      <div className="actions">
        <PracticeButton onClick={() => audio.speak(message)}>Replay caller</PracticeButton>
        <PracticeButton onClick={audio.stop}>Stop audio</PracticeButton>
      </div>
      <p role="status" className="error">
        {audio.audioError}
      </p>
      <div className="sample">
        <p>
          <strong>Caller · {caller}</strong>
        </p>
        <p>
          <strong>Transcript</strong>
        </p>
        <p>“{message}”</p>
      </div>
      <CompareContact
        name={contact.name}
        source={isSavedContact ? 'Saved contact' : 'Example contact'}
        incoming={caller}
        saved={contact.phone}
        channel="phone"
      />
      <p>How would you respond?</p>
      <div className="actions">
        <button
          type="button"
          onClick={() => {
            audio.stop();
            setScreen('callback');
          }}
        >
          Hang up and call {contact.name}
        </button>
        <PracticeButton
          onClick={() => finish(5, 'Even a postcode can help a scammer guess your personal details.')}
        >
          Share the example postcode
        </PracticeButton>
        <PracticeButton
          onClick={() => finish(5, 'Sharing a code could give the caller access to your account.')}
        >
          Share the example code
        </PracticeButton>
      </div>
    </Step>
  );
}
