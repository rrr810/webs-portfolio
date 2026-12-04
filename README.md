# Ryan Lagat / Virtech portfolio

A framework-free portfolio with a warm charcoal/orange visual refresh, a grouped toolkit, and three real project showcases: Tea Farm Ledger, VirrTech POS, and SokoShamba. ELVARE is deliberately not included.

## Run locally

Use Node 22:

```sh
npm ci
cp .env.example .env
npm run dev
```

Open http://localhost:3000. The server binds to `0.0.0.0` for hosted previews. The portfolio works without credentials; the contact form returns an honest unavailable message until Turso is configured. Never put server tokens in HTML, browser JavaScript, Git, or chat.

## Turso + Vercel setup

Turso is the database, **not** the HTTP backend. `api/contact.js` is the new backend endpoint; Vercel runs it as a Node function. Existing booking/payment endpoints stay in the original Express server.

1. Create a Turso database and obtain its database URL and a write-capable auth token.
2. Set these in your local `.env` and in **Vercel → Project → Settings → Environment Variables** for the environments you plan to use:
   - `TURSO_DATABASE_URL` — your `libsql://…turso.io` URL.
   - `TURSO_AUTH_TOKEN` — database token, server-only.
   - `CONTACT_RATE_LIMIT_SECRET` — a random secret; generate it locally with `openssl rand -hex 32`.
3. Run `npm run db:setup` locally, using the credentials for the intended database. It creates only `contact_messages` and its rate-limit index; it is safe to rerun. There is deliberately no publicly callable migration endpoint.
4. Import this GitHub repository into Vercel or keep the existing project connected. Use the repository root and the checked-in `vercel.json`; framework preset **Other**, Node **22.x**, default install command (`npm ci`), and no custom frontend build/output override. The legacy explicit builds configuration packages the Express app and a separate contact function, including the public assets.
5. Deploy **the updated branch** `arena/3a606a23-webs-portfolio`, or merge its PR before deploying your production branch. Pushing this branch does not update `master`. Redeploy after adding/changing environment variables.
6. Submit a contact message on the deployed URL. In Turso's SQL console, confirm it with:

   ```sql
   SELECT id, name, email, message, datetime(created_at, 'unixepoch') AS received_at
   FROM contact_messages ORDER BY created_at DESC LIMIT 20;
   ```

The new contact form **stores enquiries only**. It does not send email notifications or customer confirmations. Read messages in the Turso console for now. If Turso is missing, unavailable, or not initialized, visitors see a direct-email fallback, never a fake success.

### Contact safeguards

- Server-side bounds and email checks; parameterized SQL.
- JSON-only input, request size limits, same-origin browser checks, and a honeypot.
- Database-backed limit of 5 accepted messages per sender per hour (across function instances).
- HMAC-hashed sender address for the rate limit, not a stored raw IP. Vercel's edge `x-real-ip` is used in production; local development uses the connection address.
- No public message-list endpoint. Do not share the Turso token.
- Retention is manual for now: periodically remove messages you no longer need, including their sender hashes. Add Vercel firewall/bot protections if abuse becomes an issue; the lightweight rate limit is not a complete bot defense.

## Payment / booking boundary — intentionally preserved

- `payment.html`, `webhook-handler.js`, and `styles.css` are byte-identical to the starting commit.
- All frontend Paystack/booking JavaScript, keys, amounts, callbacks, metadata, redirects, and existing payment-backend code are unchanged.
- The booking form markup and the original payment buttons remain intact. The showcase's stock header image is replaced with a local illustration; the refresh stylesheet is loaded **only** on the portfolio page, never on the payment page.
- Turso does **not** store bookings or payment confirmations in this change. Existing Express booking storage remains in memory and is not durable on Vercel.
- Existing email flows still require `RESEND_API_KEY` and the original provider setup. The server can now start without an email key; that does not mean legacy email flows are configured.
- The new `npm start` runs `server.js` (the app Vercel already targets). `npm run start:legacy-webhook` retains the old standalone webhook entry point.

**Existing limitations, not repaired because checkout is out of scope:** the frontend's immediate booking/payment redirects can interrupt its background fetches; existing payment reporting is not a server-verified payment ledger; PayPal/Stripe buttons are placeholders; and the alternate standalone webhook/SMTP flow needs separate review. Do not treat a POST to the legacy payment endpoint as proof of payment. Before expanding live payment use, review provider verification and webhook signatures as a separately approved task. No real charges are made by tests.

Two surrounding safety fixes do not change payment handlers: public file serving is allowlisted instead of exposing repository source, and legacy booking-admin routes now return 404 unless `ADMIN_API_TOKEN` is configured. If configured, access them with `Authorization: Bearer <your-token>`.

## Design & content

- Portfolio-only CSS (`portfolio.css` and `makeover.css`) keeps the original checkout styles isolated. Dedicated case-study pages use `case-study.css`.
- Liquid-glass navigation, progressive warm section gradients (no scroll hijacking), and a fine-pointer-only hero glow.
- Reduced-motion support, keyboard navigation, mobile menu state, and form status announcements.
- Project visuals are actual **local UI captures** of the referenced repositories, not mockups or claims about production usage. Each case study documents the source commit and capture conditions. The original `profile.jpeg` is a Virtech monogram, not a portrait.
- Removed unverified percentage bars, numeric business claims, placeholder project links, and testimonials reusing the same image.
- The résumé is rebuilt as a one-page, text-based PDF plus a responsive HTML version. Its source is `data/resume.json`; the matching `resume.png` is also refreshed. Education is limited to the certificate in the original résumé—no unconfirmed degree, dates, employers, or impact metrics have been added.

