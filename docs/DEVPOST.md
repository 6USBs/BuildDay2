# Secure Step

**Tagline**

Practise online tasks with confidence, from creating an account to checking a suspicious message.

**Hackathon track**

Build Day 2 · Digital Safety

## Inspiration

A sign-in code arrives. Is it for the account you just opened, or is someone trying to get into your account? For an older adult who already asks for help with unfamiliar online tasks, that moment can be enough to stop. We built Secure Step to give people a place to practise those decisions at their own pace.

## What it does

Secure Step is a browser-based simulator with eight activities covering account creation, passwords, sign-in codes, account recovery, scam calls, suspicious emails, shopping scams, and privacy.

Our favourite demo starts with a call from someone claiming to be Sam. The learner hangs up and chooses which number to call. Picking the recent caller’s number gives them a hint and another try. Picking Sam’s saved number lets them rehearse the action they can take on their own phone.

Learners can also shop at a fictional store, create an account, retrieve a simulated email code, sign back in, and reset the same account. They can use guided hints on their first attempt and try independently on a replay.

## How we built it

We used React, TypeScript, Vite, Python, and Flask. Flask checks practice codes and keeps temporary account state in memory. Trusted contacts and learning-check answers stay in the browser tab. The public demo uses simulated delivery by default. An optional pilot supports explicitly requested codes for approved recipients through Twilio Verify and SendGrid.

## Challenges we ran into

We wanted the shop, inbox and phone call to feel familiar and remain easy to read on a small screen. We had to decide which details helped learners make a choice and which added clutter. Connecting sign-up, sign-in and recovery also meant keeping the same fictional account available during practice while clearing its temporary data afterwards.

## Accomplishments that we're proud of

We built a complete practice shop journey where learners can create an account, verify it, sign back in and recover access. We also turned “call back on a number you trust” into something learners can actually try. They can compare a recent caller’s number with a saved contact, make a choice and try again after a hint.

## What we learned

While designing the exercises, we found it useful to ask what action a learner should rehearse. For an unexpected code, the useful question is “Did I start this sign-in?” For a suspicious call, it’s “Which number would I use to check?” Completion and confidence are different, so our before-and-after check records the learner’s choice and how sure they felt separately.

## What's next for Secure Step

We’ll start with a small group of older learners in County Durham. We want to see whether they can choose a trusted route in a fresh scenario without prompting, and how confident they feel doing it. Our first-100-user plan is five community hosts reaching 20 learners each. We’d like to test whether a council programme or sponsor will fund workshop delivery while keeping the simulator free for learners.

**Built with**

React, TypeScript, Vite, Python, Flask, GitHub Pages, Twilio Verify, SendGrid

**Try it out**

[Live demo](https://6usbs.github.io/BuildDay2/) · [GitHub repository](https://github.com/6USBs/BuildDay2)

**Demo video**

Add the demo recording link here once it’s available.
