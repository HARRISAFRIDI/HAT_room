/**
 * Where to send the user after login/logout. Only same-site paths are allowed.
 *
 * A plain "starts with /" check is not enough: browsers treat "/\evil.com" like
 * "//evil.com" (another site). So reject backslashes and control characters,
 * then resolve the value and require the result to stay on our own origin.
 */
export function safeNext(raw: string | null | undefined, fallback: string): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return fallback;
  if (/[\\\u0000-\u001f\u007f]/.test(raw)) return fallback;
  try {
    const base = "https://hatroom.invalid";
    const url = new URL(raw, base);
    if (url.origin !== base) return fallback;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return fallback;
  }
}
