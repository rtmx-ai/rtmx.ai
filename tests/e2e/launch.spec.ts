import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PUBLIC_RTMX_README_URL, resolveRtmxRoot } from './rtmx_root';

/**
 * REQ-SITE-029: Show HN launch checklist readiness.
 * Coordinates rtmx README, blog, media, and install path.
 */

const here = path.dirname(fileURLToPath(import.meta.url));
const rtmxRoot = resolveRtmxRoot();
const siteRoot = path.resolve(here, '../..');

test.describe('Show HN launch readiness (SITE-029)', () => {
  test('rtmx README is a Sync-client landing page (029a/b/c)', async () => {
    const readmePath = path.join(rtmxRoot, 'README.md');
    test.skip(!fs.existsSync(readmePath), `rtmx checkout missing at ${rtmxRoot}`);
    const readme = fs.readFileSync(readmePath, 'utf8');
    expect(readme).toMatch(/docs\/assets\/rtmx-workflow\.gif/);
    expect(readme).toMatch(/```mermaid/);
    expect(readme).toMatch(/brew install rtmx-ai\/tap\/rtmx/);
    expect(readme).toMatch(/Read the backstory/);
    expect(readme).toMatch(/rtmx\.ai\/blog\/show-hn-rtmx/);
    // Sync framing lands after CLI sync-push; require it when present.
    if (/rtmx\.ai\/sync/i.test(readme)) {
      expect(readme).toMatch(/open source client|how you enter/i);
    }
  });

  test('blog post is published in content tree (029g)', async () => {
    const blog = path.join(siteRoot, 'src/content/docs/docs/blog/show-hn-rtmx.md');
    expect(fs.existsSync(blog)).toBeTruthy();
    const body = fs.readFileSync(blog, 'utf8');
    expect(body.length).toBeGreaterThan(500);
  });

  test('media assets required by README exist (029h)', async () => {
    test.skip(
      !fs.existsSync(path.join(rtmxRoot, 'docs/assets')),
      `rtmx docs/assets missing at ${rtmxRoot}`,
    );
    for (const name of ['rtmx-workflow.gif', 'rtmx-commands.gif', 'rtmx-mcp-setup.gif']) {
      const p = path.join(rtmxRoot, 'docs/assets', name);
      expect(fs.existsSync(p), `missing ${p}`).toBeTruthy();
    }
  });

  test('Sync explainer is linked from site nav for launch path', async ({ page }) => {
    await page.goto('/sync');
    await expect(page.getByTestId('sync-explainer')).toBeVisible();
    await expect(page.getByTestId('nav-sync')).toBeVisible();
  });
});

async function readCanonicalRtmxReadme(): Promise<string> {
  const sibling = path.resolve(here, '../../../rtmx/README.md');
  if (fs.existsSync(sibling)) {
    return fs.readFileSync(sibling, 'utf8');
  }
  const res = await fetch(PUBLIC_RTMX_README_URL);
  expect(res.ok, `public rtmx README ${res.status}`).toBeTruthy();
  return await res.text();
}

test('rtmx README landing page (SITE-029a)', async () => {
  const readme = await readCanonicalRtmxReadme();
  expect(readme).not.toMatch(/Track what you built, what's tested, and what's next/);
  expect(readme).toMatch(/!\[RTMX workflow\]\(docs\/assets\/rtmx-workflow\.gif\)/);
  expect(readme).toMatch(/open source client for \[RTMX Sync\]/i);
  expect(readme).toMatch(/brew install rtmx-ai\/tap\/rtmx/);
  expect(readme).toMatch(/^## What It Does$/m);
  expect(readme).toMatch(/\| `rtmx status` \|/);
  expect(readme).toMatch(/\| `rtmx verify` \|/);
  expect(readme).toMatch(/https:\/\/rtmx\.ai\/sync/);
});

test('README workflow GIF and Mermaid (SITE-029b)', async () => {
  const readme = await readCanonicalRtmxReadme();
  expect(readme).toMatch(/!\[RTMX workflow\]\(docs\/assets\/rtmx-workflow\.gif\)/);
  const mermaid = [...readme.matchAll(/```mermaid\n([\s\S]*?)```/g)];
  expect(mermaid.length).toBeGreaterThanOrEqual(3);
  for (const block of mermaid) {
    expect(block[1].trim().length).toBeGreaterThan(20);
    expect(block[1]).toMatch(/flowchart|block-beta|stateDiagram|graph\b/);
  }
});

test('README backstory link (SITE-029c)', async () => {
  const readme = await readCanonicalRtmxReadme();
  expect(readme).toMatch(/Read the backstory/);
  expect(readme).toMatch(/\[Read the backstory\]\(https:\/\/rtmx\.ai\/blog\/show-hn-rtmx\)/);
  const legacy = await fetch('https://rtmx.ai/blog/show-hn-rtmx/');
  expect(legacy.ok, `legacy backstory ${legacy.status}`).toBeTruthy();
  const legacyHtml = await legacy.text();
  expect(legacyHtml).toMatch(/\/docs\/blog\/show-hn-rtmx/);
  const live = await fetch('https://rtmx.ai/docs/blog/show-hn-rtmx/');
  expect(live.ok, `live backstory ${live.status}`).toBeTruthy();
  const html = await live.text();
  expect(html).toMatch(/Show HN/i);
});

test('landing page embeds product demo video (SITE-018)', async ({ page }) => {
  await page.goto('/');
  const video = page.getByTestId('product-demo-video');
  await expect(video).toBeVisible();
  const src = await video.locator('source').getAttribute('src');
  expect(src).toBe('/demo/rtmx-product-demo.mp4');
});
