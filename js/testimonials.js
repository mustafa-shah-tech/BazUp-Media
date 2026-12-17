/* Render only explicitly approved customer feedback. Approval is recorded
   by the site maintainer after checking the authentic feedback and consent. */
(function () {
  'use strict';

  const section = document.getElementById('client-testimonials');
  const list = document.getElementById('testimonial-list');
  const data = document.getElementById('testimonial-data');
  if (!section || !list || !data) return;

  let entries;
  try {
    entries = JSON.parse(data.textContent);
  } catch (_) {
    return;
  }
  if (!Array.isArray(entries)) return;

  const text = value => typeof value === 'string' ? value.trim() : '';
  const fragment = document.createDocumentFragment();
  let rendered = 0;

  for (const entry of entries) {
    if (!entry || entry.approved !== true) continue;
    const quote = text(entry.quote);
    const attribution = text(entry.attribution);
    const context = text(entry.context);
    if (!quote || !attribution) continue;

    const card = document.createElement('figure');
    card.className = 'testimonial-card';
    const blockquote = document.createElement('blockquote');
    const paragraph = document.createElement('p');
    paragraph.textContent = quote;
    blockquote.appendChild(paragraph);
    const caption = document.createElement('figcaption');
    const name = document.createElement('strong');
    name.textContent = attribution;
    caption.appendChild(name);
    if (context) {
      const detail = document.createElement('span');
      detail.textContent = context;
      caption.appendChild(detail);
    }
    card.append(blockquote, caption);
    fragment.appendChild(card);
    rendered++;
  }

  // Fail closed on empty or malformed data, including when JavaScript is disabled.
  if (rendered) {
    list.appendChild(fragment);
    section.hidden = false;
  }
})();
