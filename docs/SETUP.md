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

## Demo account creation and password safety

1. Select **Account Creation & Password Safety** and leave **Guided** selected for the first run.
2. At **Practice Shop**, add a product and select **Review basket**. Select **Create an account**, enter a fictional name such as Jamie Reed and keep the prefilled practice email.
3. Try a short example to see the password feedback, then select **Try three random words** and edit the result.
4. Continue to email verification. Try the **Use my own email address** preview if you like, then select **Use a practice inbox**, **Send a practice email code**, and open **Verify your practice account** in the practice inbox. Try a wrong code to see the recovery prompt, then enter the code shown in the inbox. You can also request a new code.
5. At **Practice account created**, check your order summary and select **Place practice order**. Use the learning summary to reflect on your confidence, then select **Try independently** to replay with hints available on demand.

Email stays in the simulated inbox. The shop sends only a verification request to the demo server. The practice name, email address and password stay in the browser.

## Walk through a bank email

1. Start **A bank email**. Choose Alder Bank or Fern Bank and a simulated delivery time. The example email address is already filled in.
2. Send a practice code, open the simulated message and enter its six digits. Try a wrong code first to see how the learner can recover.
3. If you chose tomorrow, select **Jump to tomorrow**. Open the inbox and notice the urgent deadline and unfamiliar sender.
4. Follow the practice link and submit the prefilled example details to see the consequences. Repeat the journey and choose **Open my usual bank app** to practise checking through a trusted route.
5. Ask the learner to name one thing they would do if an urgent message arrived on their own device.

The other journeys cover an impersonation call with simulated SMS verification and a quiz that asks for an account recovery clue. Each choice ends with feedback and habits to try. The **Larger text** control is available throughout.
