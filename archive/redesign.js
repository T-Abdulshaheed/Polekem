(function () {
  const items = [
    ['home', 'سەرەکی', 'M4 11l8-7 8 7v9H4z'],
    ['wheel', 'لە وانەدا', 'M8 5l11 7-11 7z'],
    ['teacher-tools', 'ئامادەکاری', 'M4 20h4L19 9l-4-4L4 16z'],
    ['points', 'بەدواداچوون', 'M5 20V10M12 20V4M19 20v-7'],
    ['profile', 'پڕۆفایل', 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-8 15-8 16 0']
  ];
  const rail = document.createElement('nav');
  rail.id = 'pk-rail';
  rail.setAttribute('aria-label', 'بەشەکان');
  items.forEach(([tab, label, d]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.pk = tab;
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg><span>${label}</span>`;
    b.onclick = () => {
      if (typeof playUiClick === 'function') playUiClick('tab');
      tab === 'profile' ? openProfileModal() : switchTab(tab);
    };
    rail.appendChild(b);
  });
  document.body.appendChild(rail);

  const groups = { roster: 'points', groups: 'wheel', timer: 'wheel', noise: 'wheel', arena: 'wheel', star: 'points' };
  function mark() {
    const id = document.querySelector('.tab-panel.active')?.id.replace('panel-', '');
    rail.querySelectorAll('button').forEach(b => {
      b.dataset.pk === (groups[id] || id) ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
    });
  }
  const watcher = new MutationObserver(mark);
  document.querySelectorAll('.tab-panel').forEach(p => watcher.observe(p, { attributes: true, attributeFilter: ['class'] }));
  mark();
})();
