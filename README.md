# StudentPulse AI campus

Cloudflare Worker launch site with paired assessment practice, contact requests, group reports and a protected commercial workspace at /studio. This site complements the separate Python learner application. It includes no production credentials or actual prospect engagement data.

Build with Node 24. Run node build.mjs and node --test tests.mjs. The tests use an in-memory SQLite database, reserved synthetic emails and a local payment stub. The preview adapter strips incoming identity headers. Only the hosted identity proxy is trusted for owner routes. Never expose a worker directly while trusting arbitrary identity headers.

The deployment requires a D1 binding named DB. Apply drizzle/0000_launch.sql once. The owner must match the authenticated platform email in the secret OWNER_EMAIL. The payment tools require the seller’s verified Razorpay live account with RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET supplied only as server-side secrets. Omission disables payments. The application creates a hosted payment link only for an approved order. It never emails a customer or charges a card. Refresh payment verification after payment and refund changes. Reconcile charges, disputes and tax treatment with merchant records. It is not accounting software.

Public users must have permission to view the site before distributing links. Group report thresholds reduce exposure but are not a guarantee of anonymity. Review consent, retention, processor agreements, privacy contacts, accessibility and data-transfer requirements before taking real cohort data. Limit use to adults.

The campaign kit is available on the owner route. Source material includes original artwork and fonts from the companion StudentPulse AI project. See NOTICE.md.

## Regenerating the launch kit

The offline HTML shares the hosted assessment bank. Run python3 pack.py to regenerate the pages, standalone lab and ZIP after editing the source or handouts. Then run node build.mjs and node --test tests.mjs. To exercise buyer-facing routes locally, run node preview.mjs --port 5173. The preview is disposable, omits owner identity and never uses production data. The launch kit contains private prospect research and must remain restricted to authorised users.

## Operational review

The Razorpay flow follows the merchant API documentation for [creating a payment link](https://razorpay.com/docs/api/payments/payment-links/create-standard/), [fetching a link](https://razorpay.com/docs/api/payments/payment-links/fetch-id-standard/) and [fetching a payment](https://razorpay.com/docs/api/payments/fetch-with-id/). Confirm the current merchant account requirements, dashboard totals and payment identifiers before accepting orders. Refund checks are manual. Amounts are stored in integer paise. A deleted contact is still represented by a separate order if a checkout link was created. Approval, checkout creation, simulated payments and leads are all excluded from collections.

The exercise is for formative learning. Two forms are presented in a fixed order. The difficulty of the questions has not been calibrated on a real student cohort. The cohort report compares matched browser IDs, excludes missing follow-ups from all score comparisons and suppresses score summaries below ten pairs. Public campaign distribution and live payment setup are separate from deploying this repository.

## Interview lab release

The hosted lab at /interview matches short phrases on the device, using a TF-IDF nearest-neighbour model fitted to author-written prototypes. It suggests aspects for self-review, including English technical terms in Hinglish. The model cannot verify logic, negation or correctness. No assessment validation or student outcomes are claimed. It never transmits a transcript. Only the channel and allowlisted activity reach /api/activity. Counters are directional and unauthenticated. They cannot be used as revenue, verified sessions or unique visitors.

The toolkit at /faculty accepts independent human marks on the device. The example mode uses a fixed, labelled fictional dataset. Real mode stores no records on the server. Optional CSV columns are case slug, three-digit code, first mask and second mask. Bits 1, 2, 4, 8 correspond to checked criteria in order. A blank second field means the recheck is missing. A zero is a real score. Never distribute the coded CSV as a public report. Save work before closing. The worksheets contain their own instructor keys.

Apply drizzle migrations in order, including 0001_inquiry_track.sql on upgrade. Do not reapply 0000 to an existing database. Hosted Sites manages production migrations. New fixed fees are ₹50,000 for two and ₹75,000 for three cohorts, interpolated from the existing ₹25,000 per cohort. Minimum capacity is checked on the server. An inquiry does not create an order or make a live payment. The operator must confirm taxes, service dates, terms and payment setup individually.

Rebuild the portable labs and templates with python3 pack.py. Build and test with node build.mjs and node --test tests.mjs. See media/kit-Field-Test.md for sources and limitations.
