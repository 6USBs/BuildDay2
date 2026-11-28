# Secure Step

**Practise online tasks with confidence.**

Secure Step is a Build Day 2 prototype for practising online safety. It is designed for learners to use on a phone or computer, independently or with a facilitator.

[Setup and run instructions for Flask and React](docs/SETUP.md), including a demo walkthrough.

## Demo privacy

All contacts, services, messages and calls are fictional. Trusted contacts, example sign-up details, and learning-check answers stay in browser memory and clear when the tab reloads or closes. Flask checks simulated codes and made-up passwords for Practice Shop. It keeps a keyed password digest and temporary challenge data in memory so learners can practise signing back in and resetting the same account. The shop session is discarded at checkout, when the learner leaves, or when it expires after 15 minutes. The demo uses no database or analytics. Simulated delivery is the default. An optional pilot sends requested training codes via Brevo for email and Twilio Verify for SMS. See the [pilot setup and retention notes](docs/SETUP.md#opt-in-email-and-sms-verification-pilot).

## Later real-device practice

Keep scam scenarios inside the simulator. For real-device verification, a learner would choose email or text, read what the delivery provider receives, and explicitly request a message marked as a Secure Step practice code.

1. Send the contact to the provider over HTTPS. Keep a keyed verifier and expiry for email, or the provider’s challenge ID for SMS, in server memory. Keep addresses, phone numbers and codes out of URLs, logs, analytics and backups.
2. Check the submitted code using the challenge ID. Remove that ID on success, cancellation or expiry. Clear the contact field after sending. If a learner requests a resend after leaving that step, ask them to enter the contact again.
3. Limit requests and guesses, make codes single-use, and check provider settings for cancellation, retries and retention. Keep provider credentials on the server. Keep scheduled outreach outside the pilot so no queue needs to retain contact details.

Twilio Verify is one candidate. It supports checking by verification ID and lists a 30-day maximum time to live for the destination field in its API documentation. Confirm actual retention for the chosen channel and provider agreement before a trial. Budget for successful verifications and applicable UK delivery fees, including retries. [Verification Check API](https://www.twilio.com/docs/verify/api/verification-check) · [Provider pricing](https://www.twilio.com/en-us/verify/pricing)

## Community pilot

Recruit five to eight older learners through a local digital support session. Ask them to use their own device and include people who use enlarged text, keyboard navigation, VoiceOver or TalkBack.

- Open **Practice tips → Try a before-and-after check**. Ask learners to choose an action and rate how sure they are before seeing the teaching examples.
- Walk through Practice Shop or the voice call. Let the learner finish the task. Record prompts and sticking points such as opening an inbox, copying a code, recovering after a typo and finding a trusted number.
- Give the second check with a different scenario. Count trusted-route choices made without prompting. Tally confidence separately and keep only anonymous totals with the facilitator. The in-app check stays in the browser tab.
- Start the accessibility check with keyboard-only navigation, enlarged text, and screen-reader reading order. Verify focus after errors, modal close and every code transition. Check the call transcript with audio off and repeat a journey one-handed on a phone.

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