## Tests

```sh
npm test
npx playwright install chromium
npm run test:browser
```

Node tests cover persistence against a temporary local libSQL database, validation, rate limiting, honest configuration failure, protected file serving, and hashes of the unchanged payment/booking boundaries. Browser tests cover desktop/mobile layouts, contact success/failure, navigation, reduced motion, the original booking redirect, all three case studies, résumé access, and the opt-in payment disclosure. Third-party requests are blocked in browser tests; there are no live Paystack transactions. Real Turso/Vercel credentials must be checked after deployment.

If a compatible Chromium is already installed, optionally set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` for browser tests.

Dependencies are installed from the lockfile. Previously tracked `node_modules` are removed from Git and ignored. `npm audit fix` applied compatible updates; the remaining high-severity Nodemailer advisory requires a major upgrade to the separately retained legacy SMTP flow. That upgrade is deliberately not bundled into the payment-preserving refresh.

## Project-led makeover: content maintenance

- `data/projects.json` is the source for homepage project cards and the three `work/*.html` case studies. Run `npm run projects:build` after editing it. The script only replaces the marked project region in `index.html`; it does not rewrite payment or booking markup.
- `data/resume.json` is the résumé source. Run `npx playwright install chromium`, then `npm run resume:build` to regenerate `resume.html`, `resume.pdf`, and `resume.png`. Generated deliverables are checked in; Vercel does not need a browser or a PDF build step.
- The PDF has selectable text, links, a single-column layout, and one A4 page. Do not guarantee compatibility with every applicant-tracking system; review it in your target application flow.
- The original payment showcase is behind a native `<details>` disclosure. Its controls and logic are preserved, but visitors must opt in before seeing live payment buttons. No iframe or embedded third-party checkout is added to project cards.
- External demo URLs were checked on December 4, 2026. POS is a browser-local simulation; the tea field app is a shared preview; SokoShamba is a live platform. Do not submit real details or place orders just to inspect the work.
- Capture provenance and the evidence used for résumé/project statements are in `docs/project-evidence.md`. Upstream test files were inspected, not executed or presented as a fresh passing test run.

The résumé and project pages are static public files explicitly included in the Vercel function bundle and server allowlist. No database schema or environment-variable changes are needed for this second pass.

## Curated interaction layer

The screenshot-inspired effects are deliberately limited to the portfolio, not the résumé, case studies, checkout page, or payment/form components. `effects.css` and `effects.js` are optional enhancements; content and navigation remain usable when they fail to load.

- **Liquid glass:** translucent navigation with a cursor-following sheen on fine-pointer devices; a readable solid fallback when backdrop filtering is unsupported.
- **Flashlight:** an illuminated dot field and warm spotlight in the hero, driven by a mouse/trackpad. Text is never darkened or masked.
- **Pond ripple:** click/tap a non-interactive hero surface. Waves are decorative, bounded to three, and removed when their animations finish. Links/buttons do not trigger them.
- **Sunset scroll:** native scrolling changes a fixed, non-interactive warm background. No scroll hijacking or continuous animation loop. It fades out when payment, booking, or contact areas enter the viewport.
- **Project photo trail:** move over the small image stack beside the Selected Work heading on wide desktops. The effect is clipped to that pad, capped at five temporary images, and removed after animation. It never covers project links or text; touch/narrow layouts omit the pad.

The **Visual effects on/off** button below the hero saves an independent device preference under `virtech-visual-effects`. It never reads or changes booking/payment storage. Reduced-motion preferences override it automatically, including changes made while the page is open. The animation work is demand-driven through one queued requestAnimationFrame and pauses while the tab is hidden. No new libraries, remote image requests, credentials, or environment settings are introduced.

## Light/dark rocker switch

A small physical-style light switch is available in the portfolio navbar and on case-study pages. It is a native keyboard-operable button with `role="switch"`, the stable accessible name **Light mode**, and `aria-checked` reflecting whether light mode is on. Space/Enter flip it; the rocker animation respects reduced motion.

`theme.js` runs in the head before styles load, restoring the separate `virtech-theme` device preference (`light` / `dark`) before first paint. Without a saved choice it follows the device colour scheme, including live changes. An explicit choice persists across pages/reloads and synchronizes with other open tabs. When storage is blocked it still works in memory; when the script fails the switch remains hidden and the existing dark design remains usable.

`theme.css` adds a warm ivory/olive light palette without inverting project screenshots or depending on remote libraries. Text, navigation, fields, cards, case-study evidence, and the effects layer have matching light treatments. The printable résumé remains white. The original embedded payment card stays dark in either portfolio theme, and `payment.html` loads neither theme asset: checkout markup, styles, handlers, keys, and amounts are unchanged. Theme preference never reads or writes booking data or the effects preference. No environment/database changes are required.
