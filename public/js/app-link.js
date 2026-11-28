(function () {
  var PACKAGE_NAME = "com.goldenlinepro.app";
  var CUSTOM_SCHEME = "goldenlinecustomer";
  var PLAY_STORE_URL =
    "https://play.google.com/store/apps/details?id=" + PACKAGE_NAME;

  var routeType = document.body.getAttribute("data-route-type") || "store";
  var params = new URLSearchParams(window.location.search);
  var segments = window.location.pathname.split("/").filter(Boolean);

  function extractTargetId() {
    if (segments.length >= 2 && segments[0].toLowerCase() === routeType) {
      try {
        return decodeURIComponent(segments.slice(1).join("/")).trim();
      } catch (e) {
        return segments.slice(1).join("/").trim();
      }
    }
    var queryId = params.get("id");
    return queryId ? queryId.trim() : "";
  }

  var targetId = extractTargetId();
  var pageId = routeType === "store" ? (params.get("page_id") || "").trim() : "";

  var routePath = targetId
    ? routeType + "/" + encodeURIComponent(targetId)
    : routeType;

  var querySuffix = "";
  if (routeType === "store" && pageId) {
    querySuffix = "?page_id=" + encodeURIComponent(pageId);
  }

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
    encodeURIComponent(PLAY_STORE_URL) +
    ";end";

  var isAndroid = /Android/i.test(navigator.userAgent || "");

  var openAppBtn = document.getElementById("open-app-btn");
  var playStoreBtn = document.getElementById("play-store-btn");
  var targetChip = document.getElementById("target-chip");
  var targetChipValue = document.getElementById("target-chip-value");

  if (openAppBtn) {
    openAppBtn.setAttribute("href", isAndroid ? androidIntentUrl : customSchemeUrl);
  }

  if (playStoreBtn) {
    playStoreBtn.setAttribute("href", PLAY_STORE_URL);
  }

  if (targetChip && targetChipValue && targetId) {
    var displayText = pageId ? "#" + targetId + " (page: " + pageId + ")" : "#" + targetId;
    targetChipValue.textContent = displayText;
    targetChip.classList.add("is-visible");
  }
})();
