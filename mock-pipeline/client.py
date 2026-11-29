"""Step 3 — the client: query the mock API, rank gems, export to Gem Finder.

Keeps products with the fewest creators tagged and the most orders, ranks them,
prints a table, and writes a CSV for Gem Finder's "Import data" button. Talks only
to the local mock API; never contacts TikTok.

Run (with api.py running):
    python3 -I client.py
    python3 -I client.py --max-creators 30 --min-ratio 40 --top 15
    python3 -I client.py --category Beauty --out beauty_gems.csv
"""
import argparse, csv, json, urllib.parse, urllib.request


def fetch(base, params):
    url = base.rstrip("/") + "/products?" + urllib.parse.urlencode(params)
    with urllib.request.urlopen(url, timeout=15) as r:
        return json.load(r)["products"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--api", default="http://127.0.0.1:8099")
    ap.add_argument("--max-creators", type=int, default=50)
    ap.add_argument("--min-ratio", type=float, default=20, help="min orders per creator")
    ap.add_argument("--min-orders", type=int, default=0)
    ap.add_argument("--category", default=None)
    ap.add_argument("--top", type=int, default=20)
    ap.add_argument("--out", default="gem_finder_import.csv")
    args = ap.parse_args()

    params = {"max_creators": args.max_creators, "min_ratio": args.min_ratio,
              "min_orders": args.min_orders, "sort": "ratio", "limit": 500}
    if args.category:
        params["category"] = args.category

    try:
        rows = fetch(args.api, params)
    except Exception as e:
        raise SystemExit(f"Could not reach the mock API at {args.api} ({e}).\n"
                         f"Start it first:  python3 -I api.py")

    print(f"\n{len(rows)} gems: ≤{args.max_creators} creators tagged and ≥{args.min_ratio} orders per creator.\n")
    print(f"{'#':>2}  {'creators':>8} {'posts':>6} {'orders':>8} {'per-creator':>11}  {'£':>7}  {'comm':>4}  product")
    print("-" * 96)
    for i, p in enumerate(rows[:args.top], 1):
        print(f"{i:>2}  {p['creators']:>8} {p['videos']:>6} {p['orders']:>8} {p['orders_per_creator']:>11}  "
              f"{p['price']:>7} {(str(p['commission']) + '%') if p['commission'] else '-':>5}  {p['title'][:46]}")

    # Export in the columns Gem Finder's importer recognises.
    with open(args.out, "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["title", "category", "price", "units", "creators", "videos", "commission", "launched", "url"])
        for p in rows:
            w.writerow([p["title"], p["category"], p["price"], p["orders"], p["creators"],
                        p["videos"], p["commission"] or "", p["launched"], p["url"]])
    print(f"\nWrote {len(rows)} products to {args.out}.")
    print("Load it into Gem Finder with the Import data button; it reads creators, orders and posts automatically.")


if __name__ == "__main__":
    main()
