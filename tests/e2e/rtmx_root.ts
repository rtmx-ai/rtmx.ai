import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Resolve the rtmx CLI checkout used by launch/media e2e.
 * Prefer the monorepo sibling when present: the rtmx.ai submodule pin can lag
 * public rtmx main, and Deploy Website checks out that stale pin.
 * - Monorepo (system): sibling at ../../../rtmx
 * - Standalone rtmx.ai: git submodule at ../../rtmx
 */
export function resolveRtmxRoot(fromUrl = import.meta.url): string {
  const here = path.dirname(fileURLToPath(fromUrl));
  const candidates = [
    path.resolve(here, '../../../rtmx'),
    path.resolve(here, '../../rtmx'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(path.join(candidate, 'README.md'))) {
      return candidate;
    }
  }
  return candidates[0];
}

/** Public rtmx README. Used when the site submodule pin is older than main. */
export const PUBLIC_RTMX_README_URL =
  'https://raw.githubusercontent.com/rtmx-ai/rtmx/main/README.md';
