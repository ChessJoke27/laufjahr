/* Für ältere Browser, vor allem auf Android: fehlende Funktionen und fehlende Emojis nachrüsten. Muss als Erstes geladen werden. */
if (!Object.hasOwn) Object.hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
if (!Array.prototype.findLastIndex) Object.defineProperty(Array.prototype, 'findLastIndex', { configurable: true, writable: true, value(f) { for (let i = this.length - 1; i >= 0; i--) if (f(this[i], i, this)) return i; return -1; } });

/* Kennt das Handy die Münze und neuere Emojis nicht, kommen sie aus einer kleinen eigenen Schrift.
   Die Stärken müssen genau denen in app.css entsprechen, sonst verdrängt sie die normale Schrift. */
try {
  const cv = document.createElement('canvas'); cv.width = cv.height = 40; const x = cv.getContext('2d', { willReadFrequently: true }); x.font = '30px sans-serif'; x.textBaseline = 'top';
  const bild = z => { x.clearRect(0, 0, 40, 40); x.fillText(z, 0, 2); return x.getImageData(0, 0, 40, 40).data.join(); }, leer = bild('\u{1FBFF}');
  if (['🪙', '🫡'].some(z => bild(z) === leer)) for (const [f, w] of [['Nunito Sans', '400'], ['Nunito Sans', '600'], ['Nunito Sans', '800'], ['Fredoka', '600'], ['Fredoka', '700']]) { const s = new FontFace(f, 'url(fonts/emoji-neu.woff2)', { weight: w, unicodeRange: 'U+1F971,U+1F977,U+1F978,U+1F9A5,U+1F9A6,U+1F9AC,U+1F9BE,U+1F9CA,U+1F9CB,U+1F9CC,U+1FA82,U+1FA90,U+1FA95,U+1FA96,U+1FA97,U+1FA99,U+1FA9C,U+1FA9E,U+1FAA2,U+1FAE1,U+1FAE7,U+1FAF4' }); document.fonts.add(s); s.load().catch(() => {}); }
} catch (_) { /* dann bleibt es bei den Zeichen des Handys */ }
