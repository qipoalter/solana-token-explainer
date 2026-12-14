// Pure logic for history+watchlist / local price alerts. Shared by the
// browser page and the offline Node tests (UMD, zero dependencies).
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SPTFeatures = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const ADDR = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
  const MAX_HISTORY = 8;

  // --- history + favorites -------------------------------------------------
  // An entry is only ever created from a token the user picked themselves,
  // so the search-first screen stays empty for a first-time visitor.
  // A local price alert: fires when the USD price moves pct% either way
  // from the price when it was set. Checked when the page loads/refreshes.
  function sanitizeAlert(a) {
    if (!a) return null;
    const pct = Number(a.pct), base = Number(a.base);
    if (!(pct >= 1 && pct <= 500) || !(base > 0)) return null;
    return { pct, base, ts: Number(a.ts) || 0 };
  }
  function sanitizeEntry(e) {
    if (!e || typeof e.address !== 'string' || !ADDR.test(e.address)) return null;
    return {
      address: e.address,
      name: String(e.name || 'Token').slice(0, 60),
      symbol: String(e.symbol || '').slice(0, 20),
      fav: !!e.fav,
      ts: Number(e.ts) || 0,
      alert: sanitizeAlert(e.alert),
      lastPrice: (Number(e.lastPrice) > 0) ? Number(e.lastPrice) : null,
    };
  }
  function sanitizeList(list) {
    const seen = new Set(), out = [];
    for (const raw of Array.isArray(list) ? list : []) {
      const e = sanitizeEntry(raw);
      if (e && !seen.has(e.address)) { seen.add(e.address); out.push(e); }
    }
    return out;
  }
  // Most recent first; favorites are never evicted by the history cap.
  function addHistory(list, entry, now) {
    const clean = sanitizeEntry(Object.assign({}, entry, { ts: now || Date.now() }));
    if (!clean) return sanitizeList(list);
    const prev = sanitizeList(list).find(e => e.address === clean.address);
    if (prev) { clean.fav = prev.fav; clean.alert = prev.alert; clean.lastPrice = prev.lastPrice; }
    const rest = sanitizeList(list).filter(e => e.address !== clean.address);
    const merged = [clean].concat(rest);
    const favs = merged.filter(e => e.fav);
    const recent = merged.filter(e => !e.fav).slice(0, MAX_HISTORY);
    return merged.filter(e => e.fav || recent.includes(e));
  }
  function toggleFavorite(list, entry, now) {
    const clean = sanitizeEntry(Object.assign({}, entry, { ts: now || Date.now() }));
    if (!clean) return sanitizeList(list);
    const items = sanitizeList(list);
    const found = items.find(e => e.address === clean.address);
    if (found) { found.fav = !found.fav; return items; }
    clean.fav = true;
    return [clean].concat(items);
  }
  function isFavorite(list, address) {
    return sanitizeList(list).some(e => e.address === address && e.fav);
  }
  // Clearing history keeps favorites: the star was a deliberate choice.
  function clearHistory(list) {
    return sanitizeList(list).filter(e => e.fav);
  }

  // --- watchlist price alerts (local only) --------------------------------
  // Watchlist = the starred entries above (one list, no duplicate feature).
  // Alerts live in localStorage; there is no backend, so an alert is
  // checked when the page opens or the token data refreshes.
  function setAlert(list, address, pct, basePrice, now) {
    const items = sanitizeList(list);
    const found = items.find(e => e.address === address);
    const alert = sanitizeAlert({ pct, base: basePrice, ts: now || Date.now() });
    if (!found || !alert) return items;
    found.fav = true; // alerting implies watchlisted
    found.alert = alert;
    found.lastPrice = alert.base;
    return items;
  }
  function clearAlert(list, address) {
    const items = sanitizeList(list);
    const found = items.find(e => e.address === address);
    if (found) found.alert = null;
    return items;
  }
  // Record the newest seen price so the watchlist can show live status.
  function notePrice(list, address, price) {
    const items = sanitizeList(list);
    const found = items.find(e => e.address === address);
    if (found && Number(price) > 0) found.lastPrice = Number(price);
    return items;
  }
  // null when no alert / no honest price; otherwise the move since set.
  function alertStatus(entry, price) {
    const e = sanitizeEntry(entry);
    if (!e || !e.alert || !(Number(price) > 0)) return null;
    const change = (Number(price) / e.alert.base - 1) * 100;
    return {
      change,
      pct: e.alert.pct,
      triggered: Math.abs(change) >= e.alert.pct,
      direction: change > 0 ? 'up' : change < 0 ? 'down' : 'flat',
    };
  }
  // Copy an address to the clipboard; clipboard injected for tests.
  // Resolves true only when the write actually succeeded.
  async function copyAddress(address, clipboard) {
    if (!ADDR.test(String(address || ''))) return false;
    const clip = clipboard ||
      (typeof navigator !== 'undefined' ? navigator.clipboard : null);
    if (!clip || !clip.writeText) return false;
    try { await clip.writeText(address); return true; }
    catch (e) { return false; }
  }
  function shortAddress(a) {
    const s = String(a || '');
    return s.length > 14 ? s.slice(0, 6) + '…' + s.slice(-6) : s;
  }

  return { ADDR, MAX_HISTORY, sanitizeAlert, sanitizeEntry, sanitizeList,
    addHistory, toggleFavorite, isFavorite, clearHistory,
    setAlert, clearAlert, notePrice, alertStatus, copyAddress, shortAddress };
});
