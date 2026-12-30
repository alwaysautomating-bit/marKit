A headline of two to four short sentences, one sentence per line. The type shrinks until the longest line fits; a sentence never wraps onto a second line. Rule: [BD-TYPE-002](../../decisions/BD-TYPE-002.md).

```html
<p class="lines" data-fit data-max="96">
  <span>Rooted in science.</span>
  <span>Designed for the human.</span>
  <span>Built for the work.</span>
</p>
```

- Each sentence is its own `<span>`. The bundle sets them to `display:block; white-space:nowrap`.
- `data-max` is the largest size in px. The fit script starts there and scales down to the width of the container, so the longest sentence sets the size for all of them.
- Works in either register: editorial (Instrument Serif, sentence case) or declarative (`.dp`, Anybody Black, uppercase).
- Canva and other tools: one text box per line, or hard returns between sentences, then reduce the size until the longest line fits. Don't let the box wrap.

Fit script (inline it in the page, after the markup):

```js
document.querySelectorAll('[data-fit]').forEach((el) => {
  const max = +el.dataset.max || 96;
  el.style.fontSize = max + 'px';
  const widest = Math.max(...[...el.children].map((s) => s.scrollWidth));
  const room = el.clientWidth;
  if (widest > room) el.style.fontSize = Math.floor(max * room / widest) + 'px';
});
```

Run it again after web fonts load (`document.fonts.ready.then(...)`) so the measurement uses the real face.
