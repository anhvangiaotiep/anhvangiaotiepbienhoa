async function allowed(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const hash = (s) => crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  const [a, b] = await Promise.all([
    hash(request.headers.get("authorization") ?? ""),
    hash(`Bearer ${encodeURIComponent(env.ADMIN_PASSWORD)}`),
  ]);
  return crypto.subtle.timingSafeEqual(a, b);
}

export async function onRequestGet({ request, env }) {
  if (!(await allowed(request, env))) return new Response("Unauthorized", { status: 401 });
  const { results } = await env.DB.prepare("SELECT * FROM leads ORDER BY id DESC LIMIT 200").all();
  return Response.json(results, { headers: { "cache-control": "no-store" } });
}
