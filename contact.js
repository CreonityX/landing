const inquiryForm = document.querySelector('.contact-form');
const inquiryButton = inquiryForm.querySelector('button[type="submit"]');
const inquiryStatus = inquiryForm.querySelector('.contact-status');
const inquiryFallback = inquiryForm.querySelector('.contact-fallback');

function offerEmailFallback() {
  const fields = new FormData(inquiryForm);
  const subject = `Creonity inquiry — ${fields.get('type') || 'general'}`;
  const body = [
    `Name or brand: ${fields.get('name') || ''}`,
    `Email: ${fields.get('email') || ''}`,
    `Instagram: ${fields.get('instagram') || 'Not provided'}`,
    '',
    fields.get('details') || '',
  ].join('\n');
  inquiryFallback.href = `mailto:connect@creonity.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  inquiryFallback.hidden = false;
}

inquiryForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (inquiryButton.disabled) return;

  const body = new URLSearchParams(new FormData(inquiryForm));
  inquiryButton.disabled = true;
  inquiryFallback.hidden = true;
  inquiryStatus.textContent = 'Sending your inquiry…';

  try {
    const response = await fetch(inquiryForm.action, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body,
      signal: AbortSignal.timeout(20_000),
    });
    const result = await response.json();

    if (!response.ok || !result.ok) {
      inquiryStatus.textContent = result.message || 'We couldn’t send your inquiry. Try again or email us directly.';
      if (response.status >= 500) offerEmailFallback();
      return;
    }

    inquiryForm.reset();
    inquiryStatus.textContent = 'Thanks. Your inquiry was sent. We’ll reply by email.';
  } catch {
    inquiryStatus.textContent = 'We couldn’t confirm your inquiry was sent. Try again or email us directly.';
    offerEmailFallback();
  } finally {
    inquiryButton.disabled = false;
  }
});
