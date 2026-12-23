// Em Cloudflare Pages, o robô de compartilhamento recebe links absolutos
// no próprio HTML, inclusive depois da troca de domínio.
export default {
  async fetch(request, env) {
    const page = await env.ASSETS.fetch(request);
    if (request.method !== 'GET' || page.status !== 200 ||
        !page.headers.get('content-type')?.toLowerCase().startsWith('text/html')) return page;

    const home = new URL('/', request.url).href;
    const image = new URL('sparta-compartilhar.jpg', home).href;
    const set = (key, value) => ({
      element(tag) { tag.setAttribute(key, value); }
    });
    return new HTMLRewriter()
      .on('link[rel="canonical"]', set('href', home))
      .on('meta[property="og:url"]', set('content', home))
      .on('meta[property="og:image"]', set('content', image))
      .on('meta[property="og:image:secure_url"]', set('content', image))
      .on('meta[name="twitter:image"]', set('content', image))
      .transform(page);
  }
};
