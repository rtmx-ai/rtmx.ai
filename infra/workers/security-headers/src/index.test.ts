import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import worker, {
	SECURITY_HEADERS,
	applySecurityHeaders,
	parseHeadersFile,
} from './index.ts';

const headersFile = readFileSync(
	new URL('../../../../public/_headers', import.meta.url),
	'utf8',
);

test('public/_headers declares CSP and X-Frame-Options', () => {
	const parsed = parseHeadersFile(headersFile);
	assert.equal(parsed['X-Frame-Options'], 'DENY');
	assert.match(parsed['Content-Security-Policy'] ?? '', /default-src 'self'/);
	assert.match(parsed['Content-Security-Policy'] ?? '', /frame-ancestors 'none'/);
	assert.match(
		parsed['Content-Security-Policy'] ?? '',
		/https:\/\/static\.cloudflareinsights\.com/,
	);
	assert.match(parsed['Content-Security-Policy'] ?? '', /https:\/\/sync\.rtmx\.ai/);
	assert.match(parsed['Content-Security-Policy'] ?? '', /wss:\/\/sync\.rtmx\.ai/);
	assert.equal(parsed['X-Content-Type-Options'], 'nosniff');
	assert.equal(parsed['Referrer-Policy'], 'strict-origin-when-cross-origin');
});

test('worker policy matches public/_headers', () => {
	assert.deepEqual(SECURITY_HEADERS, parseHeadersFile(headersFile));
});

test('applySecurityHeaders copies policy onto origin responses', () => {
	const origin = new Response('ok', {
		status: 200,
		headers: { 'content-type': 'text/html; charset=utf-8' },
	});
	const secured = applySecurityHeaders(origin);
	assert.equal(secured.status, 200);
	assert.equal(secured.headers.get('X-Frame-Options'), 'DENY');
	assert.match(
		secured.headers.get('Content-Security-Policy') ?? '',
		/default-src 'self'/,
	);
	assert.equal(secured.headers.get('content-type'), 'text/html; charset=utf-8');
});

test('worker fetch applies security headers to origin', async () => {
	const prev = globalThis.fetch;
	globalThis.fetch = async () =>
		new Response('origin-ok', {
			status: 200,
			headers: { 'content-type': 'text/plain' },
		});
	try {
		const res = await worker.fetch(new Request('https://rtmx.ai/pricing/'));
		assert.equal(res.status, 200);
		assert.equal(await res.text(), 'origin-ok');
		assert.equal(res.headers.get('X-Frame-Options'), 'DENY');
		assert.match(
			res.headers.get('Content-Security-Policy') ?? '',
			/frame-ancestors 'none'/,
		);
	} finally {
		globalThis.fetch = prev;
	}
});
