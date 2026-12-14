const reply = (status, error) => Response.json(error ? { error } : { ok: true }, { status });

export async function onRequestPost({ request, env }) {
  if (Number(request.headers.get("content-length")) > 4096) return reply(413, "Nội dung quá dài.");
  let body;
  try { body = await request.json(); } catch { return reply(400, "Dữ liệu không hợp lệ."); }
  const clean = (v, max) => String(v ?? "").trim().slice(0, max);
  if (body?.website) return reply(200); // bẫy bot
  const name = clean(body?.name, 80), phone = clean(body?.phone, 20).replace(/[\s.-]/g, "");
  if (!name || !/^\+?\d{9,12}$/.test(phone)) return reply(400, "Vui lòng nhập họ tên và số điện thoại hợp lệ.");
  await env.DB.prepare("INSERT INTO leads (name, phone, course, note) VALUES (?, ?, ?, ?)")
    .bind(name, phone, clean(body.course, 80), clean(body.note, 500)).run();
  return reply(200);
}
