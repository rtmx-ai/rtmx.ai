/**
 * REQ-SITE-010: GitHub Pages publishes public/_headers as a static file and
 * does not apply those headers to responses. This Worker fetches the origin
 * and serves the same policy on rtmx.ai and www.rtmx.ai.
 */

export const SECURITY_HEADERS: Record<string, string> = {
	'X-Frame-Options': 'DENY',
	'X-Content-Type-Options': 'nosniff',
	'Referrer-Policy': 'strict-origin-when-cross-origin',
	'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
	'Content-Security-Policy':
		"default-src 'self'; script-src 'self' 'unsafe-inline' https://www.google.com https://www.gstatic.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://forms.rtmx.ai https://www.google.com https://sync.rtmx.ai wss://sync.rtmx.ai https: wss:; frame-src https://www.google.com; form-action 'self' https://forms.rtmx.ai; frame-ancestors 'none'; base-uri 'self'",
};

export function parseHeadersFile(text: string): Record<string, string> {
	const headers: Record<string, string> = {};
	for (const raw of text.split(/\r?\n/)) {
		const line = raw.trim();
		if (!line || line === '/*' || line.startsWith('#')) {
			continue;
		}
		const split = line.indexOf(':');
		if (split <= 0) {
			continue;
		}
		headers[line.slice(0, split).trim()] = line.slice(split + 1).trim();
	}
	return headers;
}

export function applySecurityHeaders(
	response: Response,
	policy: Record<string, string> = SECURITY_HEADERS,
): Response {
	const headers = new Headers(response.headers);
	for (const [name, value] of Object.entries(policy)) {
		headers.set(name, value);
	}
	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers,
	});
}

export default {
	async fetch(request: Request): Promise<Response> {
		const origin = await fetch(request);
		return applySecurityHeaders(origin);
	},
};
