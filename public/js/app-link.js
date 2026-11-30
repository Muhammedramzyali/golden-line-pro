(function () {
  var PACKAGE_NAME = "com.goldenlinepro.app";
  var CUSTOM_SCHEME = "goldenlinecustomer";

  var routeType = (document.body.getAttribute("data-route-type") || "store").toLowerCase();
  var params = new URLSearchParams(window.location.search);
  var segments = window.location.pathname.split("/").filter(Boolean);

  // Detect /store/{id}/catalog even if served via rewrite
  if (
    routeType === "store" &&
    segments.length >= 3 &&
    segments[0].toLowerCase() === "store" &&
    segments[2].toLowerCase() === "catalog"
  ) {
    routeType = "catalog";
  }

  function safeDecode(val) {
    try {
      return decodeURIComponent(val || "").trim();
    } catch (e) {
      return (val || "").trim();
    }
  }

  function extractTargetId() {
    if (routeType === "catalog" && segments.length >= 2) {
      if (segments[0].toLowerCase() === "store" || segments[0].toLowerCase() === "catalog") {
        return safeDecode(segments[1]);
      }
    }
    if (segments.length >= 2 && segments[0].toLowerCase() === routeType) {
      return safeDecode(segments[1]);
    }
    var queryId = params.get("id") || params.get("token");
    return queryId ? queryId.trim() : "";
  }

  var targetId = extractTargetId();

  var pageId = (params.get("page_id") || "").trim();
  if (!pageId && routeType === "store" && segments.length >= 3 && segments[0].toLowerCase() === "store") {
    var seg2 = safeDecode(segments[2]);
    if (/^\d+$/.test(seg2)) {
      pageId = seg2;
    }
  }

  var mediaIndex = (params.get("media_index") || "").trim();
  var mediaId = (params.get("media_id") || "").trim();

  var routePath = targetId
    ? routeType + "/" + encodeURIComponent(targetId)
    : routeType;

  var appQuery = new URLSearchParams();
  if ((routeType === "store" || routeType === "catalog" || routeType === "product") && pageId) {
    appQuery.set("page_id", pageId);
  }
  if (routeType === "post") {
    if (mediaIndex) appQuery.set("media_index", mediaIndex);
    if (mediaId) appQuery.set("media_id", mediaId);
  }
  var queryStr = appQuery.toString();
  var querySuffix = queryStr ? "?" + queryStr : "";

  var fallbackParams = new URLSearchParams(window.location.search);
  fallbackParams.set("app_missing", "1");
  var fallbackUrl =
    window.location.origin +
    window.location.pathname +
    "?" +
    fallbackParams.toString();

  var customSchemeUrl = CUSTOM_SCHEME + "://" + routePath + querySuffix;
  var androidIntentUrl =
    "intent://" +
    routePath +
    querySuffix +
    "#Intent;scheme=" +
    CUSTOM_SCHEME +
    ";package=" +
    PACKAGE_NAME +
    ";S.browser_fallback_url=" +
    encodeURIComponent(fallbackUrl) +
    ";end";

  var isAndroid = /Android/i.test(navigator.userAgent || "");

  var openAppBtn = document.getElementById("open-app-btn");
  var appMissingBanner = document.getElementById("app-missing-banner");
  var copyTargetBtn = document.getElementById("copy-target-btn");
  var targetChip = document.getElementById("target-chip");
  var targetChipValue = document.getElementById("target-chip-value");

  if (openAppBtn) {
    openAppBtn.setAttribute("href", isAndroid ? androidIntentUrl : customSchemeUrl);
  }

  if (params.get("app_missing") === "1" && appMissingBanner) {
    appMissingBanner.classList.add("is-visible");
  }

  if (copyTargetBtn && targetId) {
    copyTargetBtn.style.display = "flex";
    copyTargetBtn.addEventListener("click", function () {
      var done = function () {
        var original = copyTargetBtn.getAttribute("data-label") || copyTargetBtn.textContent;
        copyTargetBtn.setAttribute("data-label", original);
        copyTargetBtn.textContent = "تم النسخ ✓";
        setTimeout(function () {
          copyTargetBtn.textContent = original;
        }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(targetId).then(done).catch(done);
      } else {
        done();
      }
    });
  }

  if (targetChip && targetChipValue && targetId) {
    var parts = ["#" + targetId];
    if (pageId) parts.push("page: " + pageId);
    if (routeType === "post" && mediaIndex) parts.push("صورة #" + (Number(mediaIndex) + 1));
    targetChipValue.textContent = parts.join(" • ");
    targetChip.classList.add("is-visible");
  }
})();
