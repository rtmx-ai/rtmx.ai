import { test, expect } from '@playwright/test';
import http from 'node:http';
import { AddressInfo } from 'node:net';
import { fetchPublic } from './github_fetch';

async function withServer(
  handler: http.RequestListener,
  run: (url: string) => Promise<void>,
): Promise<void> {
  const server = http.createServer(handler);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  try {
    await run(`http://127.0.0.1:${port}/asset`);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve())),
    );
  }
}

test('fetchPublic retries GitHub-style 503 then returns the successful body', async () => {
  let hits = 0;
  await withServer((req, res) => {
    hits += 1;
    if (hits < 3) {
      res.writeHead(503, { 'content-type': 'text/plain' });
      res.end('unavailable');
      return;
    }
    res.writeHead(200, { 'content-type': 'text/plain' });
    res.end('ok-after-retry');
  }, async (url) => {
    const res = await fetchPublic(url, undefined, { attempts: 4, delayMs: 10 });
    expect(res.ok).toBeTruthy();
    expect(await res.text()).toBe('ok-after-retry');
    expect(hits).toBe(3);
  });
});

test('fetchPublic returns the last 503 after retries are exhausted', async () => {
  let hits = 0;
  await withServer((_req, res) => {
    hits += 1;
    res.writeHead(503, { 'content-type': 'text/plain' });
    res.end('still-unavailable');
  }, async (url) => {
    const res = await fetchPublic(url, undefined, { attempts: 3, delayMs: 10 });
    expect(res.status).toBe(503);
    expect(hits).toBe(3);
  });
});
