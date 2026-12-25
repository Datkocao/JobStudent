// Cloudflare Worker tra mã số thuế. Chỉ admin của app gọi được.
// Khóa CASSO_APP_ID, CASSO_APP_SECRET đặt bằng `wrangler secret put`, không ghi vào code.
const PROJECT = 'jobstudent-9574b';
const CASSO = 'https://openapi.casso.vn';
const ORIGINS = [
  'http://localhost:4200',
  'http://localhost:5000',
  `https://${PROJECT}.web.app`,
  `https://${PROJECT}.firebaseapp.com`,
];

let cached = { token: '', expires: 0 };

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') ?? '';
    const cors = {
      'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[2],
      'Access-Control-Allow-Headers': 'Authorization',
      Vary: 'Origin',
    };
    const reply = (status, body) => Response.json(body, { status, headers: cors });
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });

    try {
      if (!(await isAdmin(request.headers.get('Authorization') ?? ''))) {
        return reply(403, { error: 'forbidden' });
      }
      const taxCode = new URL(request.url).searchParams.get('taxCode') ?? '';
      if (!/^(\d{10}(-\d{3})?|\d{12})$/.test(taxCode)) return reply(400, { error: 'bad_request' });

      const kind = taxCode.length === 12 ? 'household' : 'business';
      const response = await fetch(`${CASSO}/idkit/v1/${kind}/${taxCode}`, {
        headers: { Authorization: `Bearer ${await cassoToken(env)}` },
      });
      const body = await response.json();
      if (!response.ok) return reply(response.status, { error: 'lookup_failed' });
      const info = body.business ?? body.household ?? body.data?.business ?? body.data ?? body;
      return reply(200, {
        name: info.name ?? '',
        address: info.address ?? '',
        status: info.status ?? '',
      });
    } catch (error) {
      console.error(error);
      return reply(502, { error: 'upstream_unavailable' });
    }
  },
};

/** Firestore tự kiểm tra chữ ký token; rules chỉ cho đọc admins/{uid} của chính mình. */
async function isAdmin(authorization) {
  const part = authorization.replace('Bearer ', '').split('.')[1];
  if (!part) return false;
  const uid = JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/'))).user_id;
  if (!/^[A-Za-z0-9]+$/.test(uid ?? '')) return false;
  const response = await fetch(
    `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/admins/${uid}`,
    { headers: { Authorization: authorization } },
  );
  return response.ok;
}

async function cassoToken(env) {
  if (Date.now() < cached.expires) return cached.token;
  const response = await fetch(`${CASSO}/oauth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ app_id: env.CASSO_APP_ID, app_secret: env.CASSO_APP_SECRET }),
  });
  const body = await response.json();
  if (!response.ok || !body.access_token) throw new Error(`token ${response.status}`);
  cached = { token: body.access_token, expires: Date.now() + 10 * 60 * 1000 };
  return cached.token;
}
