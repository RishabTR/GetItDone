const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/enquiry') {
      if (request.method !== 'POST') {
        return new Response('Method not allowed', { status: 405 });
      }
      return handleEnquiry(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};

async function handleEnquiry(request, env) {
  const form = await request.formData();

  // Quiet honeypot for basic bot submissions.
  if (String(form.get('website') || '').trim()) {
    return json({ ok: true });
  }

  const name = text(form, 'name');
  const email = text(form, 'email');
  const projectDomain = text(form, 'project_domain');
  const projectType = text(form, 'project_type');
  const ideaDescription = text(form, 'idea_description');
  const designDocument = text(form, 'design_document');
  const developmentProgress = text(form, 'development_progress');

  if (!name || !email || !projectDomain || !ideaDescription) {
    return json({ error: 'Please complete the required fields.' }, 400);
  }

  if (!isValidEmail(email)) {
    return json({ error: 'Please enter a valid email address.' }, 400);
  }

  const missingVariables = ['RESEND_API_KEY', 'CONTACT_EMAIL', 'EMAIL_FROM'].filter((key) => !env[key]);
  if (missingVariables.length) {
    console.error('email_delivery_not_configured', { missingVariables });
    return json({ error: 'Email delivery is not configured yet.' }, 500);
  }

  const attachments = [];
  const attachment = form.get('attachment');
  if (attachment && typeof attachment.arrayBuffer === 'function' && attachment.size > 0) {
    if (attachment.size > MAX_ATTACHMENT_BYTES) {
      return json({ error: 'The attachment is too large.' }, 413);
    }
    attachments.push({
      filename: attachment.name || 'design-document',
      content: await toBase64(await attachment.arrayBuffer()),
    });
  }

  let response;
  try {
    response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: [env.CONTACT_EMAIL],
        reply_to: email,
        subject: `GetItDone enquiry: ${projectDomain}`,
        html: buildEmail({ name, email, projectDomain, projectType, ideaDescription, designDocument, developmentProgress }),
        attachments,
      }),
    });
  } catch (error) {
    console.error('resend_request_failed', { message: error instanceof Error ? error.message : String(error) });
    return json({ error: 'The email provider could not be reached. Please try again shortly.' }, 502);
  }

  if (!response.ok) {
    const providerMessage = await response.text();
    console.error('resend_rejected_message', { status: response.status, message: providerMessage.slice(0, 500) });
    return json({ error: 'The email provider rejected the message. Check the verified sender configuration.' }, 502);
  }

  return json({ ok: true });
}

function text(form, key) {
  return String(form.get(key) || '').trim();
}

function isValidEmail(value) {
  return value.length <= 254 && EMAIL_PATTERN.test(value);
}

function escapeHtml(value) {
  return value.replace(/[&<>'"]/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
  }[character]));
}

function row(label, value) {
  return `<tr><td style="padding:8px 12px 8px 0;color:#667085;vertical-align:top"><strong>${label}</strong></td><td style="padding:8px 0;white-space:pre-wrap">${escapeHtml(value || '—')}</td></tr>`;
}

function buildEmail(data) {
  return `<div style="font-family:Arial,sans-serif;color:#101828"><h2>New GetItDone enquiry</h2><table>${row('Name', data.name)}${row('Reply email', data.email)}${row('Project domain', data.projectDomain)}${row('Project type', data.projectType)}${row('Idea / problem', data.ideaDescription)}${row('Design document', data.designDocument)}${row('Development progress', data.developmentProgress)}</table></div>`;
}

async function toBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }
  return btoa(binary);
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
  });
}
