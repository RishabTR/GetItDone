# GetItDone landing page

A no-build landing page for the GetItDone project. The page is static, with one small Cloudflare Pages Function for private enquiry delivery.

## Run locally

```bash
python -m http.server 4173
```

Then open `http://localhost:4173`.

That command previews the static page only. To run the Pages Function locally as well, use Wrangler with the same three environment variables configured in your local shell.

```bash
npx wrangler pages dev .
```

## Deploy to Cloudflare Pages

1. Push this folder to a GitHub repository.
2. In Cloudflare Pages, choose **Create a project → Connect to Git** (choose Pages, not a standalone Worker).
3. Use `main` as the production branch, set the build command to `exit 0`, and set the output directory to `.` (the repository root).
4. Deploy.

There is no framework or build step.

## Email delivery

The form posts to `/api/enquiry`, a Cloudflare Pages Function. The destination email is not stored in the HTML or JavaScript. The function sends through [Resend](https://resend.com) using server-side environment variables.

In Cloudflare Pages, add these under **Settings → Variables and Secrets** for Production (and Preview if needed):

- `RESEND_API_KEY` — a Resend API key, stored as a secret
- `CONTACT_EMAIL` — the inbox that should receive enquiries
- `EMAIL_FROM` — a verified sender, for example `GetItDone <hello@yourdomain.com>`

Verify the sender domain in Resend before testing. The form supports an optional design-document attachment up to 10 MB.

## Next pass after hosting

- Replace the default Cloudflare URL in your social preview and canonical metadata with the final domain.
- Add `robots.txt` and `sitemap.xml` once the domain is known.
- Add Cloudflare Web Analytics (privacy-friendly) to measure page views, enquiry clicks, form starts, and completed submissions.
