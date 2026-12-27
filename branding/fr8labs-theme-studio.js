/* ==========================================================================
   Fr8Labs Theme Studio Runtime for Fr8Chat (Mattermost ESR v11.7+)
   - Strictly activates ONLY on Fr8Labs internal domains (mattermost.fr8labs.co,
     chat-sandbox.fr8labs.co). Zero execution on customer white-label domains.
   - Computes all 62 native Mattermost hex, RGB, and alpha CSS variables so
     every modal, thread drawer, code block, and menu has 100% crisp contrast.
   ========================================================================== */
(function () {
  'use strict';

  var ALLOWED_HOSTS = {
    'mattermost.fr8labs.co': true,
    'chat-sandbox.fr8labs.co': true,
    'localhost': true,
    '127.0.0.1': true
  };

  if (!ALLOWED_HOSTS[window.location.hostname]) {
    return; // 100% inert on white-label customer domains
  }

  var STORAGE_KEY = 'fr8chat_theme_preset_v1';
  var DEFAULT_THEME = 'midnight_radar';

  var THEMES = {
    midnight_radar: {
      label: 'Midnight Radar',
      mode: 'dark',
      swatches: ['#061326', '#0a1424', '#0ea5e9'],
      vars: {
        sidebarBg: '#061326',
        sidebarText: '#e2e8f0',
        sidebarUnreadText: '#ffffff',
        sidebarTextHoverBg: '#0f274a',
        sidebarTextActiveBorder: '#38bdf8',
        sidebarTextActiveColor: '#ffffff',
        sidebarHeaderBg: '#040c1a',
        sidebarTeambarBg: '#020710',
        sidebarHeaderTextColor: '#f8fafc',
        onlineIndicator: '#22c55e',
        awayIndicator: '#f59e0b',
        dndIndicator: '#ef4444',
        mentionBg: '#0ea5e9',
        mentionColor: '#ffffff',
        centerChannelBg: '#0b1424',
        centerChannelColor: '#e2e8f0',
        newMessageSeparator: '#38bdf8',
        linkColor: '#38bdf8',
        buttonBg: '#0284c7',
        buttonColor: '#ffffff',
        errorText: '#f87171',
        mentionHighlightBg: '#102a4c',
        mentionHighlightLink: '#7dd3fc'
      },
      chrome: {
        headerGrad: 'linear-gradient(90deg, #030914 0%, #081b36 48%, #0a2244 76%, #040d1c 100%)',
        sidebarGrad: 'linear-gradient(180deg, #050f20 0%, #091c38 54%, #040c18 100%)',
        teambarGrad: 'linear-gradient(180deg, #020710 0%, #051124 100%)',
        activePill: 'linear-gradient(90deg, rgba(14, 165, 233, 0.28) 0%, rgba(37, 99, 235, 0.08) 100%)',
        accentBorder: 'rgba(56, 189, 248, 0.28)',
        accentGlow: 'rgba(56, 189, 248, 0.35)'
      }
    },
    ocean_daylight: {
      label: 'Ocean Daylight',
      mode: 'light',
      swatches: ['#071d3b', '#f4f8fd', '#0284c7'],
      vars: {
        sidebarBg: '#071d3b',
        sidebarText: '#e2e8f0',
        sidebarUnreadText: '#ffffff',
        sidebarTextHoverBg: '#103466',
        sidebarTextActiveBorder: '#38bdf8',
        sidebarTextActiveColor: '#ffffff',
        sidebarHeaderBg: '#05142b',
        sidebarTeambarBg: '#030d1d',
        sidebarHeaderTextColor: '#ffffff',
        onlineIndicator: '#16a34a',
        awayIndicator: '#d97706',
        dndIndicator: '#dc2626',
        mentionBg: '#0284c7',
        mentionColor: '#ffffff',
        centerChannelBg: '#f4f8fd',
        centerChannelColor: '#0f172a',
        newMessageSeparator: '#0284c7',
        linkColor: '#0369a1',
        buttonBg: '#0284c7',
        buttonColor: '#ffffff',
        errorText: '#dc2626',
        mentionHighlightBg: '#e0f2fe',
        mentionHighlightLink: '#0369a1'
      },
      chrome: {
        headerGrad: 'linear-gradient(90deg, #041022 0%, #082347 50%, #061833 100%)',
        sidebarGrad: 'linear-gradient(180deg, #061833 0%, #0b2954 55%, #06162e 100%)',
        teambarGrad: 'linear-gradient(180deg, #030c1a 0%, #061833 100%)',
        activePill: 'linear-gradient(90deg, rgba(56, 189, 248, 0.26) 0%, rgba(14, 165, 233, 0.08) 100%)',
        accentBorder: 'rgba(2, 132, 199, 0.24)',
        accentGlow: 'rgba(14, 165, 233, 0.30)'
      }
    },
    emerald_port: {
      label: 'Emerald Port',
      mode: 'dark',
      swatches: ['#041b1e', '#071f24', '#14b8a6'],
      vars: {
        sidebarBg: '#041b1e',
        sidebarText: '#d1fae5',
        sidebarUnreadText: '#ffffff',
        sidebarTextHoverBg: '#0b3338',
        sidebarTextActiveBorder: '#2dd4bf',
        sidebarTextActiveColor: '#ffffff',
        sidebarHeaderBg: '#031315',
        sidebarTeambarBg: '#020c0e',
        sidebarHeaderTextColor: '#ecfdf5',
        onlineIndicator: '#10b981',
        awayIndicator: '#f59e0b',
        dndIndicator: '#ef4444',
        mentionBg: '#14b8a6',
        mentionColor: '#022c22',
        centerChannelBg: '#07191d',
        centerChannelColor: '#e2f1ef',
        newMessageSeparator: '#2dd4bf',
        linkColor: '#2dd4bf',
        buttonBg: '#0d9488',
        buttonColor: '#ffffff',
        errorText: '#f87171',
        mentionHighlightBg: '#0d363b',
        mentionHighlightLink: '#5eead4'
      },
      chrome: {
        headerGrad: 'linear-gradient(90deg, #020e10 0%, #062529 50%, #031518 100%)',
        sidebarGrad: 'linear-gradient(180deg, #04191c 0%, #082c31 54%, #031214 100%)',
        teambarGrad: 'linear-gradient(180deg, #020b0d 0%, #04191c 100%)',
        activePill: 'linear-gradient(90deg, rgba(45, 212, 191, 0.25) 0%, rgba(13, 148, 136, 0.08) 100%)',
        accentBorder: 'rgba(45, 212, 191, 0.28)',
        accentGlow: 'rgba(45, 212, 191, 0.35)'
      }
    },
    sunset_tradewind: {
      label: 'Indigo Horizon',
      mode: 'dark',
      swatches: ['#120e29', '#131126', '#818cf8'],
      vars: {
        sidebarBg: '#120e29',
        sidebarText: '#e0e7ff',
        sidebarUnreadText: '#ffffff',
        sidebarTextHoverBg: '#231c4c',
        sidebarTextActiveBorder: '#f97316',
        sidebarTextActiveColor: '#ffffff',
        sidebarHeaderBg: '#0c091d',
        sidebarTeambarBg: '#080614',
        sidebarHeaderTextColor: '#f5f3ff',
        onlineIndicator: '#22c55e',
        awayIndicator: '#fb923c',
        dndIndicator: '#f43f5e',
        mentionBg: '#f97316',
        mentionColor: '#ffffff',
        centerChannelBg: '#111022',
        centerChannelColor: '#eef2ff',
        newMessageSeparator: '#fb923c',
        linkColor: '#a5b4fc',
        buttonBg: '#6366f1',
        buttonColor: '#ffffff',
        errorText: '#fb7185',
        mentionHighlightBg: '#261f47',
        mentionHighlightLink: '#fdba74'
      },
      chrome: {
        headerGrad: 'linear-gradient(90deg, #080614 0%, #191338 50%, #0d0a20 100%)',
        sidebarGrad: 'linear-gradient(180deg, #0f0b24 0%, #1c1540 54%, #0b081a 100%)',
        teambarGrad: 'linear-gradient(180deg, #070511 0%, #120e29 100%)',
        activePill: 'linear-gradient(90deg, rgba(249, 115, 22, 0.25) 0%, rgba(99, 102, 241, 0.12) 100%)',
        accentBorder: 'rgba(129, 140, 248, 0.28)',
        accentGlow: 'rgba(249, 115, 22, 0.35)'
      }
    },
    classic: {
      label: 'Classic Stock (Default)',
      mode: 'classic',
      swatches: ['#1e325c', '#ffffff', '#1c58d9']
    }
  };

  function hexToRgb(hex) {
    var clean = hex.replace('#', '');
    if (clean.length === 3) {
      clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    }
    var n = parseInt(clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function mixRgb(a, b, weightA) {
    var wB = 1 - weightA;
    return [
      Math.round(a[0] * weightA + b[0] * wB),
      Math.round(a[1] * weightA + b[1] * wB),
      Math.round(a[2] * weightA + b[2] * wB)
    ];
  }

  function rgbaStr(rgb, alpha) {
    return 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + alpha + ')';
  }

  function buildCssVariables(presetKey) {
    var t = THEMES[presetKey];
    if (!t || presetKey === 'classic') {
      return '';
    }
    var v = t.vars;
    var c = t.chrome;
    var lines = [];

    function setColor(cssName, rgbName, hexVal) {
      var rgb = hexToRgb(hexVal);
      lines.push(cssName + ': ' + hexVal + ' !important;');
      if (rgbName) {
        lines.push(rgbName + ': ' + rgb.join(', ') + ' !important;');
      }
      return rgb;
    }

    setColor('--sidebar-bg', '--sidebar-bg-rgb', v.sidebarBg);
    var sbText = setColor('--sidebar-text', '--sidebar-text-rgb', v.sidebarText);
    setColor('--sidebar-unread-text', '--sidebar-unread-text-rgb', v.sidebarUnreadText);
    setColor('--sidebar-text-hover-bg', '--sidebar-text-hover-bg-rgb', v.sidebarTextHoverBg);
    setColor('--sidebar-text-active-border', '--sidebar-text-active-border-rgb', v.sidebarTextActiveBorder);
    setColor('--sidebar-text-active-color', '--sidebar-text-active-color-rgb', v.sidebarTextActiveColor);
    setColor('--sidebar-header-bg', '--sidebar-header-bg-rgb', v.sidebarHeaderBg);
    setColor('--sidebar-teambar-bg', '--sidebar-teambar-bg-rgb', v.sidebarTeambarBg);
    var sbHdrText = setColor('--sidebar-header-text-color', '--sidebar-header-text-color-rgb', v.sidebarHeaderTextColor);
    setColor('--online-indicator', '--online-indicator-rgb', v.onlineIndicator);
    setColor('--away-indicator', '--away-indicator-rgb', v.awayIndicator);
    setColor('--dnd-indicator', '--dnd-indicator-rgb', v.dndIndicator);
    setColor('--mention-bg', '--mention-bg-rgb', v.mentionBg);
    setColor('--mention-color', '--mention-color-rgb', v.mentionColor);
    var ccBg = setColor('--center-channel-bg', '--center-channel-bg-rgb', v.centerChannelBg);
    var ccCol = setColor('--center-channel-color', '--center-channel-color-rgb', v.centerChannelColor);
    setColor('--new-message-separator', '--new-message-separator-rgb', v.newMessageSeparator);
    var lnk = setColor('--link-color', '--link-color-rgb', v.linkColor);
    var btnBg = setColor('--button-bg', '--button-bg-rgb', v.buttonBg);
    var btnCol = setColor('--button-color', '--button-color-rgb', v.buttonColor);
    var errCol = setColor('--error-text', '--error-text-color-rgb', v.errorText);
    var mhBg = setColor('--mention-highlight-bg', '--mention-highlight-bg-rgb', v.mentionHighlightBg);
    setColor('--mention-highlight-link', '--mention-highlight-link-rgb', v.mentionHighlightLink);

    lines.push('--mention-highlight-bg-mixed-rgb: ' + mixRgb(mhBg, ccBg, 0.5).join(',') + ' !important;');
    lines.push('--pinned-highlight-bg-mixed-rgb: ' + mixRgb(mhBg, ccBg, 0.24).join(',') + ' !important;');
    lines.push('--own-highlight-bg-rgb: ' + mixRgb(btnBg, ccBg, 0.16).join(',') + ' !important;');

    [8, 16, 30, 40, 50, 60, 72, 80].forEach(function (p) {
      var k = p < 10 ? '0' + p : '' + p;
      lines.push('--sidebar-text-' + k + ': ' + rgbaStr(sbText, p / 100) + ' !important;');
    });
    lines.push('--sidebar-header-text-color-80: ' + rgbaStr(sbHdrText, 0.8) + ' !important;');

    [88, 80, 64, 56, 40, 30, 20, 16, 8].forEach(function (p) {
      var k = p < 10 ? '0' + p : '' + p;
      lines.push('--center-channel-bg-' + k + ': ' + rgbaStr(ccBg, p / 100) + ' !important;');
    });
    [88, 80, 72, 64, 56, 48, 40, 32, 24, 20, 16, 8, 4].forEach(function (p) {
      var k = p < 10 ? '0' + p : '' + p;
      lines.push('--center-channel-color-' + k + ': ' + rgbaStr(ccCol, p / 100) + ' !important;');
    });
    lines.push('--link-color-08: ' + rgbaStr(lnk, 0.08) + ' !important;');

    [88, 80, 72, 64, 56, 48, 40, 32, 24, 16, 8, 4].forEach(function (p) {
      var k = p === 32 ? '30' : (p < 10 ? '0' + p : '' + p);
      lines.push('--button-bg-' + k + ': ' + rgbaStr(btnBg, p / 100) + ' !important;');
      var ck = p < 10 ? '0' + p : '' + p;
      lines.push('--button-color-' + ck + ': ' + rgbaStr(btnCol, p / 100) + ' !important;');
    });
    lines.push('--error-text-08: ' + rgbaStr(errCol, 0.08) + ' !important;');
    lines.push('--error-text-12: ' + rgbaStr(errCol, 0.12) + ' !important;');

    lines.push('--fr8-header-grad: ' + c.headerGrad + ';');
    lines.push('--fr8-sidebar-grad: ' + c.sidebarGrad + ';');
    lines.push('--fr8-teambar-grad: ' + c.teambarGrad + ';');
    lines.push('--fr8-active-pill: ' + c.activePill + ';');
    lines.push('--fr8-accent-border: ' + c.accentBorder + ';');
    lines.push('--fr8-accent-glow: ' + c.accentGlow + ';');

    return 'html[data-fr8-brand="fr8labs"], html[data-fr8-brand="fr8labs"] body.app__body {\n  ' + lines.join('\n  ') + '\n}';
  }

  function getSavedTheme() {
    try {
      var val = window.localStorage.getItem(STORAGE_KEY);
      if (val && THEMES[val]) {
        return val;
      }
    } catch (e) {}
    return DEFAULT_THEME;
  }

  function applyTheme(presetKey) {
    if (!THEMES[presetKey]) {
      presetKey = DEFAULT_THEME;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, presetKey);
    } catch (e) {}

    var root = document.documentElement;
    root.setAttribute('data-fr8-brand', 'fr8labs');
    root.setAttribute('data-fr8-theme', presetKey);
    root.setAttribute('data-fr8-mode', THEMES[presetKey].mode);

    var styleEl = document.getElementById('fr8-theme-vars');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'fr8-theme-vars';
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = buildCssVariables(presetKey);

    var lbl = document.getElementById('fr8-theme-current-label');
    if (lbl) {
      lbl.textContent = THEMES[presetKey].label;
    }
    var opts = document.querySelectorAll('.fr8-theme-opt');
    for (var i = 0; i < opts.length; i++) {
      var el = opts[i];
      if (el.getAttribute('data-theme') === presetKey) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    }
  }

  function mountEnhancements() {
    // 0. Auto-dismiss upstream StartTrialFormModal nag if it ever mounts on system_admin
    var trialClose = document.querySelector('#StartTrialFormModal button.close, #StartTrialFormModal [aria-label="Close"]');
    if (trialClose) {
      trialClose.click();
    }

    // 1. Mount Fr8Labs logo mark inside top-left brand header
    var brandBox = document.querySelector('[class*="ProductBrandingFreeEditionContainer"]');
    if (brandBox && !brandBox.querySelector('.fr8-header-logo')) {
      var firstSvg = brandBox.querySelector('svg');
      var img = document.createElement('img');
      img.className = 'fr8-header-logo';
      img.src = '/static/fr8labs_logo.png';
      img.alt = 'Fr8Labs';
      img.onerror = function () { img.style.display = 'none'; if (firstSvg) firstSvg.style.display = ''; };
      if (firstSvg) {
        firstSvg.style.display = 'none';
      }
      brandBox.insertBefore(img, brandBox.firstChild);
    }

    // 2. Mount live Theme Studio pill inside #RightControlsContainer
    var rightControls = document.getElementById('RightControlsContainer');
    if (rightControls && !document.getElementById('fr8-theme-switcher')) {
      var cur = getSavedTheme();
      var wrap = document.createElement('div');
      wrap.id = 'fr8-theme-switcher';
      wrap.className = 'fr8-theme-studio-wrap';

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fr8-theme-studio-btn';
      btn.title = 'Switch Fr8Chat Visual Theme';
      btn.innerHTML = '<span class="fr8-theme-dot"></span><span id="fr8-theme-current-label">' + THEMES[cur].label + '</span><span>▾</span>';

      var menu = document.createElement('div');
      menu.className = 'fr8-theme-menu';
      menu.innerHTML = '<div class="fr8-theme-menu-header">Fr8Labs Theme Studio</div>';

      Object.keys(THEMES).forEach(function (key) {
        var item = THEMES[key];
        var opt = document.createElement('button');
        opt.type = 'button';
        opt.className = 'fr8-theme-opt' + (key === cur ? ' active' : '');
        opt.setAttribute('data-theme', key);
        var sw = item.swatches.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('');
        opt.innerHTML = '<span>' + item.label + '</span><span class="fr8-theme-swatches">' + sw + '</span>';
        opt.addEventListener('click', function (ev) {
          ev.stopPropagation();
          applyTheme(key);
          menu.classList.remove('open');
        });
        menu.appendChild(opt);
      });

      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        menu.classList.toggle('open');
      });

      document.addEventListener('click', function () {
        menu.classList.remove('open');
      });

      wrap.appendChild(btn);
      wrap.appendChild(menu);
      rightControls.insertBefore(wrap, rightControls.firstChild);
    }

    // 3. Upgrade /login header logo & left hero showcase (ONLY on Fr8Labs host)
    var loginTopLink = document.querySelector('.header-footer-route .hfroute-header .header-logo-link');
    if (loginTopLink && !loginTopLink.querySelector('.fr8-login-top-brand')) {
      var topBrand = document.createElement('span');
      topBrand.className = 'fr8-login-top-brand';
      var tImg = document.createElement('img');
      tImg.src = '/static/fr8labs_logo.png';
      tImg.alt = 'Fr8Labs';
      var tTxt = document.createElement('span');
      tTxt.textContent = 'Fr8Chat · Global Freight Network';
      topBrand.appendChild(tImg);
      topBrand.appendChild(tTxt);
      loginTopLink.insertBefore(topBrand, loginTopLink.firstChild);
    }

    var loginMsg = document.querySelector('.login-body-message:not(.custom-branding)');
    if (loginMsg && !loginMsg.querySelector('.fr8-login-route-card')) {
      var titleEl = loginMsg.querySelector('.login-body-message-title');
      var subEl = loginMsg.querySelector('.login-body-message-subtitle');
      if (titleEl) titleEl.textContent = 'Connected Freight & Engineering Command.';
      if (subEl) subEl.textContent = 'Real-time operations across ocean, air, customs, and customer support on Fr8Labs self-compiled open-source ESR.';
      var rCard = document.createElement('div');
      rCard.className = 'fr8-login-route-card';
      rCard.innerHTML =
        '<svg viewBox="0 0 400 105" width="100%" height="105" xmlns="http://www.w3.org/2000/svg">' +
          '<path d="M 24 76 Q 78 24 132 58 T 250 42 T 374 56" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="5 5"/>' +
          '<circle cx="24" cy="76" r="5" fill="#38bdf8"/><text x="12" y="96" fill="#94a3b8" font-size="10" font-family="sans-serif">SGSIN</text>' +
          '<circle cx="132" cy="58" r="5" fill="#38bdf8"/><text x="118" y="78" fill="#94a3b8" font-size="10" font-family="sans-serif">IDJKT</text>' +
          '<circle cx="250" cy="42" r="5" fill="#38bdf8"/><text x="235" y="62" fill="#94a3b8" font-size="10" font-family="sans-serif">NLRTM</text>' +
          '<circle cx="374" cy="56" r="5" fill="#38bdf8"/><text x="352" y="76" fill="#94a3b8" font-size="10" font-family="sans-serif">USLAX</text>' +
        '</svg>' +
        '<div class="fr8-login-route-pills">' +
          '<span>Unlimited Team Scale</span><span>Full Message History</span><span>Fr8Labs Self-Hosted ESR</span>' +
        '</div>';
      loginMsg.appendChild(rCard);
    }

    // 4. Mount Fr8Labs hero badge inside /login card (ONLY on Fr8Labs host)
    var loginCard = document.querySelector('.login-body-card-content');
    if (loginCard && !loginCard.querySelector('.fr8-login-hero-badge')) {
      var badge = document.createElement('div');
      badge.className = 'fr8-login-hero-badge';
      var bImg = document.createElement('img');
      bImg.src = '/static/fr8labs_logo.png';
      bImg.alt = 'Fr8Labs';
      bImg.addEventListener('error', function () { bImg.style.display = 'none'; });
      var bMeta = document.createElement('div');
      bMeta.className = 'fr8-login-hero-meta';
      bMeta.innerHTML =
        '<span class="fr8-login-hero-title">Fr8Chat · Global Freight &amp; Ops Hub</span>' +
        '<span class="fr8-login-hero-sub">Fr8Labs Open-Source ESR v11.7 · Unlimited Scale</span>';
      badge.appendChild(bImg);
      badge.appendChild(bMeta);
      loginCard.insertBefore(badge, loginCard.firstChild);
    }
  }

  // Apply immediately before first paint completes
  applyTheme(getSavedTheme());

  var scheduled = false;
  function scheduleMount() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(function () {
      scheduled = false;
      mountEnhancements();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleMount);
  } else {
    scheduleMount();
  }

  var obs = new MutationObserver(scheduleMount);
  obs.observe(document.documentElement, { childList: true, subtree: true });
})();
