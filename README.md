# Safe Steps

Safe Steps is a Build Day 2 prototype for practising online safety. It is designed for learners to use on a phone or computer, independently or with a facilitator.

## Run the demo

Install Node.js 22.12 or later and Python 3.10 or later. The React and TypeScript app is in `frontend/`. The Flask API is in `backend/server.py`.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements.txt
npm ci
npm run api
```

In a second terminal, run `npm run dev` and open the local URL printed by Vite (usually http://localhost:5173). Vite forwards API requests to Flask on port 3000. You can also start Flask directly with `.venv/bin/python backend/server.py`.

For a single-server demo, run `npm run build`, then `npm start` and open http://127.0.0.1:3000. Stop the development API first if it is still running.

## Walk through a journey

1. Start **A bank email**. Choose Alder Bank or Fern Bank and a simulated delivery time. The example email address is already filled in.
2. Send a practice code, open the simulated message and enter its six digits. Try a wrong code first to see how the learner can recover.
3. If you chose tomorrow, select **Jump to tomorrow**. Open the inbox and notice the urgent deadline and unfamiliar sender.
4. Follow the practice link and submit the prefilled example details to see the consequences. Repeat the journey and choose **Open my usual bank app** to practise checking through a trusted route.
5. Ask the learner to name one thing they would do if an urgent message arrived on their own device.

The other journeys cover an impersonation call with simulated SMS verification, a quiz that asks for an account recovery clue, and a password exercise with sign-in, a reset option and a second verification step. Each choice ends with feedback and habits to try. The **Larger text** control is available throughout.

## Demo privacy

All contacts, services, messages and calls are fictional. The site uses prefilled sample contact details and asks learners to make up a practice password. The generated three-word samples are for teaching. The browser sends the practice password to the Python API to set up and verify sign-in. Python holds a keyed digest, a simulated code and an opaque session ID in memory. It removes the digest after sign-in and clears the session after verification, when the learner leaves the journey, or when it expires after 15 minutes. A reload attempts to discard the session too. The app uses no database, analytics or messaging provider.

## Later real-device practice

Keep the scam scenarios inside the simulator. With consent, a future version could send a plainly labelled training verification code to a device the learner controls.

- Generate a short-lived, single-use code on the server. Hold a protected verifier and challenge ID for only as long as needed, limit sends and guesses, and invalidate the previous code on resend. Give learners a way to cancel and clear expired challenges automatically.
- Use the address or number only to hand the verification message to the provider. Discard it from the application after handoff. Keep contact details and codes out of URLs, logs, analytics and backups. Any later scheduled real message would require temporary contact retention until delivery, with cancellation and a clear deletion deadline.
- Review the provider’s processing, retention, access controls and deletion options before a pilot. Tell learners who receives their contact details and how long each party keeps them. Budget for per-message charges, any sender setup fees and the cost of retries. Keep provider credentials on the server and restrict their access.

## Community pilot

Test with a small group of learners and volunteer facilitators on their own smartphones. Ask learners to complete the bank journey, recover from a wrong code and explain how they would check a suspicious message. Record where prompts or facilitator help were needed and ask for a simple confidence rating before and after. Include participants who use larger text, screen readers or keyboard navigation. Revise the confusing steps before testing real-device verification.

---

## Hackathon brief · Build Day 2

## Context

We are building an application for the "Build Day 2" Hackathon.
We are competing in the "Digital safety" track.
The goal is to helping people feel safe and confident online.

### The problem

Many people in our communities lack the confidence to use everyday online services. This is particularly true for some older adults, digitally excluded people and people who may be vulnerable to scams or online harm. Tasks that others take for granted—signing in to online banking, accessing NHS services, shopping or managing an account—can feel confusing and risky.Fear of making a mistake, losing money, sharing personal information or being scammed can prevent people from accessing useful services. Guidance alone is not always enough: people need a safe place to practise,make mistakes, try again and build confidence at their own pace.

### The concept

We envisage a safe, easy-to-use training experience that allows people to practise the steps they encounter when accessing online services. For example, someone could create a practice account, choose a password,receive a verification code, complete multi-factor authentication (MFA) and sign in successfully. The experience should look and feel familiar, without connecting to a real bank, NHS account or retailer.For a future community-ready version, we would like learners to be able to use their own device, their real email address and their own mobile phone number. Receiving a genuine verification message on a familiar device could make the learning more meaningful. Learners must be clearly reassured that their contact details will not be saved in the training system: information should be used only as needed to send and check a code, then promptly discarded, with no retained account profile. Any email or SMS provider involved must also be considered when explaining how data is handled.The concept could also introduce password managers, passkeys and safe account recovery in plain language.This is an open challenge: students are encouraged to improve the concept or devise a different approach that better builds confidence.

### Your challenge: what we are looking for

Design and demonstrate a practical, accessible way for people with low digital confidence to practise using online services safely. Your solution might be a website, an interactive simulator, a guided learning experience ora different approach entirely. Focus on helping a real person move from anxiety and uncertainty to increased independence. A simulation is entirely sufficient for the hackathon; live email or SMS integration is not required.At a minimum, we would like you to consider:

- A safe, realistic practice journey, such as creating a training account, signing in, entering a verification code or recovering access.
- Simple, reassuring language with clear instructions, helpful feedback and no assumption of technical knowledge.
- Opportunities to learn key safety habits, including strong unique passwords, MFA, passkeys and recognising common scams.
- Accessibility for people with varied levels of literacy, vision, dexterity and confidence, including use on a smartphone.
- A design that can be used independently or supported by a volunteer, tutor or Digital Safety adviser.

### Important boundaries

- Never ask for real banking, NHS, shopping or email account passwords. Use fictional services and test data in the hackathon demonstration; simulated email and SMS messages are sufficient.
- Make it obvious that users are in a training environment; avoid any design that could be mistaken for a genuine service.
- Design for privacy from the outset. In a future live version, allow people to enter their real email address and mobile number for verification, but avoid persistent storage of those details. Minimise temporary processing,Digital Safety CIC
- Hackathon student brief prevent sensitive data appearing in logs, delete it promptly and provide an accurate, plain-English privacy explanation.
- Do not send real SMS or emails during the hackathon unless separately agreed with suitable consent and safeguards. If real messaging is proposed for future use, explain any third-party provider processing, costs and security controls.

### Ideas you could explore

These are prompts, not requirements: guided “practice bank” or “practice NHS” scenarios; a scam-spotting decision game; gentle step-by-step coaching; audio instructions; large-text or high-contrast modes; progress tracking without personal accounts; realistic error messages and recovery; or a facilitator dashboard for group workshops.

### What to present at the end of the hackathon

- A working prototype, clickable demonstration or convincing proof of concept.
- A walkthrough of one complete learner journey, including how the design works in a simulated demo and how real-device email/SMS practice could be implemented safely later.
- A walkthrough of one complete learner journey, including how the design protects users and their data.
- Your suggested next steps for testing and developing the idea with real community users.

### How we will judge success

We will value usefulness over technical complexity. Strong entries will be approachable for a first-time user, safe by design, inclusive, easy to explain, and realistic for a community organisation to trial and maintain. We will especially value practical ideas for future real-device verification without retaining participants’ personal details.Above all, show us how your idea helps someone feel more confident using the internet.The key question: How might we help someone practise online life safely, so they feel able to use real services with greater confidence?

## Main product

Our idea is to build an online platform that teaches elderly and vulnerable people how to safely interact with online services.
The platform should be easy to use, accessible, and with a mobile-first design.
The platform should provide an interactive learning experience to simulate some possibly dangerous everyday situation, and then explain to the users what went wrong and how to better act in the future.

### Features

- We offer a variety of tasks, called journey. the user can select from. Some examples include
  - A phishing email that leads the victim to click on a fake bank login page (we would need to also provide the login page)
  - A scam call collecting personal details impersonating a relative
  - An apparently innocent online personality quiz that is trying to extract valuable informations about the users (the kind of info used for security questions during logins)
  - An interactive password generator exercise that shows you the strength of the current password you input and provides some suggestions (like Three random words)
- Each journey should provide a full interactive pipeline and end with a page explaining what went wrong or useful information.
- Users can enrol by submitting the necessary information to partake in the journey. For example
  - For a bank phishing journey, the user should select the bank they want us to impersonate and enter their email. They can schedule when we should send the email. They must also prove they have access to that email using a quick code verification
  - For phone calls, the user must provide their phone number and a proof they have access to that phone via a quick code verification
