import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

/**
 * REQ-SITE-002: every current top-level rtmx command is documented on the
 * website CLI reference. The inventory follows `rtmx --help`, not a frozen
 * count of 17 commands.
 */

const CLI = path.join(process.cwd(), 'src/content/docs/docs/guides/cli-reference.md');

export const CURRENT_CLI_COMMANDS = [
  'analyze',
  'assign',
  'audit',
  'auth',
  'backlog',
  'bootstrap',
  'broker',
  'checkout',
  'clone',
  'completion',
  'config',
  'connect',
  'connections',
  'context',
  'cycles',
  'decompose',
  'delivery-check',
  'deps',
  'diff',
  'docs',
  'doctor',
  'from-go',
  'from-pytest',
  'from-tests',
  'git-driver',
  'grant',
  'health',
  'help',
  'hygiene',
  'init',
  'install',
  'link',
  'login',
  'loop',
  'makefile',
  'markers',
  'mcp-server',
  'merge',
  'merge-gate',
  'migrate',
  'move',
  'next',
  'plan-parallel',
  'plugin',
  'proof',
  'reconcile',
  'release',
  'remote',
  'reqif',
  'security',
  'serve',
  'setup',
  'status',
  'sync',
  'trace',
  'trade',
  'tree',
  'tui',
  'unassign',
  'validate-staged',
  'velocity',
  'verify',
  'version',
  'webs',
] as const;

test.describe('SITE-002 CLI docs', () => {
  test('SITE-002 AC1 CLI reference documents every current top-level command', async ({ page }) => {
    const md = fs.readFileSync(CLI, 'utf8');
    expect(md).toContain('## Complete command inventory');
    expect(md).toContain('lists every current top-level command');
    expect(CURRENT_CLI_COMMANDS.length).toBeGreaterThan(17);
    for (const command of CURRENT_CLI_COMMANDS) {
      expect(md).toContain(`\`rtmx ${command}\``);
    }

    const resp = await page.goto('/docs/guides/cli-reference/');
    expect(resp?.status()).toBe(200);
    await expect(page.getByRole('heading', { name: 'Complete command inventory' })).toBeVisible();
    for (const command of CURRENT_CLI_COMMANDS) {
      await expect(page.locator('code', { hasText: new RegExp(`^rtmx ${command}$`) }).first()).toBeVisible();
    }
  });
});
