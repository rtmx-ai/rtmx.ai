import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

/**
 * REQ-SITE-027: Blog in nav; /docs/blog index lists posts newest-first with dates.
 * REQ-MONO-042: docs namespace under /docs (legacy /blog redirects).
 */

const BLOG_DIR = path.join(process.cwd(), 'src/content/docs/docs/blog');

function blogPostsFromContent(): { title: string; date: string }[] {
  return fs
    .readdirSync(BLOG_DIR)
    .filter((name) => /\.(md|mdx)$/.test(name) && !/^index\./.test(name))
    .map((name) => {
      const body = fs.readFileSync(path.join(BLOG_DIR, name), 'utf8');
      const title = body.match(/^title:\s*"([^"]+)"/m)?.[1] ?? body.match(/^title:\s*(.+)$/m)?.[1];
      const date = body.match(/^date:\s*(\d{4}-\d{2}-\d{2})/m)?.[1];
      expect(title, `${name} title`).toBeTruthy();
      expect(date, `${name} date`).toBeTruthy();
      return { title: title!.trim(), date: date! };
    });
}

test.describe('Blog navigation and index (SITE-027)', () => {
  test('header Blog link reaches /docs/blog index', async ({ page }) => {
    await page.goto('/');
    const navBlog = page.getByTestId('nav-blog');
    await expect(navBlog).toBeVisible();
    await navBlog.click();
    await expect(page).toHaveURL(/\/docs\/blog\/?$/);
  });

  test('blog index lists posts reverse-chronologically with dates', async ({ page }) => {
    await page.goto('/docs/blog');
    const list = page.getByTestId('blog-post-list');
    await expect(list).toBeVisible();

    const items = page.getByTestId('blog-post-item');
    await expect(items).toHaveCount(3);

    const titles = await page.getByTestId('blog-post-link').allTextContents();
    expect(titles[0]).toMatch(/2\.0\.0|verification moat|attestation/i);
    expect(titles[1]).toMatch(/Show HN/);
    expect(titles[2]).toMatch(/Back to Basics|Cleaning Up/i);

    const dates = page.getByTestId('blog-post-date');
    await expect(dates).toHaveCount(3);
    await expect(dates.nth(0)).toContainText(/2026/);
    await expect(dates.nth(1)).toContainText(/2026/);
    await expect(dates.nth(2)).toContainText(/2026/);

    // Newest first: Nov 2.0.0, then Oct Show HN, then older Back to Basics.
    const newest = await dates.nth(0).getAttribute('datetime');
    const middle = await dates.nth(1).getAttribute('datetime');
    const older = await dates.nth(2).getAttribute('datetime');
    expect(newest).toBeTruthy();
    expect(middle).toBeTruthy();
    expect(older).toBeTruthy();
    expect(newest! >= middle!).toBeTruthy();
    expect(middle! >= older!).toBeTruthy();
  });

  test('blog index lists all posts (SITE-027 AC2)', async ({ page }) => {
    const posts = blogPostsFromContent();
    expect(posts.length).toBeGreaterThan(0);
    await page.goto('/docs/blog');
    const list = page.getByTestId('blog-post-list');
    await expect(list).toBeVisible();
    await expect(page.getByTestId('blog-post-item')).toHaveCount(posts.length);
    for (const post of posts) {
      await expect(page.getByTestId('blog-post-link').filter({ hasText: post.title })).toHaveCount(1);
    }
  });

  test('blog posts are reverse-chronological (SITE-027 AC3)', async ({ page }) => {
    const expected = blogPostsFromContent()
      .slice()
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
    await page.goto('/docs/blog');
    const dates = page.getByTestId('blog-post-date');
    await expect(dates).toHaveCount(expected.length);
    const listed = await dates.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('datetime') ?? ''),
    );
    expect(listed).toEqual(expected.map((post) => post.date));
    for (let i = 1; i < listed.length; i++) {
      expect(listed[i - 1]! >= listed[i]!).toBeTruthy();
    }
  });

  test('each blog post shows title and date (SITE-027 AC4)', async ({ page }) => {
    const posts = blogPostsFromContent();
    await page.goto('/docs/blog');
    const items = page.getByTestId('blog-post-item');
    await expect(items).toHaveCount(posts.length);
    for (let i = 0; i < posts.length; i++) {
      const item = items.nth(i);
      const title = (await item.getByTestId('blog-post-link').innerText()).trim();
      const date = await item.getByTestId('blog-post-date').getAttribute('datetime');
      expect(title.length).toBeGreaterThan(0);
      expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(posts.some((post) => post.title === title && post.date === date)).toBeTruthy();
    }
  });

  test('sidebar Blog link is visible (SITE-027 AC1)', async ({ page }) => {
    await page.goto('/docs/');
    const sidebar = page.locator('nav.sidebar');
    await expect(sidebar.getByText('Blog', { exact: true })).toBeVisible();
    await expect(sidebar.getByRole('link', { name: 'All posts' })).toBeVisible();
    await sidebar.getByRole('link', { name: 'All posts' }).click();
    await expect(page).toHaveURL(/\/docs\/blog\/?$/);
  });

  test('test_blog_navigation', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('nav-blog')).toBeVisible();
    await page.goto('/docs/');
    const sidebar = page.locator('nav.sidebar');
    await expect(sidebar.getByText('Blog', { exact: true })).toBeVisible();
    await page.goto('/docs/blog');
    const posts = blogPostsFromContent();
    await expect(page.getByTestId('blog-post-item')).toHaveCount(posts.length);
    const titles = await page.getByTestId('blog-post-link').allTextContents();
    const dates = await page.getByTestId('blog-post-date').evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('datetime') ?? ''),
    );
    expect(titles.map((title) => title.trim()).sort()).toEqual(posts.map((post) => post.title).sort());
    expect(dates).toEqual(
      posts
        .slice()
        .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
        .map((post) => post.date),
    );
  });

  test('SITE-151: legacy /blog redirects to /docs/blog', async ({ page }) => {
    await page.goto('/blog');
    await expect(page).toHaveURL(/\/docs\/blog\/?$/);
  });
});

