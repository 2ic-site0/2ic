/**
 * 2IC Official JavaScript SDK (https://js.2ic.site | https://api.2ic.site)
 * Free stateless URL Shortener & Social Bio Page SDK for 2ic.site
 * Author: Ali Hatem Kareem (ابن حتومة) <ali@2ic.site>
 * License: MIT
 */
(function (global) {
  'use strict';

  var UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var LOWER = 'abcdefghijklmnopqrstuvwxyz';
  var DIGITS = '0123456789';
  var SYMBOLS = '-_';
  var ALL_CHARS = UPPER + LOWER + DIGITS + SYMBOLS;

  function randomIndex(max) {
    var arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] % max;
  }

  function generateCode6() {
    var chars = [
      UPPER[randomIndex(UPPER.length)],
      LOWER[randomIndex(LOWER.length)],
      DIGITS[randomIndex(DIGITS.length)],
      SYMBOLS[randomIndex(SYMBOLS.length)],
    ];
    while (chars.length < 6) {
      chars.push(ALL_CHARS[randomIndex(ALL_CHARS.length)]);
    }
    for (var i = chars.length - 1; i > 0; i--) {
      var j = randomIndex(i + 1);
      var tmp = chars[i];
      chars[i] = chars[j];
      chars[j] = tmp;
    }
    return chars.join('');
  }

  function createPortKeyStream(portKey) {
    var h = 0x811c9dc5;
    for (var i = 0; i < portKey.length; i++) {
      h ^= portKey.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    var state = (h >>> 0) || 0x9e3779b9;
    return function () {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) & 0xff;
    };
  }

  function applyPortBitCipher(data, portKey) {
    var nextMask = createPortKeyStream(portKey);
    var out = new Uint8Array(data.length);
    for (var i = 0; i < data.length; i++) {
      out[i] = data[i] ^ nextMask();
    }
    return out;
  }

  function bytesToBase64Url(bytes) {
    var bin = '';
    for (var i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function normalizeUrl(raw) {
    var trimmed = String(raw || '').trim();
    if (!trimmed) return '';
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return 'https://' + trimmed;
  }

  function shrinkUrl(url) {
    if (url.indexOf('https://') === 0) return '>' + url.slice(8);
    if (url.indexOf('http://') === 0) return '<' + url.slice(7);
    return url;
  }

  function getHostname(rawUrl) {
    try {
      return new URL(normalizeUrl(rawUrl)).hostname.replace(/^www\./, '');
    } catch (_e) {
      return 'link';
    }
  }

  async function compressBytes(input) {
    if (typeof CompressionStream !== 'undefined') {
      try {
        var cs = new CompressionStream('deflate-raw');
        var writer = cs.writable.getWriter();
        writer.write(new Uint8Array(input));
        writer.close();
        var buf = await new Response(cs.readable).arrayBuffer();
        var compressed = new Uint8Array(buf);
        if (compressed.length < input.length) {
          var out = new Uint8Array(compressed.length + 1);
          out[0] = 0x01;
          out.set(compressed, 1);
          return out;
        }
      } catch (_e) {
        // Fallback
      }
    }
    var rawOut = new Uint8Array(input.length + 1);
    rawOut[0] = 0x00;
    rawOut.set(input, 1);
    return rawOut;
  }

  /**
   * Shorten one or more URLs into a 2ic.site/u= link
   * @param {string | Array<string | {url: string, label?: string}>} input
   * @param {{ scriptSrc?: string, smartlinkUrl?: string, smartlinkTitle?: string }} [customAds]
   */
  async function shorten(input, customAds) {
    var list = Array.isArray(input) ? input : [input];
    var clean = [];
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      var url = normalizeUrl(typeof item === 'string' ? item : item && item.url);
      if (!url) continue;
      var host = getHostname(url);
      var label = typeof item === 'object' && item && item.label ? String(item.label).trim() : '';
      clean.push(label && label !== host ? [shrinkUrl(url), label] : shrinkUrl(url));
    }

    if (clean.length === 0) {
      throw new Error('2IC SDK: At least one valid URL is required.');
    }

    var code = generateCode6();
    var record = [1, clean];
    if (customAds && (customAds.scriptSrc || customAds.smartlinkUrl)) {
      record.push([
        customAds.scriptSrc ? shrinkUrl(normalizeUrl(customAds.scriptSrc)) : '',
        customAds.smartlinkUrl ? shrinkUrl(normalizeUrl(customAds.smartlinkUrl)) : '',
        customAds.smartlinkTitle ? String(customAds.smartlinkTitle) : '',
      ]);
    }

    var jsonBytes = new TextEncoder().encode(JSON.stringify(record));
    var compressed = await compressBytes(jsonBytes);
    var cipherBytes = applyPortBitCipher(compressed, code);
    var token = code + '~' + bytesToBase64Url(cipherBytes);

    return {
      ok: true,
      code: code,
      token: token,
      shortUrl: 'https://2ic.site/u=' + token,
      directUrl: 'https://2ic.site/?u=' + encodeURIComponent(token),
    };
  }

  /**
   * Create a Social Bio Landing Page link (2ic.site/p=)
   */
  async function createBioPage(options) {
    if (!options || !options.displayName) {
      throw new Error('2IC SDK: displayName is required.');
    }
    var links = Array.isArray(options.links) ? options.links : [];
    var compactLinks = [];
    for (var i = 0; i < links.length; i++) {
      var l = links[i];
      var url = normalizeUrl(typeof l === 'string' ? l : l && l.url);
      if (!url) continue;
      var label = (typeof l === 'object' && l && l.label) ? String(l.label) : getHostname(url);
      compactLinks.push([shrinkUrl(url), label]);
    }
    if (compactLinks.length === 0) {
      throw new Error('2IC SDK: At least one link is required.');
    }

    var code = generateCode6();
    var s = options.style || {};
    var compactStyle = [
      s.bgColor || '#ffe17c',
      s.cardColor || '#ffffff',
      s.textColor || '#000000',
      s.btnBg || '#ffe17c',
      s.btnText || '#000000',
      s.pattern === 'solid' ? 1 : 0,
      s.avatarShape === 'circle' ? 1 : s.avatarShape === 'square' ? 2 : 0,
      s.btnRadius === 'sharp' ? 1 : s.btnRadius === 'wide' ? 2 : 0,
      s.btnLayout === 'grid' ? 1 : 0,
      s.shadowMode === 'flat' ? 1 : 0,
      s.align === 'right' ? 1 : 0,
      s.font === 'cabinet' ? 1 : s.font === 'mono' ? 2 : 0,
    ];

    var record = [
      3,
      String(options.displayName).trim(),
      String(options.handle || '').trim(),
      String(options.bio || '').trim(),
      options.verified ? 1 : 0,
      compactStyle,
      compactLinks,
      String(options.subtitle || '').trim(),
      options.avatarUrl ? shrinkUrl(normalizeUrl(options.avatarUrl)) : '',
    ];

    var customAds = options.customAds;
    if (customAds && (customAds.scriptSrc || customAds.smartlinkUrl)) {
      record.push([
        customAds.scriptSrc ? shrinkUrl(normalizeUrl(customAds.scriptSrc)) : '',
        customAds.smartlinkUrl ? shrinkUrl(normalizeUrl(customAds.smartlinkUrl)) : '',
        customAds.smartlinkTitle ? String(customAds.smartlinkTitle) : '',
      ]);
    }

    var jsonBytes = new TextEncoder().encode(JSON.stringify(record));
    var compressed = await compressBytes(jsonBytes);
    var cipherBytes = applyPortBitCipher(compressed, code);
    var token = code + '~' + bytesToBase64Url(cipherBytes);

    return {
      ok: true,
      code: code,
      token: token,
      shortUrl: 'https://2ic.site/p=' + token,
      directUrl: 'https://2ic.site/?p=' + encodeURIComponent(token),
    };
  }

  var api = {
    version: '1.0.0',
    shorten: shorten,
    createBioPage: createBioPage,
    adsRedirectUrl: 'https://ads.2ic.site',
  };

  global.TwoIC = api;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
