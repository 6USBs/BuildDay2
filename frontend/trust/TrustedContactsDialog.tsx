import { useRef, useState } from 'react';
import { PracticeButton } from '../practice/Step';
import { exampleContacts, readPracticeContact, type TrustedContact } from './contacts';
import './trustedContacts.css';

type Props = {
  contacts: readonly TrustedContact[];
  onChange: (contacts: TrustedContact[]) => void;
};

const empty: TrustedContact = { name: '', email: '', phone: '' };

export function TrustedContactsDialog({ contacts, onChange }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(empty);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  function update(field: keyof TrustedContact, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    setError('');
  }

  return (
    <>
      <button
        type="button"
        className="journey-tool-button trusted-trigger"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
      >
        <span className="trusted-icon" aria-hidden="true" />
        <span>Trusted contacts</span>
      </button>
      <dialog
        ref={dialog}
        className="trusted-dialog"
        aria-labelledby="trusted-contacts-title"
        onClose={() => {
          setDraft(empty);
          setError('');
          setStatus('');
        }}
      >
        <div className="trusted-dialog-header">
          <h2 id="trusted-contacts-title">Trusted contacts</h2>
          <PracticeButton onClick={() => dialog.current?.close()}>Close</PracticeButton>
        </div>
        <p>Make a practice list of people and services you know. Use made-up details only.</p>
        <form
          autoComplete="off"
          onSubmit={(event) => {
            event.preventDefault();
            setStatus('');
            try {
              const contact = readPracticeContact(new FormData(event.currentTarget));
              if (contacts.some((saved) => saved.name.toLowerCase() === contact.name.toLowerCase())) {
                throw new Error('That name is already on the list.');
              }
              onChange([...contacts, contact]);
              setStatus(`${contact.name} added to trusted contacts.`);
              setDraft(empty);
              setError('');
            } catch (failure) {
              setError(failure instanceof Error ? failure.message : 'Check the practice details.');
            }
          }}
        >
          <label htmlFor="trusted-example">Fill in an example</label>
          <select
            id="trusted-example"
            value=""
            onChange={(event) => {
              const example = exampleContacts.find((contact) => contact.name === event.target.value);
              if (example) {
                setDraft(example);
                setError('');
              }
            }}
          >
            <option value="">Choose an example</option>
            {exampleContacts.map((example) => (
              <option key={example.name}>{example.name}</option>
            ))}
          </select>
          <label htmlFor="trusted-name">Name</label>
          <input
            id="trusted-name"
            name="name"
            value={draft.name}
            maxLength={48}
            onChange={(event) => update('name', event.target.value)}
            required
          />
          <label htmlFor="trusted-email">Practice email</label>
          <input
            id="trusted-email"
            name="email"
            type="email"
            value={draft.email}
            maxLength={100}
            placeholder="sam@example.invalid"
            onChange={(event) => update('email', event.target.value)}
          />
          <label htmlFor="trusted-phone">Practice phone number</label>
          <input
            id="trusted-phone"
            name="phone"
            type="tel"
            value={draft.phone}
            maxLength={22}
            placeholder="07700 900123"
            onChange={(event) => update('phone', event.target.value)}
          />
          <p className="error" role="alert">
            {error}
          </p>
          <div className="actions">
            <button type="submit">Add contact</button>
          </div>
        </form>
        <p role="status">{status}</p>
        {contacts.length > 0 && (
          <ul className="trusted-list" aria-label="Saved practice contacts">
            {contacts.map((contact) => (
              <li key={contact.name}>
                <div>
                  <strong>{contact.name}</strong>
                  {contact.email && <span>{contact.email}</span>}
                  {contact.phone && <span>{contact.phone}</span>}
                </div>
                <button
                  type="button"
                  className="secondary"
                  aria-label={`Remove ${contact.name}`}
                  onClick={() => {
                    onChange(contacts.filter((saved) => saved !== contact));
                    setStatus(`${contact.name} removed.`);
                  }}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className="trusted-note">This list stays in this tab until you reload or close it.</p>
      </dialog>
    </>
  );
}
