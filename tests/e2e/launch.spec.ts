import { test, expect, type Page } from '@playwright/test';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchPublic } from './github_fetch';
import { PUBLIC_RTMX_README_URL, resolveRtmxRoot } from './rtmx_root';

const HOMEBREW_FORMULA_URL =
  'https://raw.githubusercontent.com/rtmx-ai/homebrew-tap/main/Formula/rtmx.rb';

function homebrewPlatformSuffix(): string {
  const osName =
    process.platform === 'darwin' ? 'darwin' : process.platform === 'linux' ? 'linux' : '';
  const arch = process.arch === 'arm64' ? 'arm64' : process.arch === 'x64' ? 'amd64' : '';
  expect(osName, `unsupported platform ${process.platform}`).toBeTruthy();
  expect(arch, `unsupported arch ${process.arch}`).toBeTruthy();
  return `_${osName}_${arch}.tar.gz`;
}

async function readHomebrewFormula(): Promise<string> {
  const res = await fetchPublic(HOMEBREW_FORMULA_URL);
  expect(res.ok, `homebrew formula ${res.status}`).toBeTruthy();
  return await res.text();
}

function formulaReleaseArtifact(formula: string): { version: string; url: string; sha256: string } {
  const version = formula.match(/^\s*version "([^"]+)"/m)?.[1] ?? '';
  expect(version, 'formula version').toMatch(/^\d+\.\d+\.\d+$/);
  const suffix = homebrewPlatformSuffix();
  const url = [...formula.matchAll(/url "([^"]+)"/g)]
    .map((match) => match[1])
    .find((candidate) => candidate.endsWith(suffix));
  expect(url, `formula url for ${suffix}`).toBeTruthy();
  expect(url).toContain(`/v${version}/rtmx_${version}${suffix}`);
  const urlIndex = formula.indexOf(`url "${url}"`);
  const sha256 = formula.slice(urlIndex).match(/sha256 "([0-9a-f]{64})"/)?.[1] ?? '';
  expect(sha256, `formula sha256 for ${suffix}`).toMatch(/^[0-9a-f]{64}$/);
  return { version, url: url!, sha256 };
}

async function downloadHomebrewTarball(): Promise<{
  version: string;
  dir: string;
  archive: string;
}> {
  const artifact = formulaReleaseArtifact(await readHomebrewFormula());
  const res = await fetchPublic(artifact.url, { redirect: 'follow' });
  expect(res.ok, `download ${artifact.url} ${res.status}`).toBeTruthy();
  const bytes = Buffer.from(await res.arrayBuffer());
  const digest = createHash('sha256').update(bytes).digest('hex');
  expect(digest, 'downloaded tarball sha256').toBe(artifact.sha256);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rtmx-homebrew-'));
  const archive = path.join(dir, 'rtmx.tar.gz');
  fs.writeFileSync(archive, bytes);
  return { version: artifact.version, dir, archive };
}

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
  const res = await fetchPublic(PUBLIC_RTMX_README_URL);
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

test('Homebrew formula publishes a platform release tarball (SITE-029d)', async () => {
  const formula = await readHomebrewFormula();
  expect(formula).toMatch(/class Rtmx < Formula/);
  const artifact = formulaReleaseArtifact(formula);
  expect(artifact.url).toMatch(
    /^https:\/\/github\.com\/rtmx-ai\/rtmx\/releases\/download\/v\d+\.\d+\.\d+\/rtmx_\d+\.\d+\.\d+_(darwin|linux)_(amd64|arm64)\.tar\.gz$/,
  );
  const head = await fetchPublic(artifact.url, { method: 'HEAD', redirect: 'follow' });
  expect(head.ok, `release tarball ${head.status} ${artifact.url}`).toBeTruthy();
});

test('Homebrew release tarball matches formula sha256 and contains rtmx (SITE-029d)', async () => {
  test.setTimeout(120_000);
  const downloaded = await downloadHomebrewTarball();
  try {
    const listing = execFileSync('tar', ['-tzf', downloaded.archive], { encoding: 'utf8' });
    expect(listing.split('\n')).toContain('rtmx');
  } finally {
    fs.rmSync(downloaded.dir, { recursive: true, force: true });
  }
});

test('brew install rtmx-ai/tap/rtmx works on a clean machine (SITE-029d)', async () => {
  test.setTimeout(120_000);
  const downloaded = await downloadHomebrewTarball();
  try {
    execFileSync('tar', ['-xzf', downloaded.archive, '-C', downloaded.dir, 'rtmx']);
    const binary = path.join(downloaded.dir, 'rtmx');
    fs.chmodSync(binary, 0o755);
    const ran = spawnSync(binary, ['version'], { encoding: 'utf8' });
    expect(ran.status, ran.stderr || ran.stdout).toBe(0);
    const output = `${ran.stdout}${ran.stderr}`;
    expect(output).toMatch(new RegExp(`rtmx version ${downloaded.version}\\b`));
  } finally {
    fs.rmSync(downloaded.dir, { recursive: true, force: true });
  }
});

