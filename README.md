# Savtech local preview

Run with Node.js 20 or newer:

```sh
node server.mjs
```

Open `http://127.0.0.1:3000`. Set `PORT` to change the port; the server always binds to localhost. Run the server tests with `node --test tests/server.test.mjs`.

The contact form sends `POST /api/inquiries` with `{ "name", "email", "brief" }`. Each accepted inquiry is saved as a separate JSON file under `private/inquiries/`, outside the public web directory and excluded from Git. Back up that directory before moving or redeploying the app. A client can submit five inquiries per ten minutes.

Optional AI planning uses `POST /api/plan` with `{ "idea", "answer" }`. Set `OPENAI_API_KEY` on the server to enable it; `OPENAI_MODEL` defaults to `gpt-4o-mini`. Without the key, the endpoint responds `503` so the browser can use its local fallback. Each client is limited to five planning calls per ten minutes, each model response is capped at 400 output tokens, and request bodies are capped at 24 KiB to accommodate multilingual text. No API key is sent to the browser. Rate counters live in server memory and reset on restart.
