# Project and résumé evidence

Reviewed December 4, 2026. Content was cross-checked against the public Engineering Command Centre, project source, README descriptions, and reachable project pages. This documents implementation evidence, not proof of commercial adoption or an independent security audit. ELVARE is intentionally excluded at the owner’s request.

## Sources and capture provenance

### Tea Farm Ledger

- Repository: https://github.com/rrr810/tea-farm-ledger
- Reviewed commit: `48402acdf115fad1825eeaee753153e138cc1ffd`
- Reachable interface: https://tea-farm-ledger.vercel.app/
- Capture: `assets/screenshots/tea-ledger.jpg`
- Actual supervisor UI, captured locally from the referenced source. Empty register; no personal worker records or live backend connected.
- [Supervisor application](https://github.com/rrr810/tea-farm-ledger/blob/48402acdf115fad1825eeaee753153e138cc1ffd/apps/supervisor-pwa/src/App.tsx): Local capture, day completion, sync, and worker workflows.
- [Shared domain rules](https://github.com/rrr810/tea-farm-ledger/tree/48402acdf115fad1825eeaee753153e138cc1ffd/packages/core/src): Payroll, money, dates, validation, and employment rules.
- [Test coverage in source](https://github.com/rrr810/tea-farm-ledger/tree/48402acdf115fad1825eeaee753153e138cc1ffd/tests): Payroll, sync, offline behavior, worker identity, and supervisor flows. Presence of tests is verified; this portfolio does not claim a fresh upstream test run.

### VirrTech Duka POS

- Repository: https://github.com/rrr810/virrtech-pos
- Reviewed commit: `44b810417d1f3811125a3d3b837e17e4e9d2934e`
- Reachable interface: https://rrr810.github.io/virrtech-pos/
- Capture: `assets/screenshots/virrtech-pos.jpg`
- Actual register UI captured locally from the referenced source, using the project’s built-in fictional demo catalogue.
- [Retail domain implementation](https://github.com/rrr810/virrtech-pos/tree/44b810417d1f3811125a3d3b837e17e4e9d2934e/src/core): Product, cart, checkout, inventory, and reporting logic.
- [Offline application shell](https://github.com/rrr810/virrtech-pos/blob/44b810417d1f3811125a3d3b837e17e4e9d2934e/sw.js): Local caching for the installable browser prototype.
- [Business-rule tests](https://github.com/rrr810/virrtech-pos/tree/44b810417d1f3811125a3d3b837e17e4e9d2934e/tests): Source includes checks for money, stock, checkout, refunds, barcode handling, and static wiring. Upstream tests have not been rerun for this portfolio.

### SokoShamba

- Repository: https://github.com/rrr810/sokoshamba-by-virrtech-group-
- Reviewed commit: `43e18e4ca28915d626ad59147064b2ed4152abea`
- Reachable interface: https://sokoshamba-by-virrtech-group.vercel.app/
- Capture: `assets/screenshots/sokoshamba.jpg`
- Actual homepage UI captured locally from the referenced source with no live backend connected. Text inside the product screenshot is interface copy, not independently verified business performance.
- [Client-side application modules](https://github.com/rrr810/sokoshamba-by-virrtech-group-/tree/43e18e4ca28915d626ad59147064b2ed4152abea/js): Catalogue, cart, farm tools, authentication, and state organization.
- [Server-side API functions](https://github.com/rrr810/sokoshamba-by-virrtech-group-/tree/43e18e4ca28915d626ad59147064b2ed4152abea/api): Order, delivery, and provider integration endpoints. This portfolio neither invokes nor modifies them.
- [Database setup](https://github.com/rrr810/sokoshamba-by-virrtech-group-/tree/43e18e4ca28915d626ad59147064b2ed4152abea/supabase): Repository SQL and setup for the Supabase-backed platform.

### Capture method

Repository archives were downloaded read-only to a temporary directory, not vendored into this repository. Tea’s shared core and supervisor PWA were built from source; POS and SokoShamba were served from their static source trees. Screenshots were captured at 1280 × 840, with external network calls blocked and no live backend connected. No production records were created, no payments initiated, and no source repositories modified remotely. The POS capture uses its built-in fictional demo catalogue with one product added to its local-only cart. The tea register is empty. SokoShamba’s homepage screenshot contains its own marketing copy; this portfolio does not independently endorse its numerical claims or settlement statements.

The project cards and case-study captions identify these as local UI captures, not current production screenshots. Live pages can change after capture.

## Résumé scope

- Name, phone, email, GitHub identity, and the Software Engineering Certificate at Eldohub came from the original résumé/site.
- The original PDF repeated education and contradicted itself about current study. Only the certificate was retained; current enrollment, graduation dates, and degree status were not inferred.
- Founder of Virtech is already stated in the owner’s portfolio and Command Centre. Work is described as independent projects, not fabricated employment or paid client engagements.
- Project bullets use concrete capabilities visible in the source/README: offline capture and payroll rules; local POS state, stock, returns, and barcode fallbacks; agricultural marketplace tools and API/database integration.
- Test frameworks and test files are present in the repositories. No fresh upstream test result or passing-test count is claimed. The test results reported for this change refer only to this portfolio’s own suite.
- No years-of-experience total, revenue, user counts, conversion claims, certifications beyond the existing certificate, or skill percentages were invented.

## Command Centre reference

https://github-command-centre.vercel.app/

https://github-command-centre.vercel.app/repo/tea-farm-ledger

The source-backed project narrative was used; animated/zero-fallback analytics were not copied as résumé metrics.