test.describe('Show HN blog post (SITE-026)', () => {
  test('post is published with frontmatter signals and GitHub link', async ({ page }) => {
    await page.goto('/docs/blog/show-hn-rtmx');

    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Show HN|RTMX/);
    await expect(
      page.locator('main a[href="https://github.com/rtmx-ai/rtmx"]').first(),
    ).toBeVisible();

    // Mermaid fences are present in the rendered page (client plugin renders them).
    const main = page.locator('main');
    await expect(main).toContainText(/rtmx next/i);
    const html = await main.innerHTML();
    expect(html).toMatch(/mermaid|flowchart|stateDiagram/i);

    const body = await main.innerText();
    expect(body.toLowerCase()).not.toContain('rtmx-sync');
    expect(body).not.toMatch(/\$\d+\s*\/\s*(user|seat|month)/i);
  });

  test('Show HN post is accessible at the docs slug (SITE-026 AC1)', async ({ page }) => {
    await page.goto('/docs/blog/show-hn-rtmx');
    await expect(page).toHaveURL(/\/docs\/blog\/show-hn-rtmx\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Show HN/);
    await page.goto('/blog/show-hn-rtmx');
    await expect(page).toHaveURL(/\/docs\/blog\/show-hn-rtmx\/?$/);
  });

  test('Show HN post has title date and description (SITE-026 AC2)', async ({ page }) => {
    const source = fs.readFileSync(
      path.join(process.cwd(), 'src/content/docs/docs/blog/show-hn-rtmx.md'),
      'utf8',
    );
    expect(source).toMatch(/^title:\s*".+"/m);
    expect(source).toMatch(/^description:\s*".+"/m);
    expect(source).toMatch(/^date:\s*\d{4}-\d{2}-\d{2}/m);
    await page.goto('/docs/blog/show-hn-rtmx');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Show HN/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      /CSV in git/,
    );
  });

  test('Show HN post includes Mermaid diagrams (SITE-026 AC3)', async ({ page }) => {
    await page.goto('/docs/blog/show-hn-rtmx');
    const html = await page.locator('main').innerHTML();
    expect(html).toMatch(/mermaid|flowchart|stateDiagram/i);
    await expect(page.locator('main svg').first()).toBeVisible();
  });

  test('Show HN post links to the GitHub repo (SITE-026 AC4)', async ({ page }) => {
    await page.goto('/docs/blog/show-hn-rtmx');
    await expect(
      page.locator('main a[href="https://github.com/rtmx-ai/rtmx"]').first(),
    ).toBeVisible();
  });

  test('Show HN post omits rtmx-sync and seat prices (SITE-026 AC5)', async ({ page }) => {
    await page.goto('/docs/blog/show-hn-rtmx');
    const body = await page.locator('main').innerText();
    expect(body.toLowerCase()).not.toContain('rtmx-sync');
    expect(body).not.toMatch(/\$\d+\s*\/\s*(user|seat|month)/i);
    await expect(page.locator('main')).toContainText(/Apache 2\.0/);
  });

  test('test_show_hn_blog_post', async ({ page }) => {
    await page.goto('/docs/blog/show-hn-rtmx');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Show HN/);
    const source = fs.readFileSync(
      path.join(process.cwd(), 'src/content/docs/docs/blog/show-hn-rtmx.md'),
      'utf8',
    );
    expect(source).toMatch(/^title:/m);
    expect(source).toMatch(/^date:/m);
    expect(source).toMatch(/^description:/m);
    const html = await page.locator('main').innerHTML();
    expect(html).toMatch(/mermaid|flowchart|stateDiagram/i);
    await expect(
      page.locator('main a[href="https://github.com/rtmx-ai/rtmx"]').first(),
    ).toBeVisible();
    const body = await page.locator('main').innerText();
    expect(body.toLowerCase()).not.toContain('rtmx-sync');
    expect(body).not.toMatch(/\$\d+\s*\/\s*(user|seat|month)/i);
  });
});
