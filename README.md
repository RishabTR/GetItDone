# GetItDone landing page

A no-build, static landing page for the GetItDone project. It can be deployed directly to Cloudflare Pages, GitHub Pages, Netlify, or any static host.

## Run locally

```bash
python -m http.server 4173
```

Then open `http://localhost:4173`.

## Deploy to Cloudflare Pages

1. Push this folder to a GitHub repository.
2. In Cloudflare Pages, choose **Create a project → Connect to Git**.
3. Use `main` as the production branch, leave the build command empty, and set the output directory to `/`.
4. Deploy.

There is no framework or build step.

## Email delivery

The form posts to FormSubmit and is configured for `rishab.official.8@gmail.com`. FormSubmit will ask you to confirm the inbox the first time a submission is received. After deployment, you can optionally add a `_next` hidden field in `index.html` pointing to a branded thank-you URL on your real domain.

## Next pass after hosting

- Replace the default Cloudflare URL in your social preview and canonical metadata with the final domain.
- Add `robots.txt` and `sitemap.xml` once the domain is known.
- Add Cloudflare Web Analytics (privacy-friendly) to measure page views, enquiry clicks, form starts, and completed submissions.
