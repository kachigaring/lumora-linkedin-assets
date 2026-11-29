# Mock product-research pipeline

A local, end-to-end practice version of a ttsfilter-style workflow:

```
generate_data.py  →  catalog.json  →  api.py (filters)  →  client.py  →  CSV  →  Gem Finder
   (data source)      (simulated)     (local HTTP API)      (ranks gems)         (Import data)
```

**Everything here is simulated.** The product numbers come from Python's random
generator with a fixed seed. Nothing in this folder contacts TikTok or any real
service, so it is safe to run, change and break while you learn the workflow.

It is built around the two numbers that define a gem: **how many creators have
tagged a product** and **how many orders it has** (plus posts/videos).

## Run it

```bash
cd mock-pipeline

# 1. make the simulated catalogue (200 products, ~50 gems)
python3 -I generate_data.py --out catalog.json --count 200

# 2. start the local API (leave this running)
python3 -I api.py
#    → http://127.0.0.1:8099

# 3. in another terminal, rank the gems and export a CSV
python3 -I client.py --max-creators 50 --min-ratio 20 --top 20
```

Then open Gem Finder, click **Import data**, and load `gem_finder_import.csv`.
The gems appear automatically, ranked by orders per creator.

## The API filters (try these)

```bash
# fewest creators, highest orders-per-creator
curl 'http://127.0.0.1:8099/products?max_creators=50&min_ratio=20&sort=ratio'

# high orders but still few posts (under-promoted winners)
curl 'http://127.0.0.1:8099/products?min_orders=1000&max_posts=100&sort=orders'

# one product's full detail
curl 'http://127.0.0.1:8099/products/<id>'
```

| Query param | Meaning |
|---|---|
| `max_creators` / `min_creators` | creators who have tagged the product |
| `max_posts` | number of creator posts/videos |
| `min_orders` | total units sold |
| `min_ratio` | minimum orders per creator (the gem signal) |
| `category`, `q`, `sort`, `limit` | category, text search, ordering, cap |

## What each file teaches

- **generate_data.py** — modelling a data source: product fields, a sales history,
  and a realistic spread (big brands get many creators; unbranded listings often
  very few, which is where gems hide).
- **api.py** — a clean HTTP API with query filtering and sorting, using only
  Python's standard library (`http.server`). This is the piece that "filters like
  ttsfilter".
- **client.py** — consuming an API, ranking results, and exporting to another
  tool's import format.

## Swapping in real data later

The CSV columns (`title, category, price, units, creators, videos, commission,
launched, url`) are the same ones Gem Finder's importer reads. So when you have a
real export with creator and order counts — from FastMoss, Kalodata, or the
TikTok Shop affiliate centre — it loads the same way, and this whole pipeline was
good practice for handling it.
