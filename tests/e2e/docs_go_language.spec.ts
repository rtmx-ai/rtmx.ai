import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

/**
 * REQ-SITE-192 / REQ-MONO-086a: /docs/ Quick Start installs the Go binary.
 * REQ-SITE-194 / REQ-MONO-086c: CLI reference rtmx tui ships in the Go binary.
 * REQ-SITE-193 / REQ-MONO-086b: Architecture documents the Go implementation.
 * REQ-SITE-195 / REQ-MONO-086d: Patterns and whitepapers install the Go binary.
 * REQ-SITE-196 / REQ-MONO-086e: Verify and from-tests docs are multi-language.
 * REQ-SITE-197 / REQ-MONO-086f: Draft Show HN retires the Python CLI.
 */

const INDEX = path.join(process.cwd(), 'src/content/docs/docs/index.mdx');
const CLI = path.join(process.cwd(), 'src/content/docs/docs/guides/cli-reference.md');
const ARCH = path.join(process.cwd(), 'src/content/docs/docs/reference/architecture.md');
const PATTERNS = path.join(process.cwd(), 'src/content/docs/docs/guides/patterns.md');
const RTMX_101_TYP = path.join(process.cwd(), 'whitepapers/rtmx-101.typ');
const PATTERNS_TYP = path.join(process.cwd(), 'whitepapers/patterns.typ');
const RTMX_101_PDF = path.join(process.cwd(), 'public/whitepapers/rtmx-101.pdf');
const PATTERNS_PDF = path.join(process.cwd(), 'public/whitepapers/patterns.pdf');
const LIFECYCLE = path.join(process.cwd(), 'src/content/docs/docs/reference/lifecycle.md');
const QUICKSTART = path.join(process.cwd(), 'src/content/docs/docs/quickstart.md');
const CONFIG = path.join(process.cwd(), 'src/content/docs/docs/guides/configuration.md');
const SHOW_HN_DRAFT = path.join(process.cwd(), 'docs/show-hn-v0.1.0.md');

test.describe('docs index installs Go binary (SITE-192)', () => {
  test('docs index source names the Go release and Homebrew install', () => {
    const md = fs.readFileSync(INDEX, 'utf8');
    expect(md).toContain('v2.2.0');
    expect(md).not.toContain('v0.0.5');
    expect(md).toContain('brew install rtmx-ai/tap/rtmx');
    expect(md).not.toContain('pip install rtmx');
    expect(md).toContain('/docs/installation');
  });

  test('docs index page renders the Go badge and Quick Start', async ({ page }) => {
    const resp = await page.goto('/docs/');
    expect(resp?.status()).toBe(200);
    const main = page.locator('main');
    await expect(main).toContainText('v2.2.0');
    await expect(main).not.toContainText('v0.0.5');
    await expect(main).toContainText('brew install rtmx-ai/tap/rtmx');
    await expect(main).not.toContainText('pip install rtmx');
  });
});

test.describe('tui ships in Go binary (SITE-194)', () => {
  test('CLI reference source documents rtmx tui in the Go binary', () => {
    const md = fs.readFileSync(CLI, 'utf8');
    expect(md).toContain('rtmx tui');
    expect(md).toContain('ships in the Go binary');
    expect(md).not.toContain('pip install rtmx[tui]');
    expect(md).not.toContain('Requires `rtmx[tui]` extra');
    expect(md).not.toContain('rtmx[tui]');
  });

  test('CLI reference page renders the Go TUI without a pip extra', async ({ page }) => {
    const resp = await page.goto('/docs/guides/cli-reference');
    expect(resp?.status()).toBe(200);
    const main = page.locator('main');
    await expect(main).toContainText('rtmx tui');
    await expect(main).toContainText('ships in the Go binary');
    await expect(main).not.toContainText('pip install rtmx[tui]');
    await expect(main).not.toContainText('Requires rtmx[tui] extra');
  });
});

