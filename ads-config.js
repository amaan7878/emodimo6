/**
 * emodimo6 — Centralized Adsterra Ad Configuration
 *
 * All 9 selected Adsterra ad formats are wired to dedicated slots in index.html.
 * To go live with your real ads, paste each Adsterra snippet (or external script URL)
 * directly inside the matching property below, OR paste the <script> tags directly
 * into the commented slots in index.html.
 *
 * Formats included:
 *  1. Popunder       (script)
 *  2. Native Banner  (responsive container)
 *  3. Social Bar     (floating script)
 *  4. Banner 468x60  (full banner)
 *  5. Banner 300x250 (medium rectangle)
 *  6. Banner 160x300 (left rail vertical banner)
 *  7. Banner 160x600 (right rail wide skyscraper)
 *  8. Banner 320x50  (mobile banner)
 *  9. Banner 728x90  (desktop leaderboard banner)
 */
window.EMODIMO6_ADS = {
  // Set to true once you add real snippets below (or leave false to show clean slot boxes)
  enabled: false,

  // 1. Popunder script URL (example: "https://pl12345.highcpmrevenuegate.com/xx/yy/zz.js")
  popunderScriptUrl: "",

  // 2. Social Bar script URL
  socialBarScriptUrl: "",

  // 3. Native Banner HTML snippet (div + script tag from Adsterra)
  nativeBannerHtml: "",

  // 4-9. Banner slots mapped to element IDs in index.html
  banners: {
    "ad-slot-728x90": "",
    "ad-slot-468x60": "",
    "ad-slot-468x60-grid": "",
    "ad-slot-300x250": "",
    "ad-slot-160x300": "",
    "ad-slot-160x600": "",
    "ad-slot-320x50": ""
  }
};

(function initAdsterraSlots() {
  const cfg = window.EMODIMO6_ADS;
  if (!cfg || !cfg.enabled) return;

  function loadExternalScript(src, parent) {
    if (!src) return;
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.setAttribute("data-cfasync", "false");
    (parent || document.head).appendChild(s);
  }

  function injectHtmlWithScripts(container, html) {
    if (!container || !html || !html.trim()) return;
    container.classList.add("ad-loaded");
    const wrapper = document.createElement("div");
    wrapper.innerHTML = html;
    const scripts = Array.from(wrapper.querySelectorAll("script"));
    scripts.forEach((oldScript) => {
      const newScript = document.createElement("script");
      Array.from(oldScript.attributes).forEach((attr) =>
        newScript.setAttribute(attr.name, attr.value)
      );
      if (oldScript.textContent) {
        newScript.textContent = oldScript.textContent;
      }
      oldScript.parentNode.replaceChild(newScript, oldScript);
    });
    container.appendChild(wrapper);
  }

  // 1. Popunder
  if (cfg.popunderScriptUrl) {
    loadExternalScript(cfg.popunderScriptUrl, document.head);
  }

  // 2. Social Bar
  if (cfg.socialBarScriptUrl) {
    const socialSlot = document.getElementById("ad-slot-social-bar");
    if (socialSlot) socialSlot.style.display = "none";
    loadExternalScript(cfg.socialBarScriptUrl, document.body);
  }

  // 3. Native Banner
  if (cfg.nativeBannerHtml) {
    injectHtmlWithScripts(document.getElementById("ad-slot-native"), cfg.nativeBannerHtml);
  }

  // 4-9. Banner Units
  Object.entries(cfg.banners || {}).forEach(([id, html]) => {
    if (html) {
      injectHtmlWithScripts(document.getElementById(id), html);
    }
  });
})();
