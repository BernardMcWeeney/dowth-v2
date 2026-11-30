import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';

const MAX_BODY_BYTES = 64 * 1024;
const EMAIL_PATTERN = /^[^\s@,<>;]+@[^\s@,<>;]+\.[^\s@,<>;]+$/;

function redirect(status: 'sent' | 'invalid' | 'retry' | 'limited') {
  return new Response(null, {
    status: 303,
    headers: { Location: `/about/?message=${status}#contact`, 'Cache-Control': 'no-store' },
  });
}

async function readForm(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let size = 0;
  let body = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) return new URLSearchParams(body + decoder.decode());
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    body += decoder.decode(value, { stream: true });
  }
}

export const POST: APIRoute = async ({ request, url }) => {
  if (request.headers.get('Origin') !== url.origin) return new Response(null, { status: 403 });
  const contentType = request.headers.get('Content-Type')?.split(';', 1)[0];
  if (contentType !== 'application/x-www-form-urlencoded') return new Response(null, { status: 415 });

  if (Number(request.headers.get('Content-Length')) > MAX_BODY_BYTES) return redirect('invalid');
  const form = await readForm(request);
  if (!form) return redirect('invalid');
  if (form.get('website')) return redirect('sent');

  const name = form.get('name')?.trim() ?? '';
  const email = form.get('email')?.trim() ?? '';
  const message = form.get('message')?.trim() ?? '';
  if (!name || name.length > 100 || email.length > 254 || !EMAIL_PATTERN.test(email) || !message || message.length > 4000) {
    return redirect('invalid');
  }

  const key = request.headers.get('CF-Connecting-IP') ?? 'local';
  try {
    const { success } = await env.ENQUIRY_RATE_LIMIT.limit({ key });
    if (!success) return redirect('limited');
    await env.EMAIL.send({
      from: { email: 'cms@notify.dowth.ie', name: 'Dowth.ie' },
      to: env.ENQUIRY_TO,
      replyTo: email,
      subject: 'New enquiry from Dowth.ie',
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
    });
    return redirect('sent');
  } catch (error) {
    console.error('Dowth enquiry delivery failed', { name: error instanceof Error ? error.name : 'UnknownError' });
    return redirect('retry');
  }
};
