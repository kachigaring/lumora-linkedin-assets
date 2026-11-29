"""Step 2 — a local API with filters (the ttsfilter-style part).

Serves the simulated catalogue over HTTP on localhost, with query filters for the
things that matter: how many creators tagged a product, how many posts, how many
orders, and the orders-per-creator ratio. This is a MOCK service you run yourself;
it never contacts TikTok.

Run:   python3 -I api.py            # serves http://127.0.0.1:8099
Try:   curl 'http://127.0.0.1:8099/products?max_creators=50&min_ratio=20&sort=ratio'
       curl 'http://127.0.0.1:8099/products?min_orders=1000&max_posts=100'
"""
import json, os, argparse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

HERE = os.path.dirname(os.path.abspath(__file__))
CATALOG = os.path.join(HERE, "catalog.json")


def load():
    return json.load(open(CATALOG))["products"]


def enrich(p):
    c = max(1, p["creators"])
    p = dict(p)
    p["orders_per_creator"] = round(p["orders"] / c, 1)      # the gem signal
    p["orders_per_post"] = round(p["orders"] / max(1, p["videos"]), 1)
    return p


def filter_sort(products, q):
    def g(k, default=None):
        v = q.get(k, [None])[0]
        return default if v is None else v

    out = [enrich(p) for p in products]
    # filters on creator-tagged / post / order numbers
    if g("max_creators"):   out = [p for p in out if p["creators"] <= float(g("max_creators"))]
    if g("min_creators"):   out = [p for p in out if p["creators"] >= float(g("min_creators"))]
    if g("max_posts"):      out = [p for p in out if p["videos"] <= float(g("max_posts"))]
    if g("min_orders"):     out = [p for p in out if p["orders"] >= float(g("min_orders"))]
    if g("min_ratio"):      out = [p for p in out if p["orders_per_creator"] >= float(g("min_ratio"))]
    if g("category"):       out = [p for p in out if p["category"].lower() == g("category").lower()]
    if g("q"):              out = [p for p in out if g("q").lower() in p["title"].lower()]

    key = {
        "ratio": lambda p: -p["orders_per_creator"],
        "creators": lambda p: p["creators"],
        "orders": lambda p: -p["orders"],
        "posts": lambda p: p["videos"],
    }.get(g("sort", "ratio"), lambda p: -p["orders_per_creator"])
    out.sort(key=key)
    limit = int(g("limit", "100"))
    return out[:limit]


class Handler(BaseHTTPRequestHandler):
    def _send(self, obj, code=200):
        body = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        u = urlparse(self.path)
        if u.path == "/health":
            return self._send({"ok": True, "note": "mock TikTok-Shop-style API, simulated data"})
        if u.path == "/products":
            try:
                rows = filter_sort(load(), parse_qs(u.query))
            except (ValueError, FileNotFoundError) as e:
                return self._send({"error": str(e)}, 400)
            return self._send({"count": len(rows), "products": rows})
        if u.path.startswith("/products/"):
            pid = u.path.rsplit("/", 1)[-1]
            hit = next((enrich(p) for p in load() if p["id"] == pid), None)
            return self._send(hit or {"error": "not found"}, 200 if hit else 404)
        self._send({"error": "unknown path", "paths": ["/health", "/products", "/products/{id}"]}, 404)

    def log_message(self, *a):
        pass  # quiet


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8099)
    args = ap.parse_args()
    if not os.path.exists(CATALOG):
        raise SystemExit("No catalog.json — run: python3 -I generate_data.py first")
    print(f"Mock product API on http://127.0.0.1:{args.port}  (Ctrl+C to stop)")
    print("Example: /products?max_creators=50&min_ratio=20&sort=ratio")
    ThreadingHTTPServer(("127.0.0.1", args.port), Handler).serve_forever()


if __name__ == "__main__":
    main()
