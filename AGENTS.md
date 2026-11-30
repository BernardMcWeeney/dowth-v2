# Dowth.ie

This is an EmDash CMS site on Astro with Cloudflare Workers, D1 and R2. Keep public content in EmDash and use its native visual editing, pages, menus, media and SEO features. The production hostname is `dowth.ie`.

## Commands

```sh
pnpm dev
pnpm typecheck
pnpm build
pnpm exec wrangler deploy --dry-run
```

The admin is at `/_emdash/admin/`. Use the development setup route in the README to populate a fresh local database. The dev server regenerates `emdash-env.d.ts` from EmDash’s schema.

## Files and conventions

- `astro.config.mjs` registers EmDash, the Cloudflare adapter and the email transport. `src/worker.ts` retains the EmDash handler, room exports and maintenance cron.
- `src/live.config.ts` registers the EmDash loader. Keep the live collections registration intact.
- `seed/seed.json` bootstraps a fresh instance. Edit running content through the admin. Apply deliberate schema changes to existing environments and regenerate types.
- `src/pages/index.astro` renders the singleton **Homepage** entry at `/`. `src/pages/[slug].astro` serves the **Pages** collection at its canonical `/{slug}/` paths. Keep CMS pages server-rendered and preserve the live site’s indexed routes and linked section IDs.
- `src/components/PageView.astro` applies EmDash’s `entry.edit` and `entry.edit.content` bindings. `MarketingBlocks.astro` maps the generated block types to Astro renderers. Preserve `_key`, `_type` and `_version` when editing a seed block. Support stored versions of a block when changing its shape.
- Render image values with `Image` from `emdash/ui`, rich text with `PortableText`, and authored links through `sanitizeHref()`. `entry.id` is the route slug. `entry.data.id` is the database ID.
- `src/layouts/Base.astro` owns the site shell and EmDash page contributions. Site tokens and shared presentation live in `src/styles/theme.css`. Keep the SEO head and body contribution components in the layout.
- `src/pages/api/enquiry.ts` uses the restricted Cloudflare email binding and the enquiry rate limit. See the README for sender onboarding and deployment.

## EmDash documentation

The MCP server at `https://docs.emdashcms.com/mcp` exposes `search_docs`. Use it to verify current APIs and options. Read the task-specific project skills in `.agents/skills/` for site work, CLI operations or plugin development.
