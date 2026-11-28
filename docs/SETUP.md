# Safe Steps setup and demo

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

## Walk through a journey

For a contact comparison, open **Trusted contacts** and add a fictional example such as Sam or Alder Bank. The list stays in the current tab. The voice-call and urgent-email journeys show the incoming details alongside the practice contact. Answer the practice call from someone claiming to be Sam, hang up, then try choosing the recent-call number before selecting Sam’s saved number to show how the learner can recover.

1. Under **Start here**, choose **Check an urgent email**. Choose Alder Bank or Fern Bank and a simulated delivery time. The example email address is already filled in.
2. Send a practice code, open the simulated message and enter its six digits. Try a wrong code first to see how the learner can recover.
3. If you chose tomorrow, select **Jump to tomorrow**. Open the inbox and notice the urgent deadline and unfamiliar sender.
4. Follow the practice link and submit the prefilled example details to see the consequences. Repeat the journey and choose **Open my usual bank app** to practise checking through a trusted route.
5. Ask the learner to name one thing they would do if an urgent message arrived on their own device.

For a full account journey, open **Sign up**, create a Willow Shop practice password and confirm the simulated email. Choose **Sign back in**, use the same password and enter the simulated text code. Open the sign-in page again, choose **Forgot password?**, enter the email reset code and choose a new made-up password.

For a pilot session, use **Practice tips → Try a before-and-after check** before and after the journey. Keep the tab open to preserve the learner’s answers during the visit.

The other **Start here** journeys cover a voice call, account creation and a second sign-in check. **Follow-ups** covers account recovery, quiz privacy, shopping scams and app permissions. The **Larger text** control is available throughout.
