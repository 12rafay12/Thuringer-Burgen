// Wikimedia and Overpass block clients that send no identifying User-Agent.
// The contact is a throwaway address, as the Wikimedia User-Agent policy asks for contact info.
export const USER_AGENT =
  "thueringer-burgen-dataset/1.0 (one-off dataset build script; ecormmerce-brigade@yopmail.com)";

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export class HttpError extends Error {
  constructor(status, url) {
    super(`HTTP ${status} for ${url}`);
    this.status = status;
  }
}

const RETRYABLE = new Set([429, 500, 502, 503, 504]);

// Fetches `url` with an identifying User-Agent, a timeout, and exponential
// backoff on rate limits and server errors. Other statuses fail immediately.
export async function request(
  url,
  { method = "GET", body, headers = {}, accept = "application/json", retries = 3, timeoutMs = 120_000 } = {},
) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    let waitMs = 2000 * 2 ** attempt;
    try {
      const response = await fetch(url, {
        method,
        body,
        headers: { "User-Agent": USER_AGENT, Accept: accept, ...headers },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (response.ok) return response;
      lastError = new HttpError(response.status, url);
      if (!RETRYABLE.has(response.status)) throw lastError;
      const retryAfter = Number(response.headers.get("retry-after"));
      if (retryAfter > 0) waitMs = retryAfter * 1000;
    } catch (error) {
      if (error instanceof HttpError && !RETRYABLE.has(error.status)) throw error;
      lastError = error;
    }
    if (attempt < retries) await sleep(waitMs);
  }
  throw lastError;
}

export async function fetchJson(url, options) {
  return (await request(url, options)).json();
}
