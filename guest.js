/* A guest's own card. Links end in #for-Name-Of-Guest-2, where 2 is how many people the card admits. */
const Guest = (() => {
  const read = () => { const m = /^#for-([A-Za-z0-9-]+)-(\d{1,2})$/.exec(location.hash); return m ? { name: m[1].replace(/-/g, ' '), admits: Math.max(1, Math.min(20, +m[2])) } : null; };
  const words = n => ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] || String(n);
  const slug = (name, n) => '#for-' + name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + n;
  // the small tool the hosts use to make each link
  function tool(page, onChange) {
    const f = document.getElementById('maker'), out = document.getElementById('made'), box = document.getElementById('link'), say = document.getElementById('copied');
    f.addEventListener('submit', e => {
      e.preventDefault(); const name = document.getElementById('gname').value.trim(), n = Math.max(1, Math.min(20, +document.getElementById('gnum').value || 1)); say.textContent = '';
      const s = slug(name, n); if (!/^#for-[A-Za-z0-9]/.test(s) || s === '#for--' + n) { say.textContent = 'Write the guest’s name first.'; return; }
      box.value = (page || location.href.split('#')[0]) + s; out.hidden = false; try { history.replaceState(null, '', s); } catch (_) { location.hash = s; } onChange(read());
      box.select(); if (navigator.clipboard) navigator.clipboard.writeText(box.value).then(() => { say.textContent = 'Copied. Paste it into WhatsApp. The card above now carries this guest’s name.'; }, () => { say.textContent = 'Press and hold the link to copy it. The card above now carries this guest’s name.'; });
    });
    addEventListener('hashchange', () => onChange(read())); onChange(read());
  }
  return { read, words, tool };
})();
