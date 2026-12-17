/** Address students write to for help and payment questions (forwarded by Cloudflare Email Routing). */
export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "support@hatrooom.com";

/** The one public address of the site; every canonical link and the sitemap use it. */
export const SITE_URL = "https://hatrooom.com";
export const SITE_NAME = "HATroom";
