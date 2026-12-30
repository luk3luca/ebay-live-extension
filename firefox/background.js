/* ============================================================
   eBay Live Clean - background script (Firefox MV2)
   Keeps the toolbar badge in sync with the enabled state.
   Dual-API: supports both Firefox MV2 (browser.browserAction)
   and Chrome MV3 (chrome.action).
   ============================================================ */

(function () {
  "use strict";

  var api = typeof browser !== "undefined" ? browser : chrome;
  var btn = api && (api.action || api.browserAction);
  if (!btn) return;

  function applyBadge(d) {
    var on = !d || d.eblc_enabled !== false;
    btn.setBadgeText({ text: on ? "ON" : "" });
    btn.setBadgeBackgroundColor({ color: on ? "#16a34a" : "#666666" });
  }

  function updateBadge() {
    try {
      var p = api.storage.local.get(["eblc_enabled"]);
      if (p && typeof p.then === "function") {
        p.then(applyBadge, function () {});
      } else {
        api.storage.local.get(["eblc_enabled"], applyBadge);
      }
    } catch (_) {}
  }

  try {
    if (api.runtime && api.runtime.onInstalled) api.runtime.onInstalled.addListener(updateBadge);
    if (api.runtime && api.runtime.onStartup) api.runtime.onStartup.addListener(updateBadge);
    if (api.storage && api.storage.onChanged) {
      api.storage.onChanged.addListener(function (changes, area) {
        if (area === "local" && changes.eblc_enabled) updateBadge();
      });
    }
  } catch (_) {}

  updateBadge();
})();
