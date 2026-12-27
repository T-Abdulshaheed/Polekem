(function () {
  const panel = document.getElementById('panel-teacher-tools');
  if (!panel) return;
  const KEY = 'pk-daily-plans';
  const head = [['school','قوتابخانە'],['teacher','مامۆستا'],['subject','بابەت'],['klass','پۆل'],['date','بەروار','date'],['title','ناونیشانی وانە']];
  const body = [['goals','ئامانجەکان (قوتابی دەتوانێت ...)'],['tools','کەرەستەکان']];
  const steps = [['intro','دەستپێک',5],['teach','پێشکەشکردن',15],['practice','ڕاهێنان',15],['assess','هەڵسەنگاندن',7],['home','ئەرکی ماڵەوە',3]];
  const input = (k, l, t) => `<label><span>${l}</span><input name="${k}" type="${t || 'text'}"></label>`;
  const area = (k, l) => `<label class="wide"><span>${l}</span><textarea name="${k}" rows="2"></textarea></label>`;
  const box = document.createElement('form');
  box.id = 'pk-plan';
  box.className = 'hidden';
  box.innerHTML = `<h3>پلانی وانەی ڕۆژانە</h3><div class="grid-plan">${head.map(f => input(...f)).join('')}${body.map(f => area(...f)).join('')}
    ${steps.map(([k, l, m]) => `<div class="step wide">${area(k, l)}<label><span>خولەک</span><input name="${k}_m" type="number" min="0" value="${m}"></label></div>`).join('')}</div>
    <p><span>کۆی کات (خولەک):</span> <b id="pk-total"></b></p>
    <div class="actions"><button type="button" data-a="save">پاشەکەوتکردن</button><button type="button" data-a="print">چاپکردن / PDF</button><button type="button" data-a="new">پلانی نوێ</button><select aria-label="پلانە پاشەکەوتکراوەکان"></select></div>`;
  panel.prepend(box);
  const list = box.querySelector('select');
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const data = () => Object.fromEntries(new FormData(box));
  const total = () => box.querySelector('#pk-total').textContent = steps.reduce((n, [k]) => n + (+box.elements[k + '_m'].value || 0), 0);
  const refresh = () => {
    list.replaceChildren(new Option('پلانە پاشەکەوتکراوەکان', ''), ...Object.keys(read()).map(k => new Option(k, k)));
  };
  const actions = {
    save() {
      const d = data(), all = read();
      all[[d.date, d.klass, d.title].filter(Boolean).join(' - ') || 'پلان'] = d;
      try { localStorage.setItem(KEY, JSON.stringify(all)); showToast('پلانەکە پاشەکەوتکرا ✓'); } catch (e) { showToast('پاشەکەوت نەکرا'); }
      refresh();
    },
    new() { box.reset(); total(); },
    print() {
      const d = data();
      const sheet = document.createElement('div');
      sheet.id = 'pk-print';
      const add = (tag, text) => { const e = document.createElement(tag); e.textContent = text; sheet.appendChild(e); };
      add('h1', 'پلانی وانەی ڕۆژانە');
      [...head, ...body, ...steps].forEach(([k, l]) => {
        const isStep = d[k + '_m'] !== undefined;
        add('h4', isStep ? `${l} (${d[k + '_m']} خولەک)` : l);
        add('p', d[k] || ' ');
      });
      document.body.appendChild(sheet);
      document.body.classList.add('pk-printing');
      window.addEventListener('afterprint', () => { sheet.remove(); document.body.classList.remove('pk-printing'); }, { once: true });
      window.print();
    }
  };
  box.addEventListener('submit', e => e.preventDefault());
  box.addEventListener('input', total);
  box.addEventListener('click', e => { const a = e.target.dataset.a; if (a) actions[a](); });
  list.onchange = () => {
    const d = read()[list.value];
    if (d) Object.entries(d).forEach(([k, v]) => { if (box.elements[k]) box.elements[k].value = v; });
    total();
  };
  window.openDailyPlan = () => { box.classList.remove('hidden'); refresh(); total(); box.scrollIntoView({ behavior: 'smooth' }); };
})();
