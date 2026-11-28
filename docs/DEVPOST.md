# Secure Step

![Secure Step. Practise online tasks with confidence. Illustrated phone, email and quiz cards.](secure-step-devpost-cover.png)

**Practise online tasks with confidence, from creating an account to checking a suspicious message.**

Build Day 2 · Digital Safety

[Try Secure Step](https://6usbs.github.io/BuildDay2/) · [View the code](https://github.com/6USBs/BuildDay2)

## Inspiration

A sign-in code arrives. Is it for the account you just opened, or is someone trying to get into your account? We built **Secure Step** for older adults who want to practise that kind of decision at their own pace.

## What it does

Learners choose from **eight interactive activities** covering accounts and sign-in, spotting scams, and privacy and sharing. They can start with guidance and replay an activity independently.

In the call demo, someone claiming to be Sam asks for a code. The learner hangs up and chooses which number to call. Picking the recent caller’s number gives them a hint and another try. Picking Sam’s saved number rehearses a step they can use on their own phone.

## How we built it

We built the browser experience with **React, TypeScript and Vite**, and the verification backend with **Python and Flask**. Temporary practice account state stays in memory. Trusted contacts and learning-check answers stay in the browser tab. The public demo uses simulated delivery by default. Approved pilot recipients can explicitly request a code through **Brevo** for email or **Twilio Verify** for SMS.

## Challenges we ran into

The shop, inbox and phone call needed to feel familiar and stay easy to read on a small screen. We kept the details learners need to make a choice. Connecting sign-up, sign-in and recovery also meant carrying a fictional account across the exercise and clearing it when practice ends.

## Accomplishments that we're proud of

- **A complete practice account journey.** Add an item to a fictional basket, create an account, verify it, sign back in, and recover access to that same account.
- **A trusted callback learners can rehearse.** Compare a recent caller’s number with a saved contact and try again after a hint.
- **A way to check whether the lesson transfers.** Try different scenarios before and after practice. Record the learner’s choice and confidence separately.

## What we learned

Designing a useful exercise starts with the action we want someone to remember. For an unexpected code, ask **“Did I start this sign-in?”** For a suspicious call, ask **“Which number would I use to check?”**

## What's next for Secure Step

We’ll test with a small group of older learners and see whether they choose a trusted route in a fresh scenario without prompting. Our first-100-user plan is **five community hosts reaching 20 learners each**. We’ll explore council or sponsor funding for workshops so the simulator can stay free for learners.

**Built with**

React, TypeScript, Vite, Python, Flask, GitHub Pages, Brevo, Twilio Verify
