"""Step 1 — the data source.

Generates a realistic-looking but entirely SIMULATED TikTok-Shop-style product
catalogue. Nothing here touches TikTok or any real service; the numbers come from
Python's random generator with a fixed seed so runs are reproducible.

This stands in for what a real research tool (ttsfilter, FastMoss, Kalodata) gives
you: for each product, how many creators have tagged it and how many orders it has.

Run:  python3 -I generate_data.py --out catalog.json --count 200
"""
import argparse, json, random, hashlib
from datetime import date, timedelta

# Plausible UK TikTok Shop categories and example product shapes.
CATALOG = {
    "Beauty": ["Vitamin C Serum", "Pink Collagen Gel Mask", "Lip Oil Set", "Hyaluronic Toner",
               "Rosemary Hair Oil", "Under-Eye Patches", "Glow Drops Bundle", "Peptide Night Cream"],
    "Home": ["Foldable Laptop Desk", "LED Dressing Table", "Microwave Pasta Cooker", "Storage Ottoman",
             "Draught Excluder", "Electric Blanket", "Shower Head Filter", "Spice Rack Organiser"],
    "Gadgets": ["Magnetic NFC Music Player", "Heated Gloves", "Mini Projector", "Portable Blender",
                "Bluetooth Sleep Mask", "Electric Whiskey Smoker", "Car Phone Mount", "USB Hand Warmer"],
    "Fashion": ["Fleece Lined Leggings", "Oversized Hoodie", "Chunky Knit Scarf", "Faux Leather Tote",
                "Thermal Socks 5-Pack", "Quilted Jacket", "Wide Leg Joggers"],
    "Fitness": ["Adjustable Gymnastics Bar", "Resistance Band Set", "Walking Pad", "Ab Roller Wheel",
                "Yoga Mat Pro", "Grip Strengthener"],
    "Kids": ["Electric Scooter", "Active Play Console", "Sensory Fidget Set", "Night Light Projector",
             "Reusable Sticker Book"],
}
# Some big brands attract a huge creator army; "" means an unbranded listing (few creators → gem candidates).
BRANDS = ["", "", "", "", "medicube", "ghd", "Shark", "Roborock", "Crocs", "Halara", "", "", "GlowFor", "Amzseat"]
ADJ = ["Pro", "Max", "2026 Edition", "Gift Set", "Limited Edition", "Bundle", "XL", "Mini"]


def pid(seed):
    return "17" + hashlib.sha1(seed.encode()).hexdigest()[:16]


def make_product(rng, days):
    cat = rng.choice(list(CATALOG))
    base = rng.choice(CATALOG[cat])
    brand = rng.choice(BRANDS)
    title = " ".join(x for x in [brand, base, rng.choice(ADJ) if rng.random() < .5 else ""] if x).strip()

    # Branded products tend to have many creators; unbranded ones often very few (the gems).
    if brand:
        creators = rng.randint(80, 1200)
    else:
        creators = rng.choices([rng.randint(1, 15), rng.randint(16, 60), rng.randint(61, 250)],
                               weights=[5, 3, 2])[0]

    # Orders per creator: a few products are genuine gems (high orders, few creators).
    per_creator = rng.choices([rng.randint(30, 120), rng.randint(8, 29), rng.randint(0, 7)],
                              weights=[2, 4, 4])[0]
    total_orders = creators * per_creator + rng.randint(0, 200)

    price = round(rng.choice([9.68, 11.27, 14.99, 19.99, 21.99, 32.56, 39.82, 64.99, 84.5, 134.99]) +
                  rng.randint(-2, 2), 2)
    commission = rng.choice([None, 4, 5, 6, 8, 10, 10, 12, 12, 15])
    launch = date(2026, 11, 1) + timedelta(days=rng.randint(0, 20))

    # A little sales history so the client can see momentum (orders accumulating).
    hist, running = [], max(0, total_orders - rng.randint(0, total_orders // 2 + 1))
    start = days[0]
    for d in days:
        if d < launch.isoformat():
            continue
        running += rng.randint(0, max(1, (total_orders - running) // 3 + 1))
        hist.append([d, running])
    total_orders = hist[-1][1] if hist else total_orders

    return {
        "id": pid(title + str(creators) + str(price)),
        "title": title,
        "category": cat,
        "price": price,
        "commission": commission,
        "creators": creators,            # how many creators have tagged it
        "orders": total_orders,          # total units sold
        "videos": rng.randint(creators, creators * 6 + 5),
        "launched": launch.isoformat(),
        "region": "GB",
        "history": hist,                 # [date, cumulative orders]
        "url": f"https://example.test/mock-shop/product/{pid(title)}",
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="catalog.json")
    ap.add_argument("--count", type=int, default=200)
    ap.add_argument("--seed", type=int, default=42)
    ap.add_argument("--days", type=int, default=10)
    args = ap.parse_args()

    rng = random.Random(args.seed)
    today = date(2026, 11, 29)
    days = [(today - timedelta(days=args.days - 1 - i)).isoformat() for i in range(args.days)]

    seen, products = set(), []
    while len(products) < args.count:
        p = make_product(rng, days)
        if p["id"] in seen:
            continue
        seen.add(p["id"]); products.append(p)

    json.dump({"source": "SIMULATED — mock data, not real TikTok", "generated": today.isoformat(),
               "count": len(products), "products": products}, open(args.out, "w"), indent=1)
    gems = sum(1 for p in products if p["creators"] <= 50 and p["orders"] / max(1, p["creators"]) >= 20)
    print(f"Wrote {len(products)} simulated products to {args.out}. {gems} look like gems with the default rule.")


if __name__ == "__main__":
    main()
