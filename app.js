'use strict';

const journeys = {
  bank: {
    title: 'A bank email', icon: '✉', description: 'Spot an urgent message and decide how to check it.',
    takeaways: ['Open your bank through your usual app or a bookmark you trust.', 'A deadline or threat can be a way to rush you. Pause and check the sender and the request.', 'Keep sign-in codes private. If you entered real details on a suspicious page, contact your bank through its official app or trusted phone number promptly.']
  },
  phone: {
    title: 'A family phone call', icon: '☎', description: 'Check who is calling before sharing details.',
    takeaways: ['Hang up and call on a number you already know.', 'If you cannot reach them, check with another person you trust.', 'Keep personal details and verification codes to yourself.']
  },
  quiz: {
    title: 'A personality quiz', icon: '?', description: 'Think about who can see the answers you share.',
    takeaways: ['A quiz can collect answers that help someone guess your security questions.', 'Skip questions about your first pet, school or other details you use to recover an account.', 'If you shared an answer you use for account recovery, review your recovery settings through the service directly.']
  },
  password: {
    title: 'A stronger password', icon: '⁕', description: 'Try three random words and practise signing in.',
    takeaways: ['Use a different password for each account. Three random words can make a password easier to remember.', 'A password manager can generate and store unique passwords for you.', 'Multi-factor authentication adds another check after your password. A passkey lets you sign in by unlocking your device with your face, fingerprint or PIN when the service supports it.']
  }
};

const home = document.querySelector('#home');
const practice = document.querySelector('#practice');
const steps = document.querySelector('#steps');
const cards = document.querySelector('#cards');
const textSize = document.querySelector('#text-size');
let session;
let launchButton;

function button(label, action, secondary = false) {
  const element = document.createElement('button');
  element.type = 'button';
  element.textContent = label;
  if (secondary) element.className = 'secondary';
  element.addEventListener('click', action);
  return element;
}

function screen(step, title, content) {
  steps.innerHTML = `<p class="progress"></p><h1 id="step-title" tabindex="-1"></h1>${content}<div class="actions"></div>`;
  steps.querySelector('.progress').textContent = `${journeys[session.id].title} · Step ${step}`;
  const heading = steps.querySelector('h1');
  heading.textContent = title;
  heading.focus();
  return steps.querySelector('.actions');
}

function finish(step, feedback) {
  const journey = journeys[session.id];
  const actions = screen(step, 'What to remember', `
    <div class="feedback"><p>${feedback}</p></div>
    <ul>${journey.takeaways.map(tip => `<li>${tip}</li>`).join('')}</ul>
    <p>Before you finish, say one thing you would do next time.</p>`);
  actions.append(button('Choose another journey', leave), button('Practise again', () => start(session.id), true));
}

function leave() {
  session = undefined;
  steps.replaceChildren();
  home.hidden = false;
  practice.hidden = true;
  launchButton.focus();
}

function start(id) {
  session = { id };
  home.hidden = true;
  practice.hidden = false;
  if (id === 'bank' || id === 'phone') enrol();
  if (id === 'quiz') showQuiz();
  if (id === 'password') passwordExercise();
}

function newCode() {
  return String(100000 + Math.floor(Math.random() * 900000));
}

function enrol() {
  const bank = session.id === 'bank';
  const actions = screen(1, bank ? 'Set up a practice email' : 'Set up a practice call', `
    <p>Use the example details below. You will open the message inside this demo.</p>
    ${bank ? '<label for="bank">Fictional bank</label><select id="bank"><option>Alder Bank</option><option>Fern Bank</option></select>' : ''}
    <label for="contact">Practice ${bank ? 'email address' : 'phone number'}</label>
    <input id="contact" readonly value="${bank ? 'learner@example.invalid' : '07700 900123'}">
    ${bank ? '<label for="timing">When should the email arrive?</label><select id="timing"><option>Now</option><option>Tomorrow at 10:00</option></select>' : ''}`);
  actions.append(button('Send a practice code', () => {
    session.bank = steps.querySelector('#bank')?.value;
    session.timing = steps.querySelector('#timing')?.value;
    verify(2, bank ? 'email' : 'text message', bank ? inbox : phoneCall);
  }));
}