async function latestReleaseTag(): Promise<string> {
  const res = await fetchPublic('https://github.com/rtmx-ai/rtmx/releases/latest', {
    redirect: 'follow',
  });
  expect(res.ok, `latest release ${res.status}`).toBeTruthy();
  const tag = res.url.match(/\/releases\/tag\/(v\d+\.\d+\.\d+)$/)?.[1] ?? '';
  expect(tag, `latest release url ${res.url}`).toMatch(/^v\d+\.\d+\.\d+$/);
  return tag;
}

test('A tagged rtmx release exists (SITE-029e)', async () => {
  const tag = await latestReleaseTag();
  expect(tag).toMatch(/^v\d+\.\d+\.\d+$/);
});

test('Show HN post links to GitHub releases (SITE-029e)', async () => {
  const blog = path.join(siteRoot, 'src/content/docs/docs/blog/show-hn-rtmx.md');
  const body = fs.readFileSync(blog, 'utf8');
  expect(body).toContain('https://github.com/rtmx-ai/rtmx/releases');
  const live = await fetch('https://rtmx.ai/docs/blog/show-hn-rtmx/');
  expect(live.ok, `live Show HN post ${live.status}`).toBeTruthy();
  const html = await live.text();
  expect(html).toContain('https://github.com/rtmx-ai/rtmx/releases');
});

test('A tagged release exists matching the post version (SITE-029e)', async () => {
  const tag = await latestReleaseTag();
  const formula = await readHomebrewFormula();
  const version = formula.match(/^\s*version "([^"]+)"/m)?.[1] ?? '';
  expect(version).toMatch(/^\d+\.\d+\.\d+$/);
  expect(tag).toBe(`v${version}`);
  const blog = fs.readFileSync(
    path.join(siteRoot, 'src/content/docs/docs/blog/show-hn-rtmx.md'),
    'utf8',
  );
  expect(blog).toMatch(/brew install rtmx-ai\/tap\/rtmx/);
  expect(blog).toContain('https://github.com/rtmx-ai/rtmx/releases');
});

const SHOW_HN_TITLE =
  'Show HN: RTMX -- What I Built to Stop AI Agents from Building the Wrong Thing';

test('Show HN blog post is published in the content tree (SITE-029g)', async () => {
  const blog = path.join(siteRoot, 'src/content/docs/docs/blog/show-hn-rtmx.md');
  expect(fs.existsSync(blog), blog).toBeTruthy();
  const body = fs.readFileSync(blog, 'utf8');
  expect(body).toContain(SHOW_HN_TITLE);
  expect(body.length).toBeGreaterThan(500);
});

test('Show HN blog post is accessible on the live site (SITE-029g)', async () => {
  const live = await fetch('https://rtmx.ai/docs/blog/show-hn-rtmx/');
  expect(live.ok, `live Show HN post ${live.status}`).toBeTruthy();
  const html = await live.text();
  expect(html).toContain(SHOW_HN_TITLE);
});

test('Blog post published and accessible (SITE-029g)', async () => {
  const legacy = await fetch('https://rtmx.ai/blog/show-hn-rtmx/');
  expect(legacy.ok, `legacy Show HN path ${legacy.status}`).toBeTruthy();
  const legacyHtml = await legacy.text();
  expect(legacyHtml).toMatch(/\/docs\/blog\/show-hn-rtmx/);
  const live = await fetch('https://rtmx.ai/docs/blog/show-hn-rtmx/');
  expect(live.ok, `canonical Show HN path ${live.status}`).toBeTruthy();
  expect(await live.text()).toContain(SHOW_HN_TITLE);
});

const PUBLIC_RTMX_ASSET_BASE =
  'https://raw.githubusercontent.com/rtmx-ai/rtmx/main/docs/assets';

const LAUNCH_MEDIA_ASSETS = [
  'rtmx-workflow.gif',
  'rtmx-commands.gif',
  'rtmx-mcp-setup.gif',
  'rtmx-agent-loop.gif',
  'rtmx-status.png',
  'rtmx-backlog.png',
  'rtmx-health.png',
] as const;

