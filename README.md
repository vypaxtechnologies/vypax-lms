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

The public homepage uses a light blue and navy corporate design with separate Workforce Solutions and IT Services portfolios. Images are local assets. Shared styles in portfolio-theme.css carry the palette to retained pages. The homepage supports English and Hinglish, keyboard-operated service tabs, enquiry and consultation forms. Learning remains hidden from public navigation. The homepage contains no video playback controls.

The build bundles homepage interactions and generates a directly rendered public homepage while retaining the application shell for other routes.

Run npm ci and npm --prefix frontend ci, then npm run build and npm test. There are no separate lint or TypeScript checks configured. Tests cover built routes, enquiry validation, separate application endpoints and missing email configuration without sending email.

General enquiries, hackathon enquiries, partnerships, careers, paid internship applications and communication registrations use the Vypax backend. Production uses https://vypax-lms-backend.onrender.com/api. No public form uses FormSubmit or targets Qelviora. Configure EMAIL_TO for the Vypax recipient. Career résumés and communication payment proofs are attached to their respective emails.

## Learning visibility

The learning feature flag preserves the underlying pages while hiding public promotion. Direct learning routes remain available. Set learning to true in frontend/public/site/site-features.js and rebuild to restore promotion. Hidden pages are omitted from the sitemap and receive noindex metadata. Hiding promotion is not access control.

## Administrator enquiry inbox

The footer's Admin Login link opens `account.html?next=admin.html`. Only the server-configured administrator can read `/api/admin/enquiries`; public signup cannot grant this role. Configure a real `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` of at least 12 characters on the backend. There is no built-in fallback admin credential. The configured password must match the existing administrator account; changing an environment value does not silently overwrite an existing account password. An existing account with mismatched settings must be corrected by the owner before inbox access is enabled. No production credentials are supplied in this repository.

All validated public enquiries, partnership and internship applications, careers, communication registrations and consultation requests are saved before email delivery. Invalid or non-consenting submissions are rejected. The inbox supports search, form-type filters, pagination and refresh. Its email status reports provider acceptance or a notification failure, not verified inbox receipt. If email configuration or delivery fails, the submission remains saved and the public form reports that accurately. Uploaded files continue through email; the inbox retains attachment filenames and form fields, not file contents. Older email-only enquiries are not automatically imported.

Storage uses the private `enquiries.json` file under `VYPAX_DATA_DIR`, defaulting to `backend/data`; it is not served as a website asset and is ignored by Git. Configure `VYPAX_DATA_DIR` to a persistent private disk on Render (for example `/var/data/vypax`) and keep backups. Without a persistent disk, redeploys can lose records and accounts. This file-backed setup is for a single backend process; use a shared database before running multiple replicas. `VYPAX_HOST=127.0.0.1` can restrict a local backend preview to this computer; deployment defaults to all interfaces.

Consultation dates and times are preferred requests in India Standard Time. The backend validates a future weekday within 60 days and one of the listed time slots. It does not check a calendar or create a confirmed appointment; the Vypax team must confirm availability. English/Hinglish frontend status messages distinguish saved requests from unsent email notifications.

The homepage links each portfolio to the Vypax enquiry form and preselects the relevant service.
