# Vypax Technologies Website

This project serves the Vypax Technologies website and its public pages. The current account implementation uses JSON files in `backend/data`; `connectDatabase` is a stub, so setting `MONGODB_URI` alone does not enable MongoDB.

## Stack
- React + Vite for the website shell
- Node.js + Express for serving the site, account authentication, and enquiry email delivery
- File-backed accounts and sessions (production requires persistent storage)
- Resend for enquiry and application email delivery
- Cloudflare Pages for the public static website deployment

## Structure
- `frontend/` — React shell, static pages/assets under `frontend/public/site/`, and build-time SEO generation
- `backend/` — Express server and email enquiry endpoint
- `package.json` — root scripts

## Run
1. Install Node.js 20.19+ or 22+.
2. Copy `.env.example` to `.env` and provide your own email configuration when testing delivery. Preserve existing settings. Never copy another website's credentials or submission destinations.
3. Run `npm install`.
4. Run `npm run dev`.

Learning accounts remain available at `/account`, while the public business navigation hides learner sign-in. Password reset emails require `RESEND_API_KEY` and `EMAIL_FROM`.

For production:
```bash
npm install
npm run build
npm start
```

Public enquiries, hackathon partnership enquiries, and paid internship applications are delivered using Resend and require `RESEND_API_KEY`, `EMAIL_FROM`, and `EMAIL_TO`. Career applications are also delivered using Resend with the applicant's résumé attached (PDF, DOC, or DOCX, up to 5 MB); they use the same Vypax recipient configured in `EMAIL_TO`. For production, set `CLIENT_URL` to the public site origin and configure `MONGODB_URI` and `MONGODB_DATABASE` in the deployment environment.

## Cloudflare Pages and SEO

For the Cloudflare Pages project, use the repository root as the project root, `npm run build` as the build command, and `frontend/dist` as the output directory. The frontend build generates the public page shells, `sitemap.xml`, `robots.txt`, and `404.html` from the route manifest in `frontend/src/seo-pages.js`. Publish the complete `frontend/dist` output; do not deploy only the Vite app shell.

## Design and verification

`frontend/public/site/water-glass.css` is the final shared theme, adapted from the supplied Dark-Mode Kinetic reference: charcoal surfaces, lime/indigo accents and readable Inter typography scaled for mobile, tablet and laptop screens. `water-glass.js` supplies accessible navigation, accent controls and decorative hero behavior. The homepage uses a local generated technology poster and a muted 10-second motion loop with a pause/play control. Reduced-motion and data-saving preferences keep the still image until the visitor chooses to play. Existing learning, quiz, account and application scripts remain responsible for functionality. The public website focuses on IT services. Learning, hackathon and account pages remain available at their direct URLs, with public promotion controlled by the feature flag described below.

Run `npm ci` and `npm --prefix frontend ci`, then `npm run build` and `npm test`. There are no separate lint or TypeScript checks configured. Tests check built route responses, shared assets, enquiry validation, separate application endpoints and missing email configuration without sending email.

General enquiries (including the guided popup), hackathon enquiries, partnerships, careers, paid internship applications and communication registrations use the existing Vypax backend; local previews use the local `/api` proxy and production uses `https://vypax-lms-backend.onrender.com/api`. No public form uses FormSubmit or targets Qelviora. All email handlers use `EMAIL_TO`; set it to `vypaxtechnologies@gmail.com` as confirmed by the owner. Career résumés and communication payment proofs are attached to their respective emails. Payment proof submission never confirms payment or enrolment.

To enable delivery on the existing Render backend, configure a real Vypax-owned `RESEND_API_KEY`, a Resend-verified `EMAIL_FROM`, and `EMAIL_TO=vypaxtechnologies@gmail.com`, then deploy the backend. `/api/health` exposes only an `emailConfigured` boolean (not credentials); true means settings exist, not proof of inbox delivery. Verify a real submission and receipt after deployment. Missing settings return 503; provider failures return 502, and the frontend keeps the entered details for retry. The tests use an isolated local mail capture and do not send real email.

Violet is the default accent, including before JavaScript loads. A visitor's explicit lime selection is retained.

The sitemap uses `https://vypax.pages.dev/` as its canonical origin and lists extensionless paths, matching Cloudflare Pages' automatic `.html` normalization. After deployment, check `/sitemap.xml`, `/robots.txt`, and a nonexistent URL on the live Pages domain, then submit the sitemap in Google Search Console. Sitemap submission helps discovery but does not guarantee that Google will index any page.

## Public business mode and restoring learning

`frontend/public/site/site-features.js` is the single visibility flag. It currently sets `learning: false`. This hides learning navigation, learner sign-in, educational footer links, quizzes, certificates and the learning chatbot on the six public business routes. Job Careers and career applications remain public. Public enquiry choices are limited to business services and general enquiries; email handlers and destinations are unchanged.

The existing 43 HTML pages, learning content, account logic, assessments, backend and data are preserved. Direct learning URLs such as `/skills`, `/lesson`, `/programs`, `/hackathons` and `/account` still work. Hiding promotion is not access control. While hidden, learning pages are omitted from the sitemap and receive `noindex,follow` metadata; public routes remain indexed.

To restore learning promotion, set `learning: true`, then run `npm run build` (or `npm run dev` for local preview). The preparation step reversibly removes generated hidden/inert/disabled attributes from retained `data-learning-feature` markup. Deploy the entire resulting build. To hide it again, set the same flag to false and rebuild. Do not delete learning files or change email settings. `npm test` includes preservation, no-JavaScript visibility, route classification and sitemap checks for the current business mode.
