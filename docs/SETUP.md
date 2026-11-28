# Safe Steps setup and demo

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
