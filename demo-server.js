const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

const PORT = process.env.DEMO_PORT || 3001;
const ROOT = __dirname;

// Load .env if present
const ENV_FILE = path.join(ROOT, ".env");
if (fs.existsSync(ENV_FILE)) {
  fs.readFileSync(ENV_FILE, "utf8")
    .split(/\r?\n/)
    .forEach((line) => {
      const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
    });
}
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;
const sbHeaders = () => ({
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  "Content-Type": "application/json"
});
const ARTIFACT_IMG_DIR =
  "C:\\Users\\monda\\.gemini\\antigravity\\brain\\13370886-642a-493c-b1d4-c832b53403f0";

const USER_UPLOAD_DIR =
  "C:\\Users\\monda\\.gemini\\antigravity\\brain\\13370886-642a-493c-b1d4-c832b53403f0\\.user_uploaded";

const MENU_PAGE_FILES = {
  "page-1.jpg": "media_1797482203109_505fd9dd.jpg",
  "page-2.jpg": "media_1797482203137_6ad94071.jpg",
  "page-3.jpg": "media_1797482203140_0abf8eac.jpg",
  "page-4.jpg": "media_1797482203150_8e59004c.jpg",
  "page-5.jpg": "media_1797482203158_9ec8b03f.jpg",
  "page-6.jpg": "media_1797482203166_cde95c1d.jpg",
  "page-7.jpg": "media_1797482203174_70985688.jpg",
  "page-8.jpg": "media_1797482203179_6a9b321c.jpg",
  "page-9.jpg": "media_1797482203188_6f965e3d.jpg",
  "page-10.jpg": "media_1797482203196_b03ce7fc.jpg",
  "page-11.jpg": "media_1797482203205_7798074e.jpg",
  "page-12.jpg": "media_1797482203236_607f3d48.jpg",
  "page-13.jpg": "media_1797482203245_9b0957df.jpg",
  "page-14.jpg": "media_1797482203260_a4c67143.jpg"
};

const ASSET_FALLBACKS = {
  "hero-dosa.jpg": "hero_dosa_1797440122681.jpg",
  "ghee-podi-idli.jpg": "ghee_podi_idli_1797440226359.jpg",
  "filter-coffee.jpg": "filter_coffee_1797440145559.jpg",
  "south-indian-feast.jpg": "south_indian_feast_1797440144567.jpg",
  "founder-kitchen.jpg": "founder_kitchen_1797440119212.jpg",
  "dosa-coffee-duo.jpg": "ghee_roast_dosa_filter_coffee_1797447118882.jpg",
  "plain-steamed-idli.jpg": "plain_steamed_idli_editorial_1797447118960.jpg",
  "thatte-idli.jpg": "karnataka_thatte_idli_1797447138451.jpg",
  "uttapam.jpg": "onion_tomato_uttapam_editorial_1797447223925.jpg",
  "chow-chow-bath.jpg": "chow_chow_bath_editorial_1797447115412.jpg",
  "curd-vada.jpg": "south_indian_curd_vada_1797447232057.jpg",
  "masala-chai.jpg": "masala_chai_medu_vada_editorial_1797447232216.jpg",
  "cafe-beverages.jpg": "south_indian_cafe_beverages_1797447226805.jpg"
};

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml"
};

const PAGE_ROUTES = {
  "/": "index.html",
  "/recipes": "recipes.html",
  "/recipe": "recipe.html",
  "/videos": "videos.html",
  "/menu": "menu.html",
  "/cookbook": "cookbook.html",
  "/book": "book.html",
  "/cart": "cart.html",
  "/privacy": "privacy.html",
  "/owner": "owner.html",
  "/kitchen": "owner.html"
};

const ORDERS_FILE = path.join(ROOT, "demo-orders.json");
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

function serveHtmlWithDemoTheme(res, filePath) {
  fs.readFile(filePath, "utf8", (err, html) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }
    const injected = html
      .replace(
        '<link rel="stylesheet" href="styles.css">',
        '<link rel="stylesheet" href="styles.css">\n  <link rel="stylesheet" href="demo-styles.css">'
      )
      .replace(
        "</body>",
        '  <script src="demo-overrides.js"></script>\n</body>'
      );
    res.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-cache"
    });
    res.end(injected);
  });
}

