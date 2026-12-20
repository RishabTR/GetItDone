const form = document.querySelector('#enquiry-form');
const existingFields = document.querySelector('#existing-fields');
const typeInputs = document.querySelectorAll('input[name="project_type"]');
const status = document.querySelector('#form-status');

function toggleExistingFields() {
  const existing = document.querySelector('input[name="project_type"]:checked')?.value === 'Existing project';
  existingFields.hidden = !existing;
  existingFields.querySelectorAll('input, textarea').forEach((field) => {
    field.disabled = !existing;
  });
}

typeInputs.forEach((input) => input.addEventListener('change', toggleExistingFields));
toggleExistingFields();

form.addEventListener('submit', (event) => {
  const attachment = form.querySelector('input[type="file"]');
  if (attachment.files[0] && attachment.files[0].size > 10 * 1024 * 1024) {
    event.preventDefault();
    status.textContent = 'That attachment is over 10 MB. Please choose a smaller file.';
    attachment.focus();
    return;
  }
  status.textContent = 'Opening the secure submission…';
});
