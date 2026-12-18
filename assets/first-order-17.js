(() => {
  'use strict';
  const box = document.getElementById('first-order');
  if (!box) return;
  const field = key => box.querySelector('#plan-' + key);
  const names = {
    lipgloss: ['lip gloss packaging', 'first-run'],
    lipstick: ['lipstick quantities', 'shade-check'],
    foundation: ['foundation quantities', 'shade-plan']
  };
  const fmt = n => n.toLocaleString('en-US');
  function check() {
    const key = field('kind').value;
    const [label, anchor] = names[key];
    const result = field('result');
    const link = field('link');
    link.textContent = 'Check ' + label + ' →';
    link.href = '/products/' + key + '/#' + anchor;
    const total = Number(field('total').value);
    const count = Number(field('count').value);
    if (!Number.isInteger(total) || total < 1 || total > 9999999 ||
        !Number.isInteger(count) || count < 1 || count > 24 || total < count) {
      result.textContent = 'Use whole numbers: 1–24 colours and at least one unit per colour, up to 9,999,999 units.';
      return;
    }
    const minimum = 1000 * count;
    if (key === 'lipgloss' && count > 1) {
      const status = total < 1000
        ? 'This total is ' + fmt(1000 - total) + ' below the starting quantity, even for one tint.'
        : 'The total reaches 1,000, but the tint split needs confirmation.';
      result.textContent = status + ' If each tint requires 1,000 fills, ' + count + ' tints need ' +
        fmt(minimum) + ' units. Check printed tubes separately.';
      return;
    }
    const unit = key === 'lipgloss' ? 'tint' : 'shade';
    const note = total < minimum
      ? 'Add ' + fmt(minimum - total) + ' units to meet the starting quantity.'
      : 'This total works if every ' + unit + ' has at least 1,000 units.';
    result.textContent = count + ' ' + unit + (count > 1 ? 's' : '') + ' × 1,000 = ' +
      fmt(minimum) + ' finished units minimum. ' + note + ' Confirm packaging separately.';
  }
  box.addEventListener('input', check);
  box.addEventListener('change', check);
  check();
})();
