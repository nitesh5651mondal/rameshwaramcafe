const fs = require("fs");
const path = require("path");

const ORDERS_FILE = path.join("/tmp", "rameshwaram-orders.json");

function readOrders() {
  try {
    return fs.existsSync(ORDERS_FILE) ? JSON.parse(fs.readFileSync(ORDERS_FILE, "utf8")) : [];
  } catch {
    return [];
  }
}

function writeOrders(orders) {
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));
}

module.exports = async function handler(req, res) {
  try {
    if (req.method === "GET") {
      return res.status(200).json({ ok: true, orders: readOrders() });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
      const orderId = `KOT-${Math.floor(1000 + Math.random() * 9000)}`;
      const ticket = {
        orderId,
        status: "New",
        items: body.items || [],
        total: body.total || 0,
        createdAt: new Date().toISOString()
      };
      const orders = readOrders();
      orders.unshift(ticket);
      writeOrders(orders);
      return res.status(200).json({ ok: true, ticket });
    }

    if (req.method === "PATCH") {
      const id = decodeURIComponent((req.url || "").split("/api/orders/")[1] || "").split("?")[0];
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
      const orders = readOrders().map((o) => (o.orderId === id ? { ...o, ...body } : o));
      writeOrders(orders);
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ ok: false, error: "Method not allowed" });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
};
