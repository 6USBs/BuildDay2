# Safe Steps

Safe Steps is a Build Day 2 prototype for practising online safety. It is designed for learners to use on a phone or computer, independently or with a facilitator.

## Run the demo

Open `index.html` in a browser. The prototype uses HTML, CSS and JavaScript and needs no installation, accounts or external services.

## Walk through a journey

1. Start **A bank email**. Choose Alder Bank or Fern Bank and a simulated delivery time. The example email address is already filled in.
2. Send a practice code, open the simulated message and enter its six digits. Try a wrong code first to see how the learner can recover.
3. If you chose tomorrow, select **Jump to tomorrow**. Open the inbox and notice the urgent deadline and unfamiliar sender.
4. Follow the practice link and submit the prefilled example details to see the consequences. Repeat the journey and choose **Open my usual bank app** to practise checking through a trusted route.
5. Ask the learner to name one thing they would do if an urgent message arrived on their own device.

The other journeys cover an impersonation call with simulated SMS verification, a quiz that asks for an account recovery clue, and a password exercise with sign-in, a reset option and a second verification step. Each choice ends with feedback and habits to try. The **Larger text** control is available throughout.

## Demo privacy

All contacts, services, messages and calls are fictional. The site uses prefilled sample contact details and asks learners to make up a practice password. The generated three-word samples are for teaching. Choices and the temporary practice password live in browser memory. The password clears after successful sign-in or reset, and leaving the journey or reloading discards its state. The app uses no storage, analytics or messaging API.

## Later real-device practice

Keep the scam scenarios inside the simulator. With consent, a future version could send a plainly labelled training verification code to a device the learner controls.

- Generate a short-lived, single-use code on the server. Hold a protected verifier and challenge ID for only as long as needed, limit sends and guesses, and invalidate the previous code on resend. Give learners a way to cancel and clear expired challenges automatically.
- Use the address or number only to hand the verification message to the provider. Discard it from the application after handoff. Keep contact details and codes out of URLs, logs, analytics and backups. Any later scheduled real message would require temporary contact retention until delivery, with cancellation and a clear deletion deadline.
- Review the provider’s processing, retention, access controls and deletion options before a pilot. Tell learners who receives their contact details and how long each party keeps them. Budget for per-message charges, any sender setup fees and the cost of retries. Keep provider credentials on the server and restrict their access.

## Community pilot

Test with a small group of learners and volunteer facilitators on their own smartphones. Ask learners to complete the bank journey, recover from a wrong code and explain how they would check a suspicious message. Record where prompts or facilitator help were needed and ask for a simple confidence rating before and after. Include participants who use larger text, screen readers or keyboard navigation. Revise the confusing steps before testing real-device verification.
