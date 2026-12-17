/** Передаём только поисковик в ссылке на форму, без запроса и идентификатора. */
export function bookingEngine(referrer: string, search: string): string {
  const params = new URLSearchParams(search);
  if ([...params.keys()].some(key => /^(utm_.*|yclid|gclid|gbraid|wbraid)$/i.test(key))) return "";
  try {
    const url = new URL(referrer);
    if (!/^https?:$/.test(url.protocol)) return "";
    const host = url.hostname.replace(/^www\./, "");
    if (/^google\.(com|ru|by|kz|de|co\.uk|com\.ua|uz|fr|nl|it|es)$/.test(host) && /^\/(?:(?:search|url|imgres)\/?)?$/.test(url.pathname)) return "google";
    if (/^(?:yandex\.(ru|by|kz|com|uz)|ya\.ru)$/.test(host) && /^\/(?:(?:search|clck|images)(?:\/.*)?)?$/.test(url.pathname)) return "yandex";
  } catch { /* Нет распознаваемого перехода. */ }
  return "";
}

export function tagBookings() {
  if (navigator.doNotTrack === "1" || ("globalPrivacyControl" in navigator && navigator.globalPrivacyControl)) return;
  const engine = bookingEngine(document.referrer, location.search);
  if (!engine) return;
  for (const link of document.querySelectorAll<HTMLAnchorElement>("a[data-track]")) {
    const target = new URL(link.href);
    if (target.origin !== "https://mentorcareer.ru") continue;
    target.searchParams.set("via", engine);
    link.href = target.href;
  }
}