function serveFile(res, filePath) {
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
      "Cache-Control": "no-cache"
    });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = reqUrl.pathname;

  if (req.method === "GET" && pathname === "/api/orders") {
    if (SUPABASE_URL && SUPABASE_KEY) {
      fetch(`${SUPABASE_URL}/rest/v1/orders?select=*&order=created_at.desc`, { headers: sbHeaders() })
        .then((r) => r.json())
        .then((rows) => {
          const orders = (Array.isArray(rows) ? rows : []).map((row) => ({
            orderId: row.order_id,
            status: row.status,
            items: row.items,
            total: row.total,
            createdAt: row.created_at
          }));
          res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-cache" });
          res.end(JSON.stringify({ ok: true, orders }));
        })
        .catch(() => {
          res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
          res.end(JSON.stringify({ ok: false }));
        });
      return;
    }
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-cache" });
    return res.end(JSON.stringify({ ok: true, orders: readOrders() }));
  }

  if (req.method === "POST" && pathname === "/api/orders") {
    let raw = "";
    req.on("data", (c) => { raw += c; });
    req.on("end", async () => {
      try {
        const body = JSON.parse(raw || "{}");
        const orderId = `KOT-${Math.floor(1000 + Math.random() * 9000)}`;
        const ticket = { orderId, status: "New", ...body, createdAt: new Date().toISOString() };
        if (SUPABASE_URL && SUPABASE_KEY) {
          await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
            method: "POST",
            headers: sbHeaders(),
            body: JSON.stringify({ order_id: orderId, status: "New", items: body.items || [], total: body.total || 0 })
          });
        } else {
          const orders = readOrders();
          orders.unshift(ticket);
          writeOrders(orders);
        }
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ ok: true, ticket }));
      } catch {
        res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ ok: false }));
      }
    });
    return;
  }

  if (req.method === "PATCH" && pathname.startsWith("/api/orders/")) {
    const id = decodeURIComponent(pathname.replace("/api/orders/", ""));
    let raw = "";
    req.on("data", (c) => { raw += c; });
    req.on("end", async () => {
      try {
        const body = JSON.parse(raw || "{}");
        if (SUPABASE_URL && SUPABASE_KEY) {
          await fetch(`${SUPABASE_URL}/rest/v1/orders?order_id=eq.${encodeURIComponent(id)}`, {
            method: "PATCH",
            headers: sbHeaders(),
            body: JSON.stringify({ status: body.status || "Ready" })
          });
        } else {
          const orders = readOrders().map((o) => (o.orderId === id ? { ...o, ...body } : o));
          writeOrders(orders);
        }
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ ok: true }));
      } catch {
        res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ ok: false }));
      }
    });
    return;
  }

  if (PAGE_ROUTES[pathname]) {
    return serveHtmlWithDemoTheme(res, path.join(ROOT, PAGE_ROUTES[pathname]));
  }

  if (pathname.endsWith(".html")) {
    const htmlFile = path.join(ROOT, path.basename(pathname));
    if (fs.existsSync(htmlFile)) {
      return serveHtmlWithDemoTheme(res, htmlFile);
    }
  }

  if (pathname.startsWith("/menu-pages/")) {
    const pageName = path.basename(pathname);
    if (MENU_PAGE_FILES[pageName]) {
      return serveFile(res, path.join(USER_UPLOAD_DIR, MENU_PAGE_FILES[pageName]));
    }
  }

  if (pathname.startsWith("/assets/")) {
    const assetName = path.basename(pathname);
    const localAsset = path.join(ROOT, "assets", assetName);
    if (fs.existsSync(localAsset)) {
      return serveFile(res, localAsset);
    }
    if (ASSET_FALLBACKS[assetName]) {
      return serveFile(res, path.join(ARTIFACT_IMG_DIR, ASSET_FALLBACKS[assetName]));
    }
  }

  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
  const fullPath = path.join(ROOT, safePath);
  if (fullPath.startsWith(ROOT) && fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
    return serveFile(res, fullPath);
  }

  return serveHtmlWithDemoTheme(res, path.join(ROOT, "index.html"));
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`श्री Rameshwaram Cafe DEMO palette server running at http://127.0.0.1:${PORT}`);
});
