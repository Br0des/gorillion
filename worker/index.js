/**
 * Freebuff Sites entrypoint: serve the built Vite app and fall back to
 * index.html for any path that is not a real file.
 */
export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);
    const url = new URL(request.url);
    const wantsPage = request.method === 'GET' && !url.pathname.includes('.');
    if (response.status === 404 && wantsPage) {
      const fallback = new URL(request.url);
      fallback.pathname = '/';
      fallback.search = '';
      return env.ASSETS.fetch(new Request(fallback.toString(), request));
    }
    return response;
  },
};