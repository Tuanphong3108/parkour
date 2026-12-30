// Đổi giao diện: ở Minecraft bấm một lần là đổi (như nút xoay vòng), ở M3E / WinUI 3 bấm thì hiện hộp chọn
(() => {
  const NAMES = { mc: 'Minecraft', m3: 'Material 3', winui: 'WinUI 3' };
  const root = document.documentElement;
  const $ = id => document.getElementById(id);
  const btn = $('uiBtn'), dialog = $('uiMenu'), form = $('uiForm');
  const sliders = [...document.querySelectorAll('#menu input[type="range"]')];
  const load = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, v) => { try { localStorage.setItem(key, v); } catch {} };

  function apply(ui) {
    root.dataset.ui = ui;
    save('tra-chuot-ui', ui);
    if (ui !== 'mc') save('tra-chuot-ui-modern', ui);
    const lbl = btn.querySelector('.btn-lbl > span') || btn;
    lbl.textContent = `Giao diện: ${NAMES[ui]}${ui === 'mc' ? '' : '...'}`;
    window.syncMarquee?.();
  }
  const fill = el => el.style.setProperty('--p', `${el.value}%`);

  btn.addEventListener('click', () => {
    if (root.dataset.ui === 'mc') return apply(load('tra-chuot-ui-modern') === 'winui' ? 'winui' : 'm3');
    form.elements.ui.value = root.dataset.ui;
    dialog.showModal();
  });
  form.addEventListener('submit', e => { if (e.submitter?.id === 'uiOk') apply(form.elements.ui.value); });
  // không cho phím trong hộp thoại lọt xuống game
  dialog.addEventListener('keydown', e => e.stopPropagation());
  sliders.forEach(s => s.addEventListener('input', () => fill(s)));

  // Hộp thoại mở sau sẽ nằm trên con trỏ giả, nên đưa con trỏ lên trên cùng lại
  const ghost = $('ghost');
  const raise = new MutationObserver(list => {
    if (!list.some(m => m.target.open) || !ghost.matches(':popover-open')) return;
    ghost.hidePopover();
    ghost.showPopover();
  });
  document.querySelectorAll('dialog').forEach(d => raise.observe(d, { attributeFilter: ['open'] }));

  apply(NAMES[root.dataset.ui] ? root.dataset.ui : 'mc');
  sliders.forEach(fill);
})();
