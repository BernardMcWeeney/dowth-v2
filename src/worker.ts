import handler, {
  createScheduledHandler,
  EmDashRoom,
  EmDashRoomSite,
  PluginBridge,
} from '@emdash-cms/cloudflare/worker';

export { EmDashRoom, EmDashRoomSite, PluginBridge };

export default {
  ...handler,
  async fetch(request, env, context) {
    const url = new URL(request.url);
    if (url.hostname === 'www.dowth.ie') {
      url.hostname = 'dowth.ie';
      return Response.redirect(url, 301);
    }

    const preview = url.hostname.endsWith('.workers.dev');
    const response = await handler.fetch(request, env, context);
    if (response.status === 101) return response;

    const pagesSitemap = /^\/sitemap-pages(?:-\d+)?\.xml$/.test(url.pathname) && response.ok && response.body;
    if (!preview && !pagesSitemap) return response;

    const headers = new Headers(response.headers);
    if (preview) headers.set('X-Robots-Tag', 'noindex, nofollow');
    if (!pagesSitemap) return new Response(response.body, { status: response.status, headers });

    // Keep EmDash’s sitemap data and normalize only the public Pages URLs.
    // Astro ignores slashes globally to leave injected CMS API routes intact.
    const xml = (await response.text()).replace(/<loc>(https?:\/\/[^/<]+\/[^</]+)<\/loc>/g, '<loc>$1/</loc>');
    headers.delete('Content-Length');
    return new Response(xml, { status: response.status, headers });
  },
  scheduled: createScheduledHandler(),
} satisfies ExportedHandler;
