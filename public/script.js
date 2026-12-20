const form = document.querySelector('#enquiry-form');
const existingFields = document.querySelector('#existing-fields');
const typeInputs = document.querySelectorAll('input[name="project_type"]');
const status = document.querySelector('#form-status');
const submitButton = form.querySelector('button[type="submit"]');
const successOverlay = document.querySelector('#success-overlay');
const successClose = document.querySelector('#success-close');

function toggleExistingFields() {
  const existing = document.querySelector('input[name="project_type"]:checked')?.value === 'Existing project';
  existingFields.hidden = !existing;
  existingFields.querySelectorAll('input, textarea').forEach((field) => {
    field.disabled = !existing;
  });
}

typeInputs.forEach((input) => input.addEventListener('change', toggleExistingFields));
toggleExistingFields();

function closeSuccessMessage() {
  document.body.classList.remove('success-state');
  successOverlay.setAttribute('aria-hidden', 'true');
}

successClose.addEventListener('click', closeSuccessMessage);

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const attachment = form.querySelector('input[type="file"]');
  if (attachment.files[0] && attachment.files[0].size > 10 * 1024 * 1024) {
    status.textContent = 'That attachment is over 10 MB. Please choose a smaller file.';
    attachment.focus();
    return;
  }
  submitButton.disabled = true;
  status.textContent = 'Sending your enquiry securely…';
  try {
    const response = await fetch(form.action, { method: 'POST', body: new FormData(form) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || 'The enquiry could not be sent.');
    form.reset();
    toggleExistingFields();
    status.textContent = 'Thanks — your idea is on its way.';
    successOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('success-state');
    window.setTimeout(() => successClose.focus(), 1450);
  } catch (error) {
    status.textContent = error.message || 'The enquiry could not be sent right now. Please try again in a moment.';
  } finally {
    submitButton.disabled = false;
  }
});