test.describe('architecture documents Go (SITE-193)', () => {
  test('architecture source documents Go layout and types', () => {
    const md = fs.readFileSync(ARCH, 'utf8');
    expect(md).toContain('database.Database');
    expect(md).toContain('database.Requirement');
    expect(md).toContain('cmd/rtmx');
    expect(md).toContain('internal/');
    expect(md).toContain('pkg/rtmx');
    expect(md).toContain('RTM Core');
    expect(md).not.toContain('src/rtmx/');
    expect(md).not.toContain('from rtmx.cli.status');
    expect(md).not.toContain('cli/main.py');
    expect(md).not.toContain('```python');
    expect(md).not.toContain('RTMDatabase');
  });

  test('architecture page renders the Go implementation', async ({ page }) => {
    const resp = await page.goto('/docs/reference/architecture');
    expect(resp?.status()).toBe(200);
    const main = page.locator('main');
    await expect(main).toContainText('database.Database');
    await expect(main).toContainText('database.Requirement');
    await expect(main).toContainText('cmd/rtmx');
    await expect(main).toContainText('pkg/rtmx');
    await expect(main).not.toContainText('src/rtmx/');
    await expect(main).not.toContainText('from rtmx.cli.status');
    await expect(main).not.toContainText('RTMDatabase');
  });
});

function parsePdfObjects(buf: Buffer): Map<number, string> {
  const text = buf.toString('latin1');
  const objs = new Map<number, string>();
  const re = /(\d+)\s+0\s+obj\s*([\s\S]*?)endobj/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text))) {
    objs.set(Number(match[1]), match[2]);
  }
  return objs;
}

function inflatePdfStream(body: string): string | null {
  const stream = body.match(/stream\r?\n([\s\S]*?)\r?\nendstream/);
  if (!stream) return null;
  const raw = Buffer.from(stream[1], 'latin1');
  if (/\/Filter\s*\/FlateDecode/.test(body)) {
    return zlib.inflateSync(raw).toString('latin1');
  }
  return raw.toString('latin1');
}

function hexToUtf16(hex: string): string {
  let out = '';
  for (let i = 0; i < hex.length; i += 4) {
    out += String.fromCharCode(parseInt(hex.slice(i, i + 4).padEnd(4, '0'), 16));
  }
  return out;
}

function parseToUnicode(cmap: string): Map<number, string> {
  const map = new Map<number, string>();
  for (const block of cmap.match(/beginbfchar([\s\S]*?)endbfchar/g) || []) {
    for (const pair of block.matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g)) {
      map.set(parseInt(pair[1], 16), hexToUtf16(pair[2]));
    }
  }
  for (const block of cmap.match(/beginbfrange([\s\S]*?)endbfrange/g) || []) {
    for (const line of block.matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g)) {
      const start = parseInt(line[1], 16);
      const end = parseInt(line[2], 16);
      let dest = parseInt(line[3], 16);
      for (let cid = start; cid <= end; cid += 1, dest += 1) {
        map.set(cid, String.fromCharCode(dest));
      }
    }
  }
  return map;
}

function decodePdfLiteral(value: string): Buffer {
  const out: number[] = [];
  for (let i = 0; i < value.length; i += 1) {
    if (value[i] !== '\\') {
      out.push(value.charCodeAt(i));
      continue;
    }
    const next = value[++i];
    if (next === 'n') out.push(10);
    else if (next === 'r') out.push(13);
    else if (next === 't') out.push(9);
    else if (next === 'b') out.push(8);
    else if (next === 'f') out.push(12);
    else if (next === '(' || next === ')' || next === '\\') out.push(next.charCodeAt(0));
    else if (/[0-7]/.test(next)) {
      let oct = next;
      if (/[0-7]/.test(value[i + 1] || '')) oct += value[++i];
      if (/[0-7]/.test(value[i + 1] || '')) oct += value[++i];
      out.push(parseInt(oct, 8));
    } else {
      out.push(next.charCodeAt(0));
    }
  }
  return Buffer.from(out);
}

