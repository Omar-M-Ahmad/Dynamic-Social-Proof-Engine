/**
 * Dynamic Social Proof Engine — Embed Widget
 * Vanilla JS, zero dependencies, target size < 10KB minified.
 *
 * Usage on customer sites:
 *   <script src="https://YOUR-APP/widget-src/widget.js" data-api-key="TENANT_KEY" async></script>
 *
 * The API origin is derived from the script's own src, so the same file works
 * on any deployment (and self-hosted CDNs) with no per-environment editing.
 */
(function () {
  "use strict";

  var SCRIPT_TAG = document.currentScript;
  var API_BASE = new URL("/api/v1/widget/render", SCRIPT_TAG && SCRIPT_TAG.src ? SCRIPT_TAG.src : window.location.href).toString();

  function getApiKey() {
    return SCRIPT_TAG ? SCRIPT_TAG.getAttribute("data-api-key") : null;
  }

  function getUtmParams() {
    var params = new URLSearchParams(window.location.search);
    var utm = {};
    params.forEach(function (value, key) {
      if (key.indexOf("utm_") === 0) utm[key] = value;
    });
    return utm;
  }

  function buildRenderUrl(apiKey) {
    var url = new URL(API_BASE);
    url.searchParams.set("api_key", apiKey);
    url.searchParams.set("page_url", window.location.pathname);

    var utm = getUtmParams();
    for (var key in utm) {
      if (Object.prototype.hasOwnProperty.call(utm, key)) {
        url.searchParams.set(key, utm[key]);
      }
    }
    return url.toString();
  }

  function escapeHtml(str) {
    var div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  function renderStars(rating) {
    if (!rating) return "";
    var filled = "\u2605".repeat(rating);
    var empty = "\u2606".repeat(5 - rating);
    return '<span class="dspe-stars">' + filled + empty + "</span>";
  }

  function renderCard(review) {
    var avatar = review.avatarUrl
      ? '<img class="dspe-avatar" src="' + escapeHtml(review.avatarUrl) + '" alt="" />'
      : '<div class="dspe-avatar dspe-avatar-fallback">' + escapeHtml(review.authorName.charAt(0)) + "</div>";

    return (
      '<div class="dspe-card">' +
      '<div class="dspe-card-header">' +
      avatar +
      '<div><div class="dspe-author">' + escapeHtml(review.authorName) + "</div>" +
      '<div class="dspe-role">' + escapeHtml(review.authorRoleCompany || "") + "</div></div>" +
      "</div>" +
      renderStars(review.rating) +
      '<p class="dspe-content">' + escapeHtml(review.content) + "</p>" +
      "</div>"
    );
  }

  function injectStyles() {
    if (document.getElementById("dspe-styles")) return;
    var style = document.createElement("style");
    style.id = "dspe-styles";
    style.textContent =
      ".dspe-widget{display:flex;gap:12px;overflow-x:auto;font-family:system-ui,sans-serif}" +
      ".dspe-card{min-width:240px;max-width:280px;padding:16px;border:1px solid #e5e7eb;border-radius:10px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.06)}" +
      ".dspe-card-header{display:flex;align-items:center;gap:10px;margin-bottom:8px}" +
      ".dspe-avatar{width:36px;height:36px;border-radius:50%;object-fit:cover}" +
      ".dspe-avatar-fallback{display:flex;align-items:center;justify-content:center;background:#6366f1;color:#fff;font-weight:600}" +
      ".dspe-author{font-weight:600;font-size:14px;color:#111827}" +
      ".dspe-role{font-size:12px;color:#6b7280}" +
      ".dspe-stars{color:#f59e0b;font-size:13px}" +
      ".dspe-content{font-size:13px;color:#374151;margin-top:6px;line-height:1.5}";
    document.head.appendChild(style);
  }

  function findMountPoint() {
    return document.getElementById("dspe-widget") || (function () {
      var el = document.createElement("div");
      el.id = "dspe-widget";
      SCRIPT_TAG.parentNode.insertBefore(el, SCRIPT_TAG);
      return el;
    })();
  }

  function init() {
    var apiKey = getApiKey();
    if (!apiKey) return; // fail silently — never break the host page

    var mount = findMountPoint();
    injectStyles();

    fetch(buildRenderUrl(apiKey), { credentials: "omit" })
      .then(function (res) {
        if (!res.ok) throw new Error("render_failed");
        return res.json();
      })
      .then(function (data) {
        if (!data.reviews || data.reviews.length === 0) {
          mount.style.display = "none";
          return;
        }
        mount.className = "dspe-widget";
        mount.innerHTML = data.reviews.map(renderCard).join("");
      })
      .catch(function () {
        // Never surface errors to the host page — just hide the mount point.
        mount.style.display = "none";
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
