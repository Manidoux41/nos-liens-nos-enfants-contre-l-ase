/**
 * Accepte uniquement les URL HTTPS de publications Facebook reconnues.
 * Aucun domaine ressemblant à Facebook n'est accepté.
 */
export function normalizeFacebookPostUrl(value: string): string | null {
  if (typeof value !== "string" || value.length > 2048) return null;

  try {
    const url = new URL(value.trim());

    if (url.protocol !== "https:") return null;
    if (url.username || url.password || url.port) return null;

    const hostname = url.hostname.toLowerCase();
    if (
      hostname !== "facebook.com" &&
      !hostname.endsWith(".facebook.com")
    ) {
      return null;
    }

    const path = url.pathname;
    const isGroupPost =
      /^\/groups\/[^/]+\/posts\/[^/]+\/?$/i.test(path) ||
      /^\/groups\/[^/]+\/permalink\/[^/]+\/?$/i.test(path);

    const isSharedPost = /^\/share\/p\/[^/]+\/?$/i.test(path);

    const isPermalink =
      /^\/permalink\.php$/i.test(path) &&
      Boolean(url.searchParams.get("story_fbid")) &&
      Boolean(url.searchParams.get("id"));

    if (!isGroupPost && !isSharedPost && !isPermalink) return null;

    url.hash = "";
    return url.toString();
  } catch {
    return null;
  }
}
