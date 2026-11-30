/*
 * Kangas Works
 * Website Analytics Consent Manager
 * Version 1.0
 *
 * Global affirmative consent.
 * Analytics disabled by default.
 * Consent preferences stored locally.
 */

(function () {
  "use strict";

  const MEASUREMENT_ID = "G-0PNM48B04T";
  const CONSENT_KEY = "kw_analytics_consent";
  const DISABLE_KEY = "ga-disable-" + MEASUREMENT_ID;

  let analyticsLoaded = false;

  // Read the visitor's stored preference.
  function getConsent() {
    try {
      return localStorage.getItem(CONSENT_KEY);
    } catch {
      return null;
    }
  }

  // Store the visitor's preference locally.
  function saveConsent(value) {
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch {
      // Analytics remains optional if storage is unavailable.
    }
  }

  // Load Google Analytics only after affirmative consent.
  function enableAnalytics() {
    window[DISABLE_KEY] = false;

    if (analyticsLoaded) return;

    analyticsLoaded = true;

    window.dataLayer = window.dataLayer || [];

    window.gtag = function () {
      window.dataLayer.push(arguments);
    };

    window.gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });

    window.gtag("js", new Date());

    window.gtag("config", MEASUREMENT_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });

    const script = document.createElement("script");

    script.async = true;
    script.src =
      "https://www.googletagmanager.com/gtag/js?id=" +
      MEASUREMENT_ID;

    document.head.appendChild(script);
  }

  // Remove accessible Google Analytics cookies.
  function clearAnalyticsCookies() {
    const hostname = window.location.hostname;
    const domains = ["", hostname, "." + hostname];

    document.cookie.split(";").forEach(function (cookie) {
      const name = cookie.split("=")[0].trim();

      if (/^(_ga($|_)|_gid$|_gat($|_))/.test(name)) {
        domains.forEach(function (domain) {
          document.cookie =
            name +
            "=; Max-Age=0; Path=/" +
            (domain ? "; Domain=" + domain : "");
        });
      }
    });
  }

  // Disable analytics.
  function disableAnalytics() {
    window[DISABLE_KEY] = true;
    clearAnalyticsCookies();
  }

  // Remove the consent banner.
  function closeBanner() {
    const banner = document.getElementById("kw-consent-banner");

    if (banner) banner.remove();
  }

  // Apply a visitor's decision.
  function setConsent(value) {
    const wasLoaded = analyticsLoaded;

    saveConsent(value);

    if (value === "accepted") {
      enableAnalytics();
    } else {
      disableAnalytics();
    }

    closeBanner();

    // Remove previously loaded tracking scripts and listeners
    // by reloading after withdrawal.
    if (value === "declined" && wasLoaded) {
      window.location.reload();
    }
  }

  // Display the consent banner.
  function showBanner() {
    if (document.getElementById("kw-consent-banner")) return;

    const banner = document.createElement("section");

    banner.id = "kw-consent-banner";
    banner.className = "kw-consent-banner";

    banner.setAttribute("role", "region");
    banner.setAttribute("aria-label", "Analytics cookie preferences");

    banner.innerHTML = `
      <div class="kw-consent-inner">
        <div class="kw-consent-copy">
          <strong>Your privacy matters.</strong>
          <p>
            We use optional analytics cookies to understand
            how visitors use our website and improve our
            products. The choice is yours.
          </p>
          <a href="/privacy.html">
            Privacy &amp; Analytics Notice
          </a>
        </div>

        <div class="kw-consent-actions">
          <button type="button" id="kw-consent-accept">
            Accept analytics
          </button>

          <button type="button" id="kw-consent-decline">
            Decline analytics
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(banner);

    document
      .getElementById("kw-consent-accept")
      .addEventListener("click", function () {
        setConsent("accepted");
      });

    document
      .getElementById("kw-consent-decline")
      .addEventListener("click", function () {
        setConsent("declined");
      });
  }

  // Analytics disabled unless consent has been recorded.
  window[DISABLE_KEY] = true;

  if (getConsent() === "accepted") {
    enableAnalytics();
  } else {
    disableAnalytics();
  }

  // Respond to preference changes in other open tabs.
  window.addEventListener("storage", function (event) {
    if (event.key === CONSENT_KEY || event.key === null) {
      if (getConsent() !== "accepted") {
        disableAnalytics();

        if (analyticsLoaded) {
          window.location.reload();
        }
      } else {
        enableAnalytics();
        closeBanner();
      }
    }
  });

  // Initialize banner and footer controls.
  function initialize() {
    document.addEventListener("click", function (event) {
      const control = event.target.closest("[data-cookie-options]");

      if (control) {
        event.preventDefault();
        showBanner();
      }
    });

    const preference = getConsent();

    if (preference !== "accepted" &&
        preference !== "declined") {
      showBanner();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }

})();

