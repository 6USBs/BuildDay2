import { useState } from 'react';
import { Step, type JourneyProps } from '../../practice/Step';
import { ScenarioCard } from '../../practice/ScenarioCard';
import { details } from './details';
import './permissions.css';

const sceneImage = new URL('./images/camera.svg?no-inline', import.meta.url).href;

const permissions = [
  { id: 'location', label: 'Location', hint: 'Find where you are.' },
  { id: 'contacts', label: 'Contacts', hint: 'Read your address book.' },
  { id: 'camera', label: 'Camera', hint: 'Take a photo.' },
] as const;
type Permission = (typeof permissions)[number]['id'];

export function AppPermissionsJourney({ finish }: JourneyProps) {
  const [allowed, setAllowed] = useState<Permission[]>([]);
  const [settings, setSettings] = useState(false);
  const [chosenWell, setChosenWell] = useState(false);

  return (
    <Step
      journey={details.title}
      title={settings ? 'Change a permission' : 'Take a photo with Willow Photos'}
      number={settings ? 2 : 1}
    >
      {settings ? (
        <p>You’ve finished taking photos. Turn off camera access if it’s on.</p>
      ) : (
        <ScenarioCard kind="settings" image={sceneImage}>
          <p>Willow Photos asks for three permissions. Which does it need to take a photo?</p>
        </ScenarioCard>
      )}
      <fieldset className="permissions">
        <legend>{settings ? 'Practice settings' : 'Allow access to'}</legend>
        {permissions.map(({ id, label, hint }) => (
          <label className="permission" key={id}>
            <input
              type="checkbox"
              checked={allowed.includes(id)}
              onChange={(event) => {
                const checked = event.target.checked;
                setAllowed((current) =>
                  checked ? [...current, id] : current.filter((option) => option !== id),
                );
              }}
            />
            <span>
              <strong>{label}</strong>
              <span>{hint}</span>
            </span>
          </label>
        ))}
      </fieldset>
      {settings ? (
        <button
          type="button"
          onClick={() =>
            finish(
              3,
              allowed.length
                ? 'Some access is still on. Check whether the app needs it now.'
                : chosenWell
                  ? 'You allowed just the camera, then turned access off when you finished.'
                  : 'You turned off access. For a photo, camera access alone is enough.',
            )
          }
        >
          Save choices
        </button>
      ) : (
        <button
          type="button"
          onClick={() => {
            setChosenWell(allowed.length === 1 && allowed.includes('camera'));
            setSettings(true);
          }}
        >
          Open practice settings
        </button>
      )}
    </Step>
  );
}