/** Decode Typst Identity-H PDFs via shared /Resources and per-font ToUnicode maps. */
function extractPdfText(buf: Buffer): string {
  const objs = parsePdfObjects(buf);
  const fontsByRes = new Map<number, Record<string, Map<number, string>>>();
  for (const [id, body] of objs) {
    const fontDict = body.match(/\/Font\s*<<([\s\S]*?)>>/);
    if (!fontDict) continue;
    const fonts: Record<string, Map<number, string>> = {};
    for (const font of fontDict[1].matchAll(/\/(F\d+)\s+(\d+)\s+0\s+R/g)) {
      const fontBody = objs.get(Number(font[2])) || '';
      const toUnicode = fontBody.match(/\/ToUnicode\s+(\d+)\s+0\s+R/);
      fonts[font[1]] = toUnicode
        ? parseToUnicode(inflatePdfStream(objs.get(Number(toUnicode[1])) || '') || '')
        : new Map();
    }
    fontsByRes.set(id, fonts);
  }

  const pages: { id: number; content: string; fonts: Record<string, Map<number, string>> }[] = [];
  for (const [id, body] of objs) {
    if (!/\/Type\s*\/Page\b/.test(body) || /\/Type\s*\/Pages\b/.test(body)) continue;
    const contents = body.match(/\/Contents\s+(\d+)\s+0\s+R/);
    const resources = body.match(/\/Resources\s+(\d+)\s+0\s+R/);
    if (!contents || !resources) continue;
    pages.push({
      id,
      content: inflatePdfStream(objs.get(Number(contents[1])) || '') || '',
      fonts: fontsByRes.get(Number(resources[1])) || {},
    });
  }
  pages.sort((a, b) => a.id - b.id);

  let text = '';
  for (const page of pages) {
    let font: Map<number, string> | null = null;
    const token =
      /\/(F\d+)\s+[\d.]+\s+Tf|\[((?:[^\[\]]|\([^)]*\))*?)\]\s*TJ|<([0-9A-Fa-f]+)>\s*Tj|\(((?:\\.|[^\\)])*)\)\s*Tj/g;
    let match: RegExpExecArray | null;
    while ((match = token.exec(page.content))) {
      if (match[1]) {
        font = page.fonts[match[1]] || new Map();
        continue;
      }
      const map = font || new Map<number, string>();
      let bytes: Buffer;
      if (match[2] !== undefined) {
        const parts = [...match[2].matchAll(/\(((?:\\.|[^\\)])*)\)|<([0-9A-Fa-f]+)>/g)];
        bytes = Buffer.concat(
          parts.map((part) =>
            part[1] !== undefined ? decodePdfLiteral(part[1]) : Buffer.from(part[2], 'hex'),
          ),
        );
      } else if (match[3]) {
        bytes = Buffer.from(match[3], 'hex');
      } else {
        bytes = decodePdfLiteral(match[4]);
      }
      for (let i = 0; i + 1 < bytes.length; i += 2) {
        text += map.get(bytes.readUInt16BE(i)) ?? '';
      }
    }
    text += '\n';
  }
  return text.replace(/\s+/g, ' ');
}

function assertGoInstallPdf(buf: Buffer, expected: string) {
  const text = extractPdfText(buf);
  expect(text).toContain(expected);
  expect(text).not.toContain('pip install rtmx');
  expect(text).not.toContain('RTMDatabase');
}

