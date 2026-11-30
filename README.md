# Dowth.ie

Dowth.ie is an independent guide to the Neolithic passage tomb in Brú na Bóinne. Astro renders the public pages on demand. EmDash manages the page blocks, navigation, media and SEO, and Cloudflare Workers runs the site with D1 and R2.

## Local development

Use Node 22.23.4 or later and pnpm 10. The `.nvmrc` pins the development runtime used for verification.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Astro. The default is `http://localhost:4321/`. For the first local run, open `/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin` on that same origin to load the Dowth seed and enter the admin. This route exists only in development. Wrangler keeps local D1, R2 and KV state under `.wrangler/`.

## Editing and maintenance

- Open `/_emdash/admin/`. **Homepage** holds the single `home` entry. **Pages** holds History, Landscape, Gallery, Visit and About. Use the entry’s **Preview** and turn on **Edit mode** in the on-page EmDash toolbar. Selecting a page section opens its Content field in the block editor.
- Rearrange and edit sections in the native **Content** blocks field. The **Main navigation** menu controls the header and footer links. Use the entry’s **SEO** panel for metadata overrides. The default search title and description are fields on the entry.
- `seed/seed.json` holds the initial schema, content, navigation and old sitemap redirects. On an existing database, published content is maintained in EmDash. When changing block shapes, follow EmDash’s versioned block workflow and keep rendering support for stored content. The local dev server regenerates `emdash-env.d.ts` from the schema.
- Initial images are licensed, bundled Worker assets. Source and licence links are on `/gallery/#credits`. Use EmDash’s media picker to replace an image from the R2 media library.

## Cloudflare setup

The [Workers preview](https://dowth-v2.greenberry.workers.dev/) has its own Cloudflare resources and seeded content. Complete first administrator setup and register your passkey in the [EmDash setup wizard](https://dowth-v2.greenberry.workers.dev/_emdash/admin/setup).

1. Authenticate Wrangler with the account that manages the `dowth.ie` zone. Enable R2. In **Email Service → Email Sending**, `notify.dowth.ie` is onboarded. Confirm that its sending DNS records are verified. `cms@notify.dowth.ie` is the configured sender. The public contact form uses the Worker’s `ENQUIRY_TO` variable. It defaults to the address on the original site, `hello@dowth.ie`. The domain had no MX record at verification, so set up that inbox or set `ENQUIRY_TO` to a working recipient before going live. For the Workers Free plan, verify that destination. CMS mail to arbitrary recipients requires Workers Paid.
2. Build and check the Worker locally with `pnpm typecheck`, `pnpm build` and `pnpm exec wrangler deploy --dry-run`. Wrangler provisions the named D1 and R2 resources and the Astro session KV namespace on first deploy. For a staging installation, use a distinct Worker and separate database and bucket. Set `EMDASH_SITE_URL` to the exact staging hostname before its first setup.
3. For the production cutover, assign `dowth.ie` as the Worker custom domain, replacing the old site’s binding during the planned switch. Set `EMDASH_SITE_URL` to `https://dowth.ie` in the production Worker. You can place the custom domain and variable in `wrangler.jsonc` using the snippet below.

```jsonc
"routes": [{ "pattern": "dowth.ie", "custom_domain": true }],
"vars": { "EMDASH_SITE_URL": "https://dowth.ie", "ENQUIRY_TO": "hello@dowth.ie" }
```

4. Deploy with `pnpm deploy`. Open `https://dowth.ie/_emdash/admin/`, set up the first administrator, and choose the bundled site content during setup. Run setup at the production origin so the passkey works there. Confirm **Settings → SEO** allows indexing, then send a test email from **Settings → Email** and submit the About page form.

The `workers.dev` copy returns an `X-Robots-Tag` noindex header. Indexed page paths keep their trailing-slash canonicals. EmDash serves the sitemap at `/sitemap.xml` and redirects both legacy sitemap URLs. The apex is the canonical host. If you serve `www.dowth.ie`, attach it to the Worker as well so it redirects to the apex with the original path and query string.
