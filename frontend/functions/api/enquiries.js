const RECIPIENT = 'vishnuchauhann911@gmail.com';
const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
});

export async function handleEnquiry(request, env, send = fetch) {
  if (request.method !== 'POST') return json({ ok: false, error: 'Method not allowed.' }, 405);
  let data;
  try {
    const body = await request.text();
    if (body.length > 40000) return json({ ok: false, error: 'Submission is too large.' }, 413);
    data = JSON.parse(body);
  } catch {
    return json({ ok: false, error: 'Invalid submission.' }, 400);
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return json({ ok: false, error: 'Invalid submission.' }, 400);
  if (data._honey) return json({ ok: true });
  const email = String(data.Candidate_Email || data.Email || '').trim();
  const name = String(data.Candidate_Name || data.Contact_Person || data.Name || '').trim();
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !data.Privacy_Consent) {
    return json({ ok: false, error: 'Name, valid email and consent are required.' }, 400);
  }
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) {
    return json({ ok: false, error: 'Email delivery is not configured.' }, 503);
  }
  const reference = String(data.Reference_ID || '').slice(0, 80);
  const category = String(data.Enquiry_Category || (data.Candidate_Name ? 'Candidate Application' : 'Business Enquiry')).slice(0, 80);
  const fields = Object.entries(data)
    .filter(([key, value]) => /^[A-Za-z][A-Za-z_0-9]{0,79}$/.test(key) && !key.startsWith('_') && typeof value === 'string' && value.trim())
    .map(([key, value]) => key.replaceAll('_', ' ') + ': ' + value.slice(0, 5000));
  try {
    const response = await send('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.EMAIL_FROM, to: [RECIPIENT], reply_to: email,
        subject: 'Vypax ' + category.replace(/[\r\n]/g, ' ') + (reference ? ' [' + reference.replace(/[\r\n]/g, ' ') + ']' : ''),
        text: fields.join('\n\n')
      })
    });
    if (!response.ok) {
      console.error('Enquiry provider rejected request', response.status);
      return json({ ok: false, error: 'Email delivery is currently unavailable.' }, 502);
    }
    const result = await response.json();
    if (!result.id) return json({ ok: false, error: 'Email delivery could not be confirmed.' }, 502);
    return json({ ok: true, reference });
  } catch {
    return json({ ok: false, error: 'Email delivery could not be confirmed.' }, 502);
  }
}

export const onRequest = ({ request, env }) => handleEnquiry(request, env);
