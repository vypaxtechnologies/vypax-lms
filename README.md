# Vypax Technologies

The published frontend is the supplied single-file website in `frontend/index.html`. It includes the home page, workforce and IT portfolios, careers, contact and legal pages. The earlier LMS source remains in the repository and is outside the published frontend.

## Run locally

```sh
npm ci
npm --prefix frontend ci
npm run dev
```

Open the Vite address printed in the terminal. The site uses Tailwind, Lucide and Google Fonts from their respective CDNs, so an internet connection is needed for those resources.

## Build and verify

```sh
npm run build
npm test
npm start
```

Cloudflare Pages can build from the repository root using `npm run build` and publish `frontend/dist`. The Node server also serves the built website.

## Form delivery

The supplied frontend uses FormSubmit with `vypaxtechnologies@gmail.com` as the destination. FormSubmit may require the owner to activate the address before delivery works. No live submission is made by the automated tests. The supplied frontend sends selected file names in the form summary; it does not upload the files through FormSubmit. The website provides a manual email fallback when delivery fails.

The existing Node API and its separate email configuration remain in `backend/`. Its enquiry inbox does not receive submissions sent directly to FormSubmit.