function verify(step, channel, next) {
  const code = newCode();
  const actions = screen(step, 'Enter your practice code', `
    <p>Open the simulated ${channel}. Type its six-digit code below.</p>
    <details class="sample"><summary>Open practice ${channel}</summary><p>Your practice code is <strong>${code}</strong>.</p></details>
    <form id="verify" novalidate>
      <label for="code">Six-digit code</label>
      <input id="code" type="text" inputmode="numeric" autocomplete="off" maxlength="6" aria-describedby="code-error">
      <p id="code-error" class="error" role="alert"></p>
    </form>`);
  const submit = document.createElement('button');
  submit.textContent = 'Check code';
  submit.type = 'submit';
  submit.setAttribute('form', 'verify');
  actions.append(submit, button('Get a new code', () => verify(step, channel, next), true));
  steps.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    const input = steps.querySelector('#code');
    if (input.value.trim() === code) {
      next();
      return;
    }
    input.setAttribute('aria-invalid', 'true');
    steps.querySelector('#code-error').textContent = 'That code did not match. Open the practice message and try again.';
    input.focus();
  });
}

function inbox() {
  const later = session.timing !== 'Now';
  const actions = screen(3, later ? 'Your practice email is scheduled' : 'Your practice email is ready',
    later ? '<p>You chose tomorrow at 10:00. In this demo you can move straight to that time.</p>' : '<p>Open the simulated inbox to read the message.</p>');
  actions.append(button(later ? 'Jump to tomorrow' : 'Open inbox', bankEmail));
}

function bankEmail() {
  const actions = screen(4, 'Read the practice email', `
    <div class="sample">
      <p><strong>From</strong> · ${session.bank} &lt;alerts@account-check.example.invalid&gt;</p>
      <p><strong>Subject</strong> · Your account will be locked today</p>
      <p>We noticed unusual activity. Sign in within 30 minutes to keep using your account.</p>
    </div>
    <p>What would you do?</p>`);
  actions.append(
    button('Open my usual bank app', () => finish(5, 'You chose a trusted route to check your account. The message used urgency and came from an unfamiliar domain.')),
    button('Follow the email link', fakeLogin, true)
  );
}

function fakeLogin() {
  const actions = screen(5, `${session.bank} practice sign-in`, `
    <div class="sample"><p><strong>Address shown</strong> · account-check.example.invalid</p></div>
    <p>This pretend page is where the email link leads. Use the example details if you want to see what happens next.</p>
    <label for="example-user">Practice username</label><input id="example-user" readonly value="practice-learner">
    <label for="example-password">Practice password</label><input id="example-password" readonly value="demo-only">
    <p>What would you do now?</p>`);
  actions.append(
    button('Leave and check separately', () => finish(6, 'You noticed the unusual address before submitting. Open the bank through a trusted route.')),
    button('Submit example details', () => finish(6, 'A scammer could capture details submitted to a lookalike page. This demo used fictional details and sent nothing.'), true)
  );
}

function phoneCall() {
  const actions = screen(3, 'An unexpected call', `
    <p>Read what the fictional caller says.</p>
    <div class="sample"><p><strong>Caller · Unknown number</strong></p>
    <p>“Hi, it’s Alex. My phone broke. I’m locked out and need help right away. Can you tell me your postcode or read me the six-digit code you just received?”</p></div>
    <p>How would you respond?</p>`);
  actions.append(
    button('Hang up and call Alex’s usual number', () => finish(4, 'You used a number you already trust. A caller can claim to be family, and a code can give them access to an account.')),
    button('Share the example postcode', () => finish(4, 'A postcode can help someone build a profile about you or answer identity checks. Call Alex on a number you know before sharing details.'), true),
    button('Share the example code', () => finish(4, 'A caller could use a sign-in code to access an account. Only type a code into a sign-in you started yourself.'), true)
  );
}

function showQuiz() {
  const actions = screen(1, 'A quiz asks about your first pet', `
    <div class="sample"><p><strong>What kind of explorer are you?</strong></p>
    <p>What was the name of your first pet? Use the example answer to see what happens.</p></div>
    <label for="pet">Example answer</label><input id="pet" readonly value="Biscuit">
    <p>How would you respond?</p>`);
  actions.append(
    button('Skip the question', () => finish(2, 'You kept an account recovery clue private. Think about where else you use the information a quiz asks for.')),
    button('Post the example answer', () => finish(2, 'A public answer about a pet could help someone guess an account recovery answer. This demo kept the example in this tab.'), true)
  );
}

