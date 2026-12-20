# GetItDone landing page

A no-build landing page for the GetItDone project, deployed as a Cloudflare Worker with Static Assets and a private enquiry endpoint.

## Run locally

For a static-only preview:

```bash
python -m http.server 4173 --directory public
```

For the full Worker, including `/api/enquiry`, use Wrangler with the three environment variables configured locally:

```bash
npx wrangler dev
```

## Deploy to Cloudflare Workers

1. Push this folder to a GitHub repository.
2. In the Cloudflare Worker setup, connect the GitHub repository.
3. Keep the build command empty and use `npx wrangler deploy` as the deploy command.
4. `wrangler.jsonc` configures `src/index.js` as the Worker and `public/` as the static asset directory.

There is no framework or build step.

## Email delivery

The form posts to `/api/enquiry`, handled by the Worker in `src/index.js`. The destination email is not stored in the HTML or JavaScript. The Worker sends through [Resend](https://resend.com) using server-side environment variables.

In Cloudflare Workers, add these under **Settings → Variables and Secrets** for Production (and Preview if needed):

- `RESEND_API_KEY` — a Resend API key, stored as a secret
- `CONTACT_EMAIL` — the inbox that should receive enquiries
- `EMAIL_FROM` — declared safely in `wrangler.jsonc` under `vars`; use `onboarding@resend.dev` for initial testing

Verify the sender domain in Resend before testing. The form supports an optional design-document attachment up to 10 MB.

For initial testing without a custom domain, set `EMAIL_FROM` to `onboarding@resend.dev` and set `CONTACT_EMAIL` to the same inbox used for your Resend account. Resend restricts that test sender to the account inbox; use a verified domain later for production delivery.

## Next pass after hosting

- Replace the default Cloudflare URL in your social preview and canonical metadata with the final domain.
- Add `robots.txt` and `sitemap.xml` once the domain is known.
- Add Cloudflare Web Analytics (privacy-friendly) to measure page views, enquiry clicks, form starts, and completed submissions.
