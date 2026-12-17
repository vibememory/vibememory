// Only the selected API namespaces reach the private tunnel. All other paths are static assets.
export function needsLegacySkillManifest(userAgent = '') {
  if (userAgent.startsWith('VibeMemoryBootstrap/')) return true;
  const match = /^VibeMemoryCLI\/(\d+)\.(\d+)\.(\d+)(?:\s|$)/.exec(userAgent);
  if (!match) return false;
  const version = match.slice(1).map(Number);
  return version[0] < 3 || (version[0] === 3 && version[1] < 11);
}

export function canonicalHttpsUrl(input) {
  const url = new URL(input);
  const needsHttps = url.protocol !== 'https:';
  const needsCanonicalHost = url.hostname === 'www.vibememory.io';
  if (!needsHttps && !needsCanonicalHost) return null;

  url.protocol = 'https:';
  if (needsCanonicalHost) url.hostname = 'vibememory.io';
  return url.toString();
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const canonicalUrl = canonicalHttpsUrl(url);
    if (canonicalUrl) {
      return new Response(null, {
        status: 308,
        headers: {
          'Location': canonicalUrl,
          'Cache-Control': 'public, max-age=86400',
          'Strict-Transport-Security': 'max-age=31536000; includeSubDomains'
        }
      });
    }
    const canonicalRedirects = new Map([
      ['/index', '/'],
      ['/index.html', '/'],
      ['/guide.html', '/guide'],
      ['/guide/', '/guide'],
      ['/privacy.html', '/privacy'],
      ['/privacy/', '/privacy'],
      ['/terms.html', '/terms'],
      ['/terms/', '/terms']
    ]);
    const canonicalPath = canonicalRedirects.get(url.pathname);
    if (canonicalPath && ['GET', 'HEAD'].includes(request.method)) {
      url.pathname = canonicalPath;
      return new Response(null, {
        status: 308,
        headers: {
          'Location': url.pathname + url.search,
          'Cache-Control': 'public, max-age=86400',
          'Strict-Transport-Security': 'max-age=31536000; includeSubDomains'
        }
      });
    }
    const sessionCookie = request.headers.get('Cookie') || '';
    const hasSession = /(?:^|;\s*)vm_session=/.test(sessionCookie);
    if (url.pathname === '/' && ['GET', 'HEAD'].includes(request.method) && hasSession) {
      try {
        const target = new URL('http://127.0.0.1:8080/auth/me');
        const headers = new Headers(request.headers);
        headers.delete('Host'); headers.delete('Forwarded');
        headers.set('X-Forwarded-Host', url.host);
        headers.set('X-Forwarded-Proto', url.protocol.slice(0, -1));
        const session = await env.MEMORY_ORIGIN.fetch(new Request(target, {
          method: 'GET', headers, redirect: 'manual'
        }));
        const signedIn = session.ok;
        await session.body?.cancel();
        if (signedIn) {
          return new Response(null, {
            status: 302,
            headers: {'Location':'/console', 'Cache-Control':'no-store',
              'Strict-Transport-Security':'max-age=31536000; includeSubDomains'}
          });
        }
      } catch { /* A session-check failure must not make the public landing unavailable. */ }
    }
    if (url.pathname === '/skills/vibe-memory/manifest.json'
        && ['GET', 'HEAD'].includes(request.method)
        && needsLegacySkillManifest(request.headers.get('User-Agent') || '')) {
      const legacyUrl = new URL(request.url);
      legacyUrl.pathname = '/skills/vibe-memory/manifest-v1.json';
      const asset = await env.ASSETS.fetch(new Request(legacyUrl, request));
      const response = new Response(asset.body, asset);
      response.headers.set('Cache-Control', 'no-store');
      response.headers.set('X-Content-Type-Options', 'nosniff');
      return response;
    }
    const apiPath = url.pathname.startsWith('/auth/')
      || url.pathname.startsWith('/v1/')
      || url.pathname.startsWith('/oauth/')
      || url.pathname.startsWith('/.well-known/')
      || ['/mcp','/health','/openapi.json'].includes(url.pathname);
    if (apiPath) {
      try {
        const target = new URL('http://127.0.0.1:8080');
        target.pathname = url.pathname; target.search = url.search;
        const headers = new Headers(request.headers);
        headers.delete('Host'); headers.delete('Forwarded');
        headers.set('X-Forwarded-Host', url.host);
        headers.set('X-Forwarded-Proto', url.protocol.slice(0, -1));
        const upstream = await env.MEMORY_ORIGIN.fetch(new Request(target, {
          method: request.method, headers,
          body: ['GET','HEAD'].includes(request.method) ? undefined : request.body,
          redirect: 'manual'
        }));
        const response = new Response(upstream.body, upstream);
        response.headers.set('Cache-Control', 'no-store');
        response.headers.set('X-Content-Type-Options', 'nosniff');
        response.headers.set('X-Robots-Tag', 'noindex, nofollow');
        response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
        return response;
      } catch {
        return Response.json({detail:'기억 서버에 연결할 수 없습니다. 잠시 후 다시 시도해주세요.'}, {status:503, headers:{'Cache-Control':'no-store','Strict-Transport-Security':'max-age=31536000; includeSubDomains'}});
      }
    }
    return env.ASSETS.fetch(request);
  }
};