test.describe('patterns and whitepapers install Go (SITE-195)', () => {
  test('patterns guide and Typst sources install the Go binary', () => {
    const patterns = fs.readFileSync(PATTERNS, 'utf8');
    expect(patterns).toContain('curl -fsSL https://rtmx.ai/install.sh | sh');
    expect(patterns).toContain('rtmx verify --update');
    expect(patterns).not.toContain('pip install rtmx');
    expect(patterns).not.toContain('RTMDatabase');

    const rtmx101 = fs.readFileSync(RTMX_101_TYP, 'utf8');
    expect(rtmx101).toContain('brew install rtmx-ai/tap/rtmx');
    expect(rtmx101).not.toContain('pip install rtmx');
    expect(rtmx101).not.toContain('RTMDatabase');

    const patternsTyp = fs.readFileSync(PATTERNS_TYP, 'utf8');
    expect(patternsTyp).toContain('curl -fsSL https://rtmx.ai/install.sh | sh');
    expect(patternsTyp).not.toContain('pip install rtmx');
    expect(patternsTyp).not.toContain('RTMDatabase');
  });

  test('published whitepaper PDFs install the Go binary', () => {
    assertGoInstallPdf(fs.readFileSync(RTMX_101_PDF), 'brew install rtmx-ai/tap/rtmx');
    assertGoInstallPdf(fs.readFileSync(PATTERNS_PDF), 'curl -fsSL https://rtmx.ai/install.sh | sh');
  });

  test('patterns page and live PDFs install the Go binary', async ({ page }) => {
    const resp = await page.goto('/docs/guides/patterns');
    expect(resp?.status()).toBe(200);
    const main = page.locator('main');
    await expect(main).toContainText('curl -fsSL https://rtmx.ai/install.sh | sh');
    await expect(main).toContainText('rtmx verify --update');
    await expect(main).not.toContainText('pip install rtmx');
    await expect(main).not.toContainText('RTMDatabase');

    const rtmx101 = await page.request.get('/whitepapers/rtmx-101.pdf');
    expect(rtmx101.status()).toBe(200);
    assertGoInstallPdf(Buffer.from(await rtmx101.body()), 'brew install rtmx-ai/tap/rtmx');

    const patternsPdf = await page.request.get('/whitepapers/patterns.pdf');
    expect(patternsPdf.status()).toBe(200);
    assertGoInstallPdf(Buffer.from(await patternsPdf.body()), 'curl -fsSL https://rtmx.ai/install.sh | sh');
  });
});

test.describe('verify and from-tests are multi-language (SITE-196)', () => {
  test('patterns verify description is not limited to pytest markers', () => {
    const patterns = fs.readFileSync(PATTERNS, 'utf8');
    expect(patterns).not.toContain('Runs all tests with `@pytest.mark.req()` markers');
    expect(patterns).toContain('language markers');
    expect(patterns).toContain('/docs/guides/markers');
  });

  test('lifecycle, quickstart, and configuration treat pytest as one language', () => {
    const lifecycle = fs.readFileSync(LIFECYCLE, 'utf8');
    expect(lifecycle).toContain('@pytest.mark.req("REQ-AUTH-001")');
    expect(lifecycle).toContain('/docs/guides/markers');

    const quickstart = fs.readFileSync(QUICKSTART, 'utf8');
    expect(quickstart).toContain('@pytest.mark.req("REQ-AUTH-001")');
    expect(quickstart).toContain('/docs/guides/markers');
    expect(quickstart).toContain('language matrix');

    const config = fs.readFileSync(CONFIG, 'utf8');
    expect(config).toContain('one language integration');
    expect(config).toContain('They are not the RTMX runtime');
    expect(config).toContain('/docs/guides/markers');
  });

  test('site pages render multi-language verify and from-tests copy', async ({ page }) => {
    const patterns = await page.goto('/docs/guides/patterns');
    expect(patterns?.status()).toBe(200);
    await expect(page.locator('main')).toContainText('language markers');
    await expect(page.locator('main')).not.toContainText('Runs all tests with @pytest.mark.req() markers');

    const lifecycle = await page.goto('/docs/reference/lifecycle');
    expect(lifecycle?.status()).toBe(200);
    await expect(page.locator('main')).toContainText('Test Markers');

    const quickstart = await page.goto('/docs/quickstart');
    expect(quickstart?.status()).toBe(200);
    await expect(page.locator('main')).toContainText('language matrix');

    const config = await page.goto('/docs/guides/configuration');
    expect(config?.status()).toBe(200);
    await expect(page.locator('main')).toContainText('one language integration');
    await expect(page.locator('main')).toContainText('They are not the RTMX runtime');
  });
});

test.describe('draft Show HN retires Python CLI (SITE-197)', () => {
  test('draft FAQ does not keep the Python CLI available', () => {
    const draft = fs.readFileSync(SHOW_HN_DRAFT, 'utf8');
    expect(draft).not.toContain('Python CLI still available but deprecated');
    expect(draft).toContain('brew install rtmx-ai/tap/rtmx');
    expect(draft).toContain('Single static binary');
    expect(draft).toContain('The earlier Python CLI is retired');
    expect(draft).toContain('non-Python/Go');
  });
});