const words = [
  ['amber', 'anchor', 'apple', 'apron', 'badger', 'bamboo', 'basket', 'blossom', 'button', 'cactus', 'candle', 'carrot', 'castle', 'cherry', 'cloud', 'coral'],
  ['daisy', 'drum', 'eagle', 'fern', 'flute', 'forest', 'garden', 'goblet', 'hammer', 'harbour', 'hazel', 'hedge', 'island', 'jigsaw', 'kettle', 'kite'],
  ['lamp', 'lemon', 'marble', 'meadow', 'melon', 'moon', 'otter', 'pebble', 'pencil', 'piano', 'pillow', 'plum', 'quilt', 'river', 'spoon', 'willow']
];

function passwordExercise() {
  const actions = screen(1, 'Make an example password', `
    <p>Make up a practice password or try three random words. Keep your real passwords private. The words generated here are for practice only.</p>
    <label for="password">Practice password</label>
    <input id="password" type="password" autocomplete="off" maxlength="120" aria-describedby="strength">
    <p id="strength" role="status">Type an example to get feedback.</p>`);
  const input = steps.querySelector('#password');
  const strength = steps.querySelector('#strength');
  function updateStrength() {
    const value = input.value;
    const normalised = value.trim().toLowerCase();
    if (!normalised) {
      strength.textContent = 'Type an example to get feedback.';
    } else if (/password|qwerty|12345|^(.)\1+$/.test(normalised)) {
      strength.textContent = 'Easy to guess. Try unrelated words instead of common patterns.';
    } else if (value.length < 12) {
      strength.textContent = 'Short example. Try a longer password made from three unrelated words.';
    } else {
      strength.textContent = 'Good length. Choose unrelated words and use a different password for every account.';
    }
  }
  input.addEventListener('input', updateStrength);
  actions.append(
    button('Show password', event => {
      const visible = input.type === 'password';
      input.type = visible ? 'text' : 'password';
      event.currentTarget.textContent = visible ? 'Hide password' : 'Show password';
    }, true),
    button('Try three random words', () => {
      const picks = crypto.getRandomValues(new Uint8Array(words.length));
      input.value = words.map((list, i) => list[picks[i] % list.length]).join('-');
      input.type = 'text';
      actions.firstElementChild.textContent = 'Hide password';
      updateStrength();
    }, true),
    button('Practise signing in', () => {
      if (!input.value.trim()) {
        strength.textContent = 'Enter an example password or try three random words first.';
        input.focus();
        return;
      }
      session.password = input.value;
      signIn();
    })
  );
}

function signIn() {
  const actions = screen(2, 'Sign in to your practice account', `
    <p>Type the example password you just made. The account name is filled in for you.</p>
    <label for="username">Practice username</label><input id="username" readonly value="practice-learner">
    <form id="sign-in" novalidate>
      <label for="sign-password">Practice password</label>
      <input id="sign-password" type="password" autocomplete="off" maxlength="120" aria-describedby="sign-error">
      <p id="sign-error" class="error" role="alert"></p>
    </form>`);
  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.textContent = 'Sign in';
  submit.setAttribute('form', 'sign-in');
  actions.append(submit, button('Reset example password', () => {
    delete session.password;
    passwordExercise();
  }, true));
  steps.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    const input = steps.querySelector('#sign-password');
    if (input.value === session.password) {
      delete session.password;
      verify(3, 'text message', () => finish(4, 'You signed in using a password and a second check. If a code arrives when you did not try to sign in, keep it private.'));
      return;
    }
    input.setAttribute('aria-invalid', 'true');
    steps.querySelector('#sign-error').textContent = 'That password did not match. Try again or reset the example password.';
    input.focus();
  });
}

for (const [id, journey] of Object.entries(journeys)) {
  const article = document.createElement('article');
  article.className = 'card';
  article.innerHTML = `<div class="icon" aria-hidden="true">${journey.icon}</div><h3>${journey.title}</h3><p>${journey.description}</p>`;
  const launch = button('Start practice', () => {
    launchButton = launch;
    start(id);
  }, true);
  launch.setAttribute('aria-label', `Start practice: ${journey.title}`);
  article.append(launch);
  cards.append(article);
}

textSize.addEventListener('click', () => {
  const active = document.documentElement.classList.toggle('large');
  textSize.setAttribute('aria-pressed', String(active));
});
document.querySelector('#home-button').addEventListener('click', leave);
