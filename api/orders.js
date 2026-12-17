const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;

function sbHeaders() {
  return {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    "Content-Type": "application/json"
  };
}

module.exports = async function handler(req, res) {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    return res.status(500).json({ ok: false, error: "Missing SUPABASE_URL or SUPABASE_KEY" });
  }

  try {
    if (req.method === "GET") {
      const r = await fetch(`${SUPABASE_URL}/rest/v1/orders?select=*&order=created_at.desc`, {
        headers: sbHeaders()
      });
      const rows = await r.json();
      const orders = (Array.isArray(rows) ? rows : []).map((row) => ({
        orderId: row.order_id,
        status: row.status,
        items: row.items,
        total: row.total,
        createdAt: row.created_at
      }));
      return res.status(200).json({ ok: true, orders });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
      const orderId = `KOT-${Math.floor(1000 + Math.random() * 9000)}`;
      const payload = {
        order_id: orderId,
        status: "New",
        items: body.items || [],
        total: body.total || 0
      };
      const r = await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
        method: "POST",
        headers: sbHeaders(),
        body: JSON.stringify(payload)
      });
      if (!r.ok) {
        const errText = await r.text();
        return res.status(r.status).json({ ok: false, error: errText });
      }
      return res.status(200).json({
        ok: true,
        ticket: { orderId, status: "New", items: payload.items, total: payload.total, createdAt: new Date().toISOString() }
      });
    }

    if (req.method === "PATCH") {
      const id = decodeURIComponent((req.url || "").split("/api/orders/")[1] || "").split("?")[0];
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
      await fetch(`${SUPABASE_URL}/rest/v1/orders?order_id=eq.${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: sbHeaders(),
        body: JSON.stringify({ status: body.status || "Ready" })
      });
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ ok: false, error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
};
