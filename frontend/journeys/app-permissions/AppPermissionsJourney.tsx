import { useState, type ReactNode } from 'react';
import { PracticeButton, Step, type JourneyProps } from '../../practice/Step';
import { details } from './details';
import './permissions.css';

const cameraImage = new URL('./images/camera.svg?no-inline', import.meta.url).href;

const permissions = {
  camera: { label: 'Camera', request: 'To take a photo inside the app.', action: 'Take a photo' },
  location: { label: 'Location', request: 'To add a place to this photo.', action: 'Add a location tag' },
  contacts: { label: 'Contacts', request: 'To find people in your address book to share with.', action: 'Find people to share with' },
} as const;
type Permission = keyof typeof permissions;
type Access = 'denied' | 'once' | 'allowed';
type Screen = 'camera' | 'prompt' | 'blocked' | 'photo' | 'settings';

function PhoneScreen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="permission-phone">
      <div className="permission-phone-top"><span>9:41</span><span>Practice phone</span></div>
      <div className="permission-phone-app"><strong>{title}</strong></div>
      <div className="permission-phone-body">{children}</div>
    </div>
  );
}

export function AppPermissionsJourney({ finish }: JourneyProps) {
  const [screen, setScreen] = useState<Screen>('camera');
  const [requested, setRequested] = useState<Permission>('camera');
  const [access, setAccess] = useState<Record<Permission, Access>>({
    camera: 'denied', location: 'denied', contacts: 'denied',
  });
  const [photoTaken, setPhotoTaken] = useState(false);
  const [endedTemporaryAccess, setEndedTemporaryAccess] = useState(false);

  function request(permission: Permission) {
    setRequested(permission);
    setScreen('prompt');
  }

  function choose(choice: Access) {
    setAccess((current) => ({ ...current, [requested]: choice }));
    if (requested === 'camera') {
      setPhotoTaken(choice !== 'denied');
      setScreen(choice === 'denied' ? 'blocked' : 'photo');
    } else {
      setScreen('photo');
    }
  }

  function openSettings() {
    setEndedTemporaryAccess(Object.values(access).includes('once'));
    setAccess({
      camera: access.camera === 'once' ? 'denied' : access.camera,
      location: access.location === 'once' ? 'denied' : access.location,
      contacts: access.contacts,
    });
    setScreen('settings');
  }

  if (screen === 'camera') {
    return (
      <Step journey={details.title} title="Take a photo with Willow Photos" number={1}>
        <p>This is a simulated phone. Choose an action to see when an app might ask for permission.</p>
        <PhoneScreen title="Willow Photos">
          <div className="permission-viewfinder"><img src={cameraImage} alt="" width="160" height="108" /></div>
          <button type="button" onClick={() => request('camera')}>Take a practice photo</button>
        </PhoneScreen>
      </Step>
    );
  }

  if (screen === 'prompt') {
    const permission = permissions[requested];
    return (
      <Step journey={details.title} title="Respond to the permission request" number={requested === 'camera' ? 2 : 3}>
        <PhoneScreen title="Willow Photos">
          <div className="permission-prompt">
            <p className="permission-system-label">Permission request</p>
            <h2>Allow Willow Photos to access your {permission.label.toLowerCase()}?</h2>
            <p>{permission.request}</p>
            <div className="permission-prompt-options">
              <button type="button" className="secondary" onClick={() => choose('allowed')}>
                {requested === 'contacts' ? 'Allow' : 'While using the app'}
              </button>
              {requested !== 'contacts' && (
                <button type="button" className="secondary" onClick={() => choose('once')}>Only this time</button>
              )}
              <button type="button" className="secondary" onClick={() => choose('denied')}>Don’t allow</button>
            </div>
          </div>
        </PhoneScreen>
      </Step>
    );
  }

  if (screen === 'blocked') {
    return (
      <Step journey={details.title} title="Camera access is off" number={3}>
        <PhoneScreen title="Willow Photos">
          <p>The app can’t take a photo while camera access is off. You can ask again if you still want to take one.</p>
          <div className="actions">
            <button type="button" onClick={() => request('camera')}>Try taking a photo again</button>
            <PracticeButton onClick={openSettings}>Open practice settings</PracticeButton>
          </div>
        </PhoneScreen>
      </Step>
    );
  }

  if (screen === 'photo') {
    return (
      <Step journey={details.title} title="Your practice photo is ready" number={3}>
        <PhoneScreen title="Willow Photos">
          <div className="permission-photo" role="img" aria-label="A sample photo of green hills under a blue sky" />
          <p>{access.camera === 'once' ? 'You allowed the camera for this visit.' : 'You allowed the camera while using the app.'}</p>
          <h2>Optional photo features</h2>
          <p>Taking the photo used only the camera. Choose either feature if you want to see what it asks for.</p>
          <ul className="permission-features">
            {(['location', 'contacts'] as const).map((permission) => (
              <li key={permission}>
                <button type="button" className="secondary" onClick={() => request(permission)}>
                  {permissions[permission].action}
                </button>
                <span>{access[permission] === 'denied' ? 'Access off' : access[permission] === 'once' ? 'Allowed this time' : 'Access allowed'}</span>
              </li>
            ))}
          </ul>
          <button type="button" onClick={openSettings}>Close app and review permissions</button>
        </PhoneScreen>
      </Step>
    );
  }

  const stillAllowed = (Object.keys(permissions) as Permission[]).filter((id) => access[id] === 'allowed');
  return (
    <Step journey={details.title} title="Review access in Settings" number={4}>
      <p>Turn off any access you no longer want Willow Photos to have.</p>
      <PhoneScreen title="Settings › Willow Photos">
        {endedTemporaryAccess && <p className="sample">Access you allowed for this visit ended when you closed the app.</p>}
        <div className="permission-settings">
          {(Object.keys(permissions) as Permission[]).map((id) => (
            <div className="permission-setting" key={id}>
              <label htmlFor={`setting-${id}`}>{permissions[id].label}</label>
              <select id={`setting-${id}`} value={access[id]}
                onChange={(event) => {
                  const choice = event.target.value === 'allowed' ? 'allowed' : 'denied';
                  setAccess((current) => ({ ...current, [id]: choice }));
                }}>
                <option value="denied">Don’t allow</option>
                <option value="allowed">{id === 'contacts' ? 'Allow' : 'While using the app'}</option>
              </select>
            </div>
          ))}
        </div>
        <button type="button" onClick={() => finish(5, stillAllowed.length
          ? `You kept ${stillAllowed.map((id) => permissions[id].label.toLowerCase()).join(', ')} on. Check whether you still need that access.`
          : photoTaken
            ? 'You took a practice photo and left the app with no permissions still on.'
            : 'You left the app with no permissions on. You can allow camera access later if you want to take a photo.')}>
          Save choices
        </button>
      </PhoneScreen>
    </Step>
  );
}
