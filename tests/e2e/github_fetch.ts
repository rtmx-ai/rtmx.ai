const TRANSIENT_STATUSES = new Set([429, 502, 503]);

export type FetchPublicOptions = {
  attempts?: number;
  delayMs?: number;
};

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Fetch public GitHub/raw URLs, retrying transient 429/502/503 responses. */
export async function fetchPublic(
  url: string,
  init?: RequestInit,
  options: FetchPublicOptions = {},
): Promise<Response> {
  const attempts = options.attempts ?? 4;
  const delayMs = options.delayMs ?? 250;
  let last: Response | undefined;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const res = await fetch(url, init);
    if (res.ok || !TRANSIENT_STATUSES.has(res.status) || attempt === attempts) {
      return res;
    }
    last = res;
    await sleep(delayMs * attempt);
  }
  return last!;
}
