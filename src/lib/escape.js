const HTML_ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Escape text for safe use in HTML content and attribute values. */
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
}

/** Return the URL only if it is a valid http(s) address, otherwise null. */
export function safeUrl(value) {
  try {
    const url = new URL(String(value));
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}

/** Return the color only if it is a 3 or 6 digit hex value, otherwise a neutral fallback. */
export function safeColor(value, fallback = '#ECE8F2') {
  return /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(value)) ? String(value) : fallback;
}
