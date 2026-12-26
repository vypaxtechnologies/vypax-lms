# Vypax Technologies

The published frontend starts with `frontend/index.html`. It includes the home page, workforce and IT portfolios, careers, contact, SEO, Google Business Profile services and legal pages. The earlier LMS source remains in the repository and is outside the published frontend.

## Run locally

```sh
npm ci
npm --prefix frontend ci
npm run dev
```

Open the Vite address printed in the terminal. Tailwind styles and Lucide icons are built locally. Google Fonts is optional and the site includes system font fallbacks.

## Build and verify

```sh
npm run build
npm test
npm start
```

Cloudflare Pages can build from the repository root using `npm run build` and publish `frontend/dist`. The Node server also serves the built website.

Dark mode is the default. Visitors can choose light mode and the site remembers their choice. Recruitment Partnership is the default enquiry tab. Explicit links to other enquiry types still select those tabs.

The build pre-renders the public pages, creates a sitemap and robots file, and emits page-specific titles, descriptions, canonical links and structured data. The Google Business Profile page describes Vypax's optimization service. Managing Vypax's own Google Business Profile requires access to the associated Google account.

## Form delivery

Website enquiry forms prepare an email to vishnuchauhann911@gmail.com. Visitors review and send it using their own email app, or copy the enquiry details. The site does not automatically transmit submissions. Resume files must be attached by the visitor. The separate Node API remains in backend/ with its own email configuration.
