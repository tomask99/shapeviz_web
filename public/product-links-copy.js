const coupon = document.querySelector('.links-coupon');
const button = coupon.querySelector('.links-coupon-copy');
const code = button.querySelector('strong');
const hint = button.querySelector('small');
const status = coupon.querySelector('[role="status"]');
let resetHint;

button.addEventListener('click', async () => {
  clearTimeout(resetHint);
  try {
    await navigator.clipboard.writeText(code.textContent);
    hint.textContent = 'Copied';
    status.textContent = 'Coupon code copied.';
    resetHint = setTimeout(() => {
      hint.textContent = 'Click to copy';
      status.textContent = '';
    }, 2000);
  } catch {
    window.getSelection()?.selectAllChildren(code);
    hint.textContent = 'Copy code manually';
    status.textContent = 'Automatic copying is unavailable. Copy the coupon code manually.';
  }
});
