# Secure Step setup and demo

## Install dependencies

From the repository root, with Node.js 22.12 or later and Python 3.10 or later, run:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r backend/requirements.txt
npm ci
```

## Run in development

In the first terminal, start the Flask backend:

```sh
.venv/bin/python backend/server.py
```

Leave Flask running on port 3000. In a second terminal, from the same repository root, start the React frontend:

```sh
npm run dev
```

Open the URL Vite prints, usually <http://localhost:5173>. Vite forwards API requests to Flask. Keep both terminals running while using the app.

## Run the built demo on one server

Stop any Flask process already using port 3000 with `Ctrl+C`. From the repository root, run:

```sh
npm run build
.venv/bin/python backend/server.py
```

Open <http://127.0.0.1:3000>. Flask serves the built frontend and the API from the same address.

## Demo account creation and password safety

1. Select **Sign up** and leave **Guided** selected for the first run.
2. At **Practice Shop**, add a product and select **Review basket**. Select **Create an account**, enter a fictional name such as Jamie Reed, then choose **Use a practice inbox** or **Use my own email address** if live delivery is enabled.
3. Try a short example to see the password feedback, then select **Try three random words** and edit the result.
4. Continue to email verification, confirm the email method you chose, and send the code. For simulated delivery, open **Verify your practice account** in the practice inbox. Try a wrong code to see the recovery prompt, then enter the code shown in the inbox. You can also request a new code.
5. At **Practice account created**, you can optionally choose **Practise signing back in**. Use the same made-up password, enter the simulated text code, and try **Forgot password?** to reset it on the same practice account. Return to checkout when you finish.
6. At checkout, check your order summary and select **Place practice order**. Use the learning summary to reflect on your confidence, then select **Try independently** to replay with hints available on demand.

Email stays in the simulated inbox by default. The practice name and email address stay in the browser. Flask uses the made-up password to create a temporary keyed digest for the connected sign-in and recovery steps.

## Opt-in Twilio verification pilot

The simulator works without Twilio credentials. Live verification is limited to **Sign up** email and **Sign-in code** SMS. Phishing examples, password-reset emails, unexpected codes, and call scenarios stay in the simulator.

1. Create a dedicated Twilio Verify service for Safe Steps with six-digit codes and the standard ten-minute validity window. Enable the required SMS destinations. For email, authenticate a SendGrid sender and connect a clearly labelled Safe Steps training template to the Verify service.
2. Set the following in the backend service environment on Vultr, with secrets and pilot recipient lists kept outside Git and the frontend build. Restart the backend service after changing its environment.

   | Setting | Value |
   | --- | --- |
   | `TWILIO_API_KEY_SID` and `TWILIO_API_KEY_SECRET` | Server-side Twilio API credentials |
   | `TWILIO_VERIFY_SERVICE_SID` | Dedicated Verify service SID |
   | `SAFE_STEPS_LIVE_EMAIL` and `SAFE_STEPS_LIVE_SMS` | Set each approved channel to `1` |
   | `SAFE_STEPS_TEST_EMAIL_RECIPIENTS` | Comma-separated approved email addresses |
   | `SAFE_STEPS_TEST_SMS_RECIPIENTS` | Comma-separated approved numbers in international format, including `+` and country code |

3. Run a single Flask/Gunicorn worker for this pilot. Sessions and send limits are process-local. Additional workers or replicas require a shared store before enabling live delivery. Check that the service can reach the Verify API over HTTPS and that the published frontend can access the backend API.
4. From the published app, try both channels with an approved recipient. Check a wrong code, successful verification, and **Switch to simulation**. Requesting another live message requires re-entering the same destination. Twilio may reuse the code during its validity window. The demo applies a 30-second cooldown, up to three sends per recipient and 30 sends across the pilot within the ten-minute window, and five guesses per session. A destination stays reserved to its requesting session during the window.
5. Review Twilio and SendGrid retention and access before participant testing. Codes and destinations are excluded from application logs. The app keeps only a temporary provider challenge ID, counters and a keyed destination fingerprint. Provider retention is separate. Set either feature flag to `0` to turn off new live sends for that channel.

## Walk through a bank email

For a contact comparison, open **Trusted contacts** and add a fictional example such as Sam or Alder Bank. The list stays in the current tab. The voice-call and urgent-email journeys show the incoming details alongside the practice contact. Answer the practice call from someone claiming to be Sam, hang up, then try choosing the recent-call number before selecting Sam’s saved number to show how the learner can recover.

1. Under **Everyday practice**, choose **Urgent email**. Pick **Guided** or **Independent**.
2. Open the statement reminder and the urgent account warning. Expand the warning’s sender and compare it with the trusted contact.
3. Choose **Open my usual bank app** or **Use a trusted contact** and check for a matching alert.
4. Explore the email-link branch using the prefilled examples. Try backing out or submitting the examples and then checking with the bank.
5. Retry from the inbox and ask the learner which route they would use on their own device.

For a pilot session, use **Practice tips → Try a before-and-after check** before and after the journey. Keep the tab open to preserve the learner’s answers during the visit.

The other **Everyday practice** journeys cover a voice call, account creation and a second sign-in check. **More to explore** covers account recovery, quiz privacy, shopping scams and app permissions. The **Larger text** control is available throughout.
