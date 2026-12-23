/** Drops the query and hash (they can carry tokens or emails) and masks certificate codes. */
export function cleanUrl(url: string): string {
  const u = new URL(url);
  u.search = "";
  u.hash = "";
  u.pathname = u.pathname.replace(/^\/(verify|t)\/[^/]+/, "/$1/[code]");
  return u.toString();
}

/** Queues the filter before the analytics script loads. It runs `cleanUrl` itself, so the rules live in one place. */
export const CLEAN_URL_SNIPPET = `window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};
var cleanUrl=${cleanUrl.toString()};
window.va("beforeSend",function(e){return Object.assign({},e,{url:cleanUrl(e.url)})});`;
