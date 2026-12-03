# Savtech

A Next.js and TypeScript agency site with a WebGL particle hero, a GSAP gallery of four products, and a rule-based project planner. The planner runs without an AI service.

## Run locally

Run `docker compose up --build -d --wait` and open [the local agency](http://127.0.0.1:4390). Set `SAVTECH_PORT` to choose another local port. Run `docker compose logs -f web` to see server output and `docker compose down` to stop it. Compose stores inquiries in the `savtech_inquiries` named volume across container replacements. The `down -v` option deletes this volume and its records.

## Public testing preview

Build the local image first, then run `docker compose -f compose.staging.yaml up -d --wait`. The staging app has its own inquiry volume. Read the temporary HTTPS address from `docker compose -f compose.staging.yaml logs tunnel`. The address requires the host, Docker and tunnel to stay online and can change when the tunnel restarts.

## Develop on the host

Use Node.js 24 and run `npm ci`, then `npm run dev`. For a production preview, run `npm run build` and `npm start`.

## Inquiries

The Node runtime handles `POST /api/inquiries` and saves each accepted inquiry as a separate JSON record. Set `SAVTECH_INQUIRY_DIR` to a persistent, private directory outside the web root on the deployment host. Local development defaults to `private/inquiries` (excluded from Git). The form confirms submission after the write succeeds. Configure storage backups and an operational process for checking incoming inquiries before opening a public site. An ephemeral filesystem is unsuitable for live leads.

## Sav Live

From the Savtech website entry in Sav Live, obtain its public widget key, register the site's allowed origin, and enable its inbox. Set `NEXT_PUBLIC_SAV_LIVE_ORIGIN` to the Sav Live origin that serves `/widget.js` and `NEXT_PUBLIC_SAV_LIVE_WIDGET_KEY` to that site's public widget key before building. The widget supplies its own chat launcher. The direct agency contact form is available independently.

## Verification

Run `npm test`, `npm run build` and `npm run typecheck`. With Python Playwright and Microsoft Edge installed, run `python tests/browser_smoke.py` after building. The default browser check starts an isolated preview and keeps its inquiry records in temporary storage.
