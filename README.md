# GetItDone landing page

A no-build landing page for the GetItDone project, deployed as a Cloudflare Worker with Static Assets and a private enquiry endpoint.

## Run locally

For a static-only preview:

```bash
python -m http.server 4173 --directory public
```

For the full Worker, including `/api/enquiry`, use Wrangler with the two email secrets configured locally:

```bash
npx wrangler dev
```

## Deploy to Cloudflare Workers

1. Push this folder to a GitHub repository.
2. In the Cloudflare Worker setup, connect the GitHub repository.
3. Keep the build command empty and use `npx wrangler deploy` as the deploy command.
4. `wrangler.jsonc` configures `src/index.js` as the Worker, `public/` as static assets, and the `EMAIL` Cloudflare Email Service binding.

There is no framework or build step.

## Email delivery

The form posts to `/api/enquiry`, handled by the Worker in `src/index.js`. The destination email is not stored in the HTML or JavaScript. The Worker sends through Cloudflare Email Service using the `EMAIL` binding.

In Cloudflare Workers, add these under **Settings → Variables and Secrets** for Production (and Preview if needed):

- `CONTACT_EMAIL` — the inbox that should receive enquiries, stored as a Secret
- `EMAIL_FROM` — a sender on your Cloudflare Email Service domain, for example `GetItDone <hello@yourdomain.com>`, stored as a Secret

Before testing, onboard and verify the sending domain in **Compute → Email Service → Email Sending**. On the Workers Free plan, verify the destination inbox in Email Service as well. The form supports an optional design-document attachment up to 10 MB.

## Next pass after hosting

- Replace the default Cloudflare URL in your social preview and canonical metadata with the final domain.
- Add `robots.txt` and `sitemap.xml` once the domain is known.
- Add Cloudflare Web Analytics (privacy-friendly) to measure page views, enquiry clicks, form starts, and completed submissions.
