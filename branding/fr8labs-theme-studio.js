/* ==========================================================================
   Fr8Labs & Multi-Tenant White-Label Theme Studio Runtime (Mattermost ESR v11.7+)
   - Fr8Labs internal domains (mattermost.fr8labs.co, chat-sandbox.fr8labs.co):
     Serves Fr8Chat with Indigo Horizon default + 4 Fr8Labs presets.
   - All 14 active customer white-label domains (chat-freight.ninjavan.co,
     mattermost.quanterm.com, mattermost.timlogistics.my, etc.):
     Auto-detects hostname, applies customer's exact ERP primary color, logo,
     favicon, watermark, System post avatar, and Daylight/Midnight theme switcher
     with zero upstream React .tsx fork divergence.
   ========================================================================== */
(function () {
  'use strict';

  var FR8LABS_HOSTS = {
    'mattermost.fr8labs.co': true,
    'chat-sandbox.fr8labs.co': true,
    'localhost': true,
    '127.0.0.1': true
  };

  var PREVIEW_ENABLED_HOSTS = {
    'chat-sandbox.fr8labs.co': true,
    'localhost': true,
    '127.0.0.1': true
  };

  var TENANTS = {
    ninjavan: {
      slug: 'ninjavan',
      name: 'Ninja Van',
      badge: 'FREIGHT FMS',
      primary: '#c0072c',
      accent: '#ff3b5c',
      pillBg: '#ffffff',
      hosts: ['chat-freight.ninjavan.co']
    },
    ailogistics: {
      slug: 'ailogistics',
      name: 'AI Logistics',
      badge: 'DIGITAL FMS',
      primary: '#0884e0',
      accent: '#38bdf8',
      pillBg: '#ffffff',
      hosts: ['mattermost.ailogistics.ph']
    },
    akmshipping: {
      slug: 'akmshipping',
      name: 'AKM Shipping',
      badge: 'GLOBAL FREIGHT',
      primary: '#c85000',
      accent: '#fb923c',
      pillBg: '#ffffff',
      hosts: ['mattermost.akmshipping.com']
    },
    dartforwarding: {
      slug: 'dartforwarding',
      name: 'DART Global',
      badge: 'FORWARDING',
      primary: '#283940',
      accent: '#38bdf8',
      darkButton: '#0284c7',
      pillBg: '#ffffff',
      hosts: ['mattermost.dartforwarding.com']
    },
    gogauge: {
      slug: 'gogauge',
      name: 'Go Gauge',
      badge: 'LOGISTICS',
      primary: '#0c4e94',
      accent: '#ef4444',
      pillBg: '#ffffff',
      hosts: ['mattermost.gogauge.co']
    },
    kingsmen: {
      slug: 'kingsmen',
      name: 'Kingsmen Global',
      badge: 'LOGISTICS',
      primary: '#00369b',
      accent: '#60a5fa',
      pillBg: '#ffffff',
      hosts: ['mattermost.kingsmenglobal.com']
    },
    linkasia: {
      slug: 'linkasia',
      name: 'LinkAsia',
      badge: 'FORWARDING',
      primary: '#004aad',
      accent: '#38bdf8',
      pillBg: '#ffffff',
      hosts: ['mattermost.linkasiacorp.com']
    },
    mattroy: {
      slug: 'mattroy',
      name: 'MattRoy',
      badge: 'LOGISTICS',
      primary: '#2562bb',
      accent: '#60a5fa',
      pillBg: '#ffffff',
      hosts: ['mattermost.mattroy.com.my']
    },
    mumnet: {
      slug: 'mumnet',
      name: 'M&M Logistics',
      badge: 'MILITZER & MUENCH',
      primary: '#2453a1',
      accent: '#60a5fa',
      pillBg: '#ffffff',
      hosts: ['mattermost.mumnet.sg', 'mattermost.mumnet.id']
    },
    quanterm: {
      slug: 'quanterm',
      name: 'Quanterm',
      badge: 'LOGISTICS',
      primary: '#883494',
      accent: '#d946ef',
      pillBg: '#ffffff',
      hosts: ['mattermost.quanterm.com']
    },
    timlogistics: {
      slug: 'timlogistics',
      name: 'TIM Logistics',
      badge: 'DIGITAL PORTAL',
      primary: '#008115',
      accent: '#22c55e',
      pillBg: '#ffffff',
      hosts: ['mattermost.timlogistics.my']
    },
    uei: {
      slug: 'uei',
      name: 'UEI Logistics',
      badge: 'GLOBAL FREIGHT',
      primary: '#2a2991',
      accent: '#818cf8',
      pillBg: '#ffffff',
      hosts: ['mattermost.uei.com.sg']
    },
    wpc: {
      slug: 'wpc',
      name: 'WPC Logistics',
      badge: 'DIGITAL PLATFORM',
      primary: '#0077b6',
      accent: '#38bdf8',
      pillBg: '#ffffff',
      hosts: ['mattermost.wp.com.sg']
    }
  };

  var HOST_TO_TENANT = {};
  Object.keys(TENANTS).forEach(function (slug) {
    var t = TENANTS[slug];
    for (var i = 0; i < t.hosts.length; i++) {
      HOST_TO_TENANT[t.hosts[i]] = t;
    }
  });

  function hexToRgb(hex) {
    var clean = hex.replace('#', '');
    if (clean.length === 3) {
      clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    }
    var n = parseInt(clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function rgbToHex(rgb) {
    function c(v) {
      var h = Math.max(0, Math.min(255, Math.round(v))).toString(16);
      return h.length === 1 ? '0' + h : h;
    }
    return '#' + c(rgb[0]) + c(rgb[1]) + c(rgb[2]);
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

  function resolveTenant() {
    var host = window.location.hostname;
    if (PREVIEW_ENABLED_HOSTS[host]) {
      try {
        var params = new URLSearchParams(window.location.search || '');
        var q = params.get('fr8_tenant');
        if (q === 'reset' || q === 'fr8labs') {
          window.sessionStorage.removeItem('fr8_preview_tenant');
          return null;
        }
        if (q && TENANTS[q]) {
          window.sessionStorage.setItem('fr8_preview_tenant', q);
          return TENANTS[q];
        }
        var savedPreview = window.sessionStorage.getItem('fr8_preview_tenant');
        if (savedPreview && TENANTS[savedPreview]) {
          return TENANTS[savedPreview];
        }
      } catch (e) {}
    }
    return HOST_TO_TENANT[host] || null;
  }

  var ACTIVE_TENANT = resolveTenant();
  var IS_FR8LABS = !ACTIVE_TENANT && !!FR8LABS_HOSTS[window.location.hostname];

  if (!ACTIVE_TENANT && !IS_FR8LABS) {
    return;
  }

  function buildRouteGridSvg(hexColor, isDark) {
    var enc = '%23' + hexColor.replace('#', '');
    var gOp = isDark ? '0.045' : '0.042';
    var r1Op = isDark ? '0.10' : '0.095';
    var r2Op = isDark ? '0.07' : '0.065';
    var dOp = isDark ? '0.20' : '0.17';
    return 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'640\' height=\'420\' viewBox=\'0 0 640 420\'%3E%3Cdefs%3E%3Cpattern id=\'g\' width=\'40\' height=\'40\' patternUnits=\'userSpaceOnUse\'%3E%3Cpath d=\'M 40 0 L 0 0 0 40\' fill=\'none\' stroke=\'' + enc + '\' stroke-opacity=\'' + gOp + '\' stroke-width=\'1\'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width=\'640\' height=\'420\' fill=\'url(%23g)\'/%3E%3Cpath d=\'M -40 310 Q 170 140 360 230 T 680 120\' fill=\'none\' stroke=\'' + enc + '\' stroke-opacity=\'' + r1Op + '\' stroke-width=\'1.5\' stroke-dasharray=\'5 7\'/%3E%3Cpath d=\'M -20 120 Q 240 280 470 150 T 680 270\' fill=\'none\' stroke=\'' + enc + '\' stroke-opacity=\'' + r2Op + '\' stroke-width=\'1.2\'/%3E%3Ccircle cx=\'148\' cy=\'218\' r=\'3.5\' fill=\'' + enc + '\' fill-opacity=\'' + dOp + '\'/%3E%3Ccircle cx=\'148\' cy=\'218\' r=\'11\' fill=\'none\' stroke=\'' + enc + '\' stroke-opacity=\'0.09\'/%3E%3Ccircle cx=\'360\' cy=\'230\' r=\'3.5\' fill=\'' + enc + '\' fill-opacity=\'' + dOp + '\'/%3E%3C/svg%3E")';
  }

  function buildTenantThemes(t) {
    var pRgb = hexToRgb(t.primary);
    var aRgb = hexToRgb(t.accent);

    var sbBase = rgbToHex(mixRgb(pRgb, [9, 14, 26], 0.34));
    var sbMid = rgbToHex(mixRgb(pRgb, [14, 22, 38], 0.44));
    var sbDark = rgbToHex(mixRgb(pRgb, [5, 8, 16], 0.24));
    var sbHover = rgbToHex(mixRgb(pRgb, [24, 36, 60], 0.50));
    var hdrMid = rgbToHex(mixRgb(pRgb, [11, 18, 32], 0.42));

    var darkCanvas = rgbToHex(mixRgb(pRgb, [11, 15, 25], 0.09));
    var darkMentionHl = rgbToHex(mixRgb(pRgb, [20, 28, 46], 0.36));
    var lightMentionHl = rgbToHex(mixRgb(pRgb, [255, 255, 255], 0.12));
    var lightLink = rgbToHex(mixRgb(pRgb, [10, 18, 32], 0.86));
    var darkBtn = t.darkButton || t.primary;
    var btnGradEnd = rgbToHex(mixRgb(pRgb, aRgb, 0.55));

    var sharedChrome = {
      headerGrad: 'linear-gradient(90deg, ' + sbDark + ' 0%, ' + hdrMid + ' 50%, ' + sbBase + ' 100%)',
      sidebarGrad: 'linear-gradient(180deg, ' + sbBase + ' 0%, ' + sbMid + ' 55%, ' + sbDark + ' 100%)',
      teambarGrad: 'linear-gradient(180deg, ' + sbDark + ' 0%, ' + sbBase + ' 100%)',
      activePill: 'linear-gradient(90deg, ' + rgbaStr(aRgb, 0.28) + ' 0%, ' + rgbaStr(pRgb, 0.12) + ' 100%)',
      accentBorder: rgbaStr(aRgb, 0.34),
      accentGlow: rgbaStr(aRgb, 0.34),
      badgeFrom: rgbaStr(pRgb, 0.46),
      badgeTo: rgbaStr(aRgb, 0.24),
      badgeText: '#ffffff',
      pillBg: 'linear-gradient(135deg, ' + rgbaStr(pRgb, 0.36) + ' 0%, ' + rgbaStr(aRgb, 0.20) + ' 100%)',
      pillBorder: rgbaStr(aRgb, 0.44),
      menuBg: rgbaStr(mixRgb(pRgb, [8, 13, 24], 0.22), 0.96),
      btnGrad: 'linear-gradient(135deg, ' + t.primary + ' 0%, ' + btnGradEnd + ' 100%)',
      btnShadow: rgbaStr(pRgb, 0.32),
      gridDark: buildRouteGridSvg(t.accent, true),
      gridLight: buildRouteGridSvg(t.primary, false),
      loaderLight: 'radial-gradient(circle at 50% 44%, ' + rgbToHex(mixRgb(pRgb, [255, 255, 255], 0.12)) + ' 0%, #f8fafc 58%, #eef3f9 100%)',
      loaderDark: 'radial-gradient(circle at 50% 44%, ' + sbMid + ' 0%, ' + sbBase + ' 54%, #060911 100%)',
      loginDarkBg: sbDark,
      loginCardDark: rgbaStr(mixRgb(pRgb, [10, 16, 28], 0.20), 0.88),
      loginGlow1: rgbaStr(pRgb, 0.16),
      loginGlow2: rgbaStr(aRgb, 0.13),
      loginBadgeBg: 'linear-gradient(135deg, ' + rgbaStr(pRgb, 0.12) + ' 0%, ' + rgbaStr(aRgb, 0.06) + ' 100%)',
      loginPillBg: rgbaStr(pRgb, 0.10),
      loginPillText: lightLink
    };

    var midnightChrome = {};
    Object.keys(sharedChrome).forEach(function (k) { midnightChrome[k] = sharedChrome[k]; });
    midnightChrome.loginGlow1 = rgbaStr(pRgb, 0.26);
    midnightChrome.loginGlow2 = rgbaStr(aRgb, 0.20);
    midnightChrome.loginBadgeBg = 'linear-gradient(135deg, ' + rgbaStr(pRgb, 0.26) + ' 0%, ' + rgbaStr(aRgb, 0.14) + ' 100%)';
    midnightChrome.loginPillBg = rgbaStr(aRgb, 0.16);
    midnightChrome.loginPillText = '#f1f5f9';

    return {
      tenant_daylight: {
        label: t.name + ' Daylight',
        mode: 'light',
        swatches: [sbMid, '#f8fafc', t.primary],
        vars: {
          sidebarBg: sbBase,
          sidebarText: '#e2e8f0',
          sidebarUnreadText: '#ffffff',
          sidebarTextHoverBg: sbHover,
          sidebarTextActiveBorder: t.accent,
          sidebarTextActiveColor: '#ffffff',
          sidebarHeaderBg: sbDark,
          sidebarTeambarBg: sbDark,
          sidebarHeaderTextColor: '#ffffff',
          onlineIndicator: '#16a34a',
          awayIndicator: '#d97706',
          dndIndicator: '#dc2626',
          mentionBg: t.primary,
          mentionColor: '#ffffff',
          centerChannelBg: '#f8fafc',
          centerChannelColor: '#0f172a',
          newMessageSeparator: t.primary,
          linkColor: lightLink,
          buttonBg: t.primary,
          buttonColor: '#ffffff',
          errorText: '#dc2626',
          mentionHighlightBg: lightMentionHl,
          mentionHighlightLink: lightLink
        },
        chrome: sharedChrome
      },
      tenant_midnight: {
        label: t.name + ' Midnight',
        mode: 'dark',
        swatches: [sbBase, darkCanvas, t.accent],
        vars: {
          sidebarBg: sbBase,
          sidebarText: '#e2e8f0',
          sidebarUnreadText: '#ffffff',
          sidebarTextHoverBg: sbHover,
          sidebarTextActiveBorder: t.accent,
          sidebarTextActiveColor: '#ffffff',
          sidebarHeaderBg: sbDark,
          sidebarTeambarBg: sbDark,
          sidebarHeaderTextColor: '#f8fafc',
          onlineIndicator: '#22c55e',
          awayIndicator: '#f59e0b',
          dndIndicator: '#ef4444',
          mentionBg: t.primary,
          mentionColor: '#ffffff',
          centerChannelBg: darkCanvas,
          centerChannelColor: '#eef2f9',
          newMessageSeparator: t.accent,
          linkColor: t.accent,
          buttonBg: darkBtn,
          buttonColor: '#ffffff',
          errorText: '#fb7185',
          mentionHighlightBg: darkMentionHl,
          mentionHighlightLink: '#ffffff'
        },
        chrome: midnightChrome
      },
      classic: {
        label: 'Classic Neutral',
        mode: 'classic',
        swatches: ['#1e325c', '#ffffff', t.primary]
      }
    };
  }

  var FR8LABS_THEMES = {
    sunset_tradewind: {
      label: 'Indigo Horizon',
      mode: 'dark',
      swatches: ['#120e29', '#131126', '#f97316'],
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
    classic: {
      label: 'Classic Stock (Default)',
      mode: 'classic',
      swatches: ['#1e325c', '#ffffff', '#1c58d9']
    }
  };

  var THEMES = ACTIVE_TENANT ? buildTenantThemes(ACTIVE_TENANT) : FR8LABS_THEMES;
  var STORAGE_KEY = ACTIVE_TENANT ? ('fr8chat_tenant_theme_v1_' + ACTIVE_TENANT.slug) : 'fr8chat_theme_preset_v3';
  var DEFAULT_THEME = ACTIVE_TENANT ? 'tenant_daylight' : 'sunset_tradewind';
  var BRAND_MODE = ACTIVE_TENANT ? 'tenant' : 'fr8labs';

  function buildTenantBaseVars(t) {
    return [
      '--fr8-brand-primary: ' + t.primary + ';',
      '--fr8-brand-accent: ' + t.accent + ';',
      '--fr8-orbit-top: ' + t.primary + ';',
      '--fr8-orbit-right: ' + t.accent + ';',
      '--fr8-orbit-bottom: ' + rgbaStr(hexToRgb(t.accent), 0.45) + ';',
      '--fr8-logo-pill-bg: ' + t.pillBg + ';',
      '--fr8-logo-url: url("/static/tenants/' + t.slug + '_logo.png");',
      '--fr8-icon-url: url("/static/tenants/' + t.slug + '_icon.png");',
      '--fr8-wm-dark-url: url("/static/tenants/' + t.slug + '_wm_dark.png");',
      '--fr8-wm-light-url: url("/static/tenants/' + t.slug + '_wm_light.png");'
    ];
  }

  function buildCssVariables(presetKey) {
    var t = THEMES[presetKey];
    var lines = ACTIVE_TENANT ? buildTenantBaseVars(ACTIVE_TENANT) : [];
    if (!t || presetKey === 'classic') {
      if (!lines.length) return '';
      return 'html[data-fr8-brand="' + BRAND_MODE + '"], html[data-fr8-brand="' + BRAND_MODE + '"] body.app__body {\n  ' + lines.join('\n  ') + '\n}';
    }
    var v = t.vars;
    var c = t.chrome;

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

    if (c.badgeFrom) lines.push('--fr8-badge-from: ' + c.badgeFrom + ';');
    if (c.badgeTo) lines.push('--fr8-badge-to: ' + c.badgeTo + ';');
    if (c.badgeText) lines.push('--fr8-badge-text: ' + c.badgeText + ';');
    if (c.pillBg) lines.push('--fr8-pill-bg: ' + c.pillBg + ';');
    if (c.pillBorder) lines.push('--fr8-pill-border: ' + c.pillBorder + ';');
    if (c.menuBg) lines.push('--fr8-menu-bg: ' + c.menuBg + ';');
    if (c.btnGrad) lines.push('--fr8-btn-grad: ' + c.btnGrad + ';');
    if (c.btnShadow) lines.push('--fr8-btn-shadow: ' + c.btnShadow + ';');
    if (c.gridDark) lines.push('--fr8-grid-dark: ' + c.gridDark + ';');
    if (c.gridLight) lines.push('--fr8-grid-light: ' + c.gridLight + ';');
    if (c.loaderLight) lines.push('--fr8-loader-bg-light: ' + c.loaderLight + ';');
    if (c.loaderDark) lines.push('--fr8-loader-bg-dark: ' + c.loaderDark + ';');
    if (c.loginDarkBg) lines.push('--fr8-login-dark-bg: ' + c.loginDarkBg + ';');
    if (c.loginCardDark) lines.push('--fr8-login-card-dark: ' + c.loginCardDark + ';');
    if (c.loginGlow1) lines.push('--fr8-login-glow-1: ' + c.loginGlow1 + ';');
    if (c.loginGlow2) lines.push('--fr8-login-glow-2: ' + c.loginGlow2 + ';');
    if (c.loginBadgeBg) lines.push('--fr8-login-badge-bg: ' + c.loginBadgeBg + ';');
    if (c.loginPillBg) lines.push('--fr8-login-pill-bg: ' + c.loginPillBg + ';');
    if (c.loginPillText) lines.push('--fr8-login-pill-text: ' + c.loginPillText + ';');

    return 'html[data-fr8-brand="' + BRAND_MODE + '"], html[data-fr8-brand="' + BRAND_MODE + '"] body.app__body {\n  ' + lines.join('\n  ') + '\n}';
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

  function syncTenantHeadIdentity() {
    if (!ACTIVE_TENANT) return;
    var targetAppTitle = ACTIVE_TENANT.name + ' Chat';
    if (document.title) {
      if (document.title.indexOf('Fr8Chat') !== -1) {
        document.title = document.title.replace(/Fr8Chat/g, targetAppTitle);
      } else if (document.title === 'Mattermost') {
        document.title = targetAppTitle;
      }
    }
    var iconHref = '/static/tenants/' + ACTIVE_TENANT.slug + '_icon.png';
    var icons = document.querySelectorAll('link[rel*="icon"]');
    for (var i = 0; i < icons.length; i++) {
      if (icons[i].getAttribute('href') !== iconHref) {
        icons[i].setAttribute('href', iconHref);
      }
    }
  }

  function applyTheme(presetKey) {
    if (!THEMES[presetKey]) {
      presetKey = DEFAULT_THEME;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, presetKey);
    } catch (e) {}

    var root = document.documentElement;
    root.setAttribute('data-fr8-brand', BRAND_MODE);
    if (ACTIVE_TENANT) {
      root.setAttribute('data-fr8-tenant', ACTIVE_TENANT.slug);
    } else {
      root.removeAttribute('data-fr8-tenant');
    }
    root.setAttribute('data-fr8-theme', presetKey);
    root.setAttribute('data-fr8-mode', THEMES[presetKey].mode);

    var styleEl = document.getElementById('fr8-theme-vars');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'fr8-theme-vars';
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = buildCssVariables(presetKey);

    syncTenantHeadIdentity();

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
    var logoSrc = ACTIVE_TENANT ? ('/static/tenants/' + ACTIVE_TENANT.slug + '_logo.png') : '/static/fr8labs_logo.png';
    var brandAlt = ACTIVE_TENANT ? ACTIVE_TENANT.name : 'Fr8Labs';

    // 0. Auto-dismiss upstream StartTrialFormModal nag if it ever mounts on system_admin
    var trialClose = document.querySelector('#StartTrialFormModal button.close, #StartTrialFormModal [aria-label="Close"]');
    if (trialClose) {
      trialClose.click();
    }

    syncTenantHeadIdentity();

    // 1. Mount brand logo & white-label name/badge inside top-left brand header
    var brandBox = document.querySelector('[class*="ProductBrandingFreeEditionContainer"]');
    if (brandBox) {
      if (!brandBox.querySelector('.fr8-header-logo')) {
        var img = document.createElement('img');
        img.className = 'fr8-header-logo';
        img.src = logoSrc;
        img.alt = brandAlt;
        img.addEventListener('error', function () { img.style.display = 'none'; });
        brandBox.insertBefore(img, brandBox.firstChild);
      }
      if (ACTIVE_TENANT) {
        var spans = brandBox.querySelectorAll('span');
        if (spans.length >= 1 && spans[0].textContent !== ACTIVE_TENANT.name) {
          spans[0].textContent = ACTIVE_TENANT.name;
        }
        if (spans.length >= 2 && spans[1].textContent !== ACTIVE_TENANT.badge) {
          spans[1].textContent = ACTIVE_TENANT.badge;
        }
      }
    }

    // 1B. White-label "About Fr8Chat" menu item & About modal title on customer domains
    if (ACTIVE_TENANT) {
      var targetChatName = ACTIVE_TENANT.name + ' Chat';
      var aboutMenuTxt = document.querySelector('#about .MenuItem__primary-text, li#about span');
      if (aboutMenuTxt && aboutMenuTxt.textContent && aboutMenuTxt.textContent.indexOf('Fr8Chat') !== -1) {
        aboutMenuTxt.textContent = aboutMenuTxt.textContent.replace(/Fr8Chat/g, targetChatName);
      }
      var aboutModalTitle = document.querySelector('.about-modal__title strong');
      if (aboutModalTitle && aboutModalTitle.textContent && aboutModalTitle.textContent.indexOf('Fr8Chat') !== -1) {
        aboutModalTitle.textContent = aboutModalTitle.textContent.replace(/Fr8Chat/g, targetChatName);
      }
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
      btn.title = ACTIVE_TENANT ? ('Switch ' + ACTIVE_TENANT.name + ' Visual Theme') : 'Switch Fr8Chat Visual Theme';
      btn.innerHTML = '<span class="fr8-theme-dot"></span><span id="fr8-theme-current-label">' + THEMES[cur].label + '</span><span>▾</span>';

      var menu = document.createElement('div');
      menu.className = 'fr8-theme-menu';
      var menuHdrText = ACTIVE_TENANT ? (ACTIVE_TENANT.name + ' Theme') : 'Fr8Labs Theme Studio';
      menu.innerHTML = '<div class="fr8-theme-menu-header">' + menuHdrText + '</div>';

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

    // 3. Upgrade /login header logo, footer links & left hero showcase
    var loginTopLink = document.querySelector('.header-footer-route .hfroute-header .header-logo-link');
    if (loginTopLink && !loginTopLink.querySelector('.fr8-login-top-brand')) {
      // Hide any plain text node inside header-logo-link ("Fr8Chat") on customer white-label domains
      if (ACTIVE_TENANT) {
        for (var n = 0; n < loginTopLink.childNodes.length; n++) {
          var cn = loginTopLink.childNodes[n];
          if (cn.nodeType === 3 && cn.nodeValue && cn.nodeValue.trim()) {
            cn.nodeValue = '';
          }
        }
      }
      var topBrand = document.createElement('span');
      topBrand.className = 'fr8-login-top-brand';
      var tImg = document.createElement('img');
      tImg.src = logoSrc;
      tImg.alt = brandAlt;
      var tTxt = document.createElement('span');
      tTxt.textContent = ACTIVE_TENANT
        ? (ACTIVE_TENANT.name + ' · Freight & Operations Portal')
        : 'Fr8Chat · Global Freight Network';
      topBrand.appendChild(tImg);
      topBrand.appendChild(tTxt);
      loginTopLink.insertBefore(topBrand, loginTopLink.firstChild);
    }

    if (ACTIVE_TENANT) {
      var footerLinks = document.querySelectorAll('.header-footer-route .hfroute-footer a, .header-footer-route .hfroute-footer span');
      for (var f = 0; f < footerLinks.length; f++) {
        if (footerLinks[f].textContent && footerLinks[f].textContent.indexOf('Fr8Chat') !== -1) {
          footerLinks[f].textContent = footerLinks[f].textContent.replace(/Fr8Chat/g, ACTIVE_TENANT.name + ' Chat');
        }
      }
    }

    var loginMsgSelector = ACTIVE_TENANT ? '.login-body-message' : '.login-body-message:not(.custom-branding)';
    var loginMsg = document.querySelector(loginMsgSelector);
    if (loginMsg && !loginMsg.querySelector('.fr8-login-route-card')) {
      var titleEl = loginMsg.querySelector('.login-body-message-title');
      var subEl = loginMsg.querySelector('.login-body-message-subtitle');
      if (ACTIVE_TENANT && !titleEl) {
        titleEl = document.createElement('h1');
        titleEl.className = 'login-body-message-title';
        loginMsg.appendChild(titleEl);
      }
      if (ACTIVE_TENANT && !subEl) {
        subEl = document.createElement('p');
        subEl.className = 'login-body-message-subtitle';
        loginMsg.appendChild(subEl);
      }
      var routeColor = ACTIVE_TENANT ? ACTIVE_TENANT.primary : '#38bdf8';
      var labelColor = ACTIVE_TENANT ? '#64748b' : '#94a3b8';

      if (ACTIVE_TENANT) {
        if (titleEl) titleEl.textContent = ACTIVE_TENANT.name + ' Freight & Operations Chat.';
        if (subEl) subEl.textContent = 'Real-time shipment coordination, customs milestones, and dedicated operations messaging across your logistics network.';
      } else {
        if (titleEl) titleEl.textContent = 'Connected Freight & Engineering Command.';
        if (subEl) subEl.textContent = 'Real-time operations across ocean, air, customs, and customer support on Fr8Labs self-compiled open-source ESR.';
      }

      var pillsHtml = ACTIVE_TENANT
        ? '<span>Live Shipment Threads</span><span>Direct Ops Support</span><span>Full Message History</span>'
        : '<span>Unlimited Team Scale</span><span>Full Message History</span><span>Fr8Labs Self-Hosted ESR</span>';

      var rCard = document.createElement('div');
      rCard.className = 'fr8-login-route-card';
      rCard.innerHTML =
        '<svg viewBox="0 0 400 105" width="100%" height="105" xmlns="http://www.w3.org/2000/svg">' +
          '<path d="M 24 76 Q 78 24 132 58 T 250 42 T 374 56" fill="none" stroke="' + routeColor + '" stroke-width="2.4" stroke-dasharray="5 5"/>' +
          '<circle cx="24" cy="76" r="5" fill="' + routeColor + '"/><text x="12" y="96" fill="' + labelColor + '" font-size="10" font-weight="600" font-family="sans-serif">SGSIN</text>' +
          '<circle cx="132" cy="58" r="5" fill="' + routeColor + '"/><text x="116" y="78" fill="' + labelColor + '" font-size="10" font-weight="600" font-family="sans-serif">MYPKG</text>' +
          '<circle cx="250" cy="42" r="5" fill="' + routeColor + '"/><text x="234" y="62" fill="' + labelColor + '" font-size="10" font-weight="600" font-family="sans-serif">HKHKG</text>' +
          '<circle cx="374" cy="56" r="5" fill="' + routeColor + '"/><text x="352" y="76" fill="' + labelColor + '" font-size="10" font-weight="600" font-family="sans-serif">NLRTM</text>' +
        '</svg>' +
        '<div class="fr8-login-route-pills">' + pillsHtml + '</div>';
      loginMsg.appendChild(rCard);
    }

    // 4. Mount hero badge inside /login card
    var loginCard = document.querySelector('.login-body-card-content');
    if (loginCard && !loginCard.querySelector('.fr8-login-hero-badge')) {
      var badge = document.createElement('div');
      badge.className = 'fr8-login-hero-badge';
      var bImg = document.createElement('img');
      bImg.src = logoSrc;
      bImg.alt = brandAlt;
      bImg.addEventListener('error', function () { bImg.style.display = 'none'; });
      var bMeta = document.createElement('div');
      bMeta.className = 'fr8-login-hero-meta';
      if (ACTIVE_TENANT) {
        bMeta.innerHTML =
          '<span class="fr8-login-hero-title"></span>' +
          '<span class="fr8-login-hero-sub"></span>';
        bMeta.children[0].textContent = ACTIVE_TENANT.name + ' · Customer & Ops Hub';
        bMeta.children[1].textContent = ACTIVE_TENANT.badge + ' · Real-Time Freight Messaging';
      } else {
        bMeta.innerHTML =
          '<span class="fr8-login-hero-title">Fr8Chat · Global Freight &amp; Ops Hub</span>' +
          '<span class="fr8-login-hero-sub">Fr8Labs Open-Source ESR v11.7 · Unlimited Scale</span>';
      }
      badge.appendChild(bImg);
      badge.appendChild(bMeta);
      loginCard.insertBefore(badge, loginCard.firstChild);
    }

    if (ACTIVE_TENANT) {
      var cardTitle = document.querySelector('.login-body-card-title');
      var desiredCardTitle = 'Log in to ' + ACTIVE_TENANT.name;
      if (cardTitle && cardTitle.textContent !== desiredCardTitle) {
        cardTitle.textContent = desiredCardTitle;
      }
    }
  }

  // Preload active tenant logo at highest priority for Frame-0 loading spinner
  if (ACTIVE_TENANT) {
    try {
      var preImg = new window.Image();
      preImg.src = '/static/tenants/' + ACTIVE_TENANT.slug + '_logo.png';
    } catch (e) {}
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