test('Launch media assets are committed on public rtmx main (SITE-029h)', async () => {
  for (const name of LAUNCH_MEDIA_ASSETS) {
    const url = `${PUBLIC_RTMX_ASSET_BASE}/${name}`;
    const res = await fetchPublic(url);
    expect(res.ok, `committed asset ${name} ${res.status}`).toBeTruthy();
    const bytes = Buffer.from(await res.arrayBuffer());
    expect(bytes.length, `${name} size`).toBeGreaterThan(5_000);
  }
});

function imageDimensions(name: string, bytes: Buffer): { width: number; height: number } {
  if (name.endsWith('.gif')) {
    expect(bytes.subarray(0, 6).toString('ascii'), `${name} magic`).toMatch(/^GIF8[79]a$/);
    return {
      width: bytes.readUInt16LE(6),
      height: bytes.readUInt16LE(8),
    };
  }
  expect(bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), `${name} PNG magic`).toBeTruthy();
  return {
    width: bytes.readUInt32BE(16),
    height: bytes.readUInt32BE(20),
  };
}

test('Launch media assets decode as images with nonzero dimensions (SITE-029h)', async () => {
  for (const name of LAUNCH_MEDIA_ASSETS) {
    const res = await fetchPublic(`${PUBLIC_RTMX_ASSET_BASE}/${name}`);
    expect(res.ok, `renderable asset ${name} ${res.status}`).toBeTruthy();
    const contentType = res.headers.get('content-type') ?? '';
    expect(contentType, `${name} content-type`).toMatch(name.endsWith('.gif') ? /image\/gif/ : /image\/png/);
    const bytes = Buffer.from(await res.arrayBuffer());
    const { width, height } = imageDimensions(name, bytes);
    expect(width, `${name} width`).toBeGreaterThan(100);
    expect(height, `${name} height`).toBeGreaterThan(100);
  }
});

const README_RENDERED_GIFS = [
  { alt: 'RTMX workflow', file: 'rtmx-workflow.gif' },
  { alt: 'RTMX commands', file: 'rtmx-commands.gif' },
  { alt: 'RTMX MCP agent session', file: 'rtmx-mcp-setup.gif' },
] as const;

async function renderedGifWidth(page: Page, file: string): Promise<number> {
  const url = `${PUBLIC_RTMX_ASSET_BASE}/${file}`;
  await page.setContent(`<!doctype html><img id="launch-gif" alt="${file}" src="${url}">`);
  const img = page.locator('#launch-gif');
  await expect
    .poll(async () => img.evaluate((el: HTMLImageElement) => el.naturalWidth), {
      message: `${file} naturalWidth`,
      timeout: 15_000,
    })
    .toBeGreaterThan(100);
  return img.evaluate((el: HTMLImageElement) => el.naturalWidth);
}

async function githubReadmeHtml(): Promise<string> {
  const res = await fetchPublic('https://github.com/rtmx-ai/rtmx', {
    headers: { 'user-agent': 'rtmx-site-launch-check' },
  });
  expect(res.ok, `GitHub README ${res.status}`).toBeTruthy();
  return await res.text();
}

test('GitHub README renders the launch GIFs (SITE-029h)', async ({ page }) => {
  test.setTimeout(60_000);
  const html = await githubReadmeHtml();
  for (const gif of README_RENDERED_GIFS) {
    expect(html, gif.file).toContain(gif.file);
    expect(html).toContain(`alt="${gif.alt}"`);
    expect(await renderedGifWidth(page, gif.file), gif.file).toBeGreaterThan(100);
  }
});

test('All media assets committed and rendering (SITE-029h)', async ({ page }) => {
  test.setTimeout(60_000);
  for (const name of LAUNCH_MEDIA_ASSETS) {
    const res = await fetchPublic(`${PUBLIC_RTMX_ASSET_BASE}/${name}`);
    expect(res.ok, `committed asset ${name} ${res.status}`).toBeTruthy();
    const bytes = Buffer.from(await res.arrayBuffer());
    const { width, height } = imageDimensions(name, bytes);
    expect(width, `${name} width`).toBeGreaterThan(100);
    expect(height, `${name} height`).toBeGreaterThan(100);
  }
  const html = await githubReadmeHtml();
  for (const gif of README_RENDERED_GIFS) {
    expect(html, gif.file).toContain(gif.file);
    expect(await renderedGifWidth(page, gif.file), gif.file).toBeGreaterThan(100);
  }
});

test('landing page embeds product demo video (SITE-018)', async ({ page }) => {
  await page.goto('/');
  const video = page.getByTestId('product-demo-video');
  await expect(video).toBeVisible();
  const src = await video.locator('source').getAttribute('src');
  expect(src).toBe('/demo/rtmx-product-demo.mp4');
});
