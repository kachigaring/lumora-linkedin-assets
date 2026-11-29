"""Merge the TokMetrics daily UK TikTok Shop lists into products.json.

Usage: python3 -I build_uk.py <path-to-Tokmetrics_slideshowproducts/products> <products.json>
UK lists carry rank, list type, price and commission only (no units or creator counts),
so records get rank-based signals that the page scores separately.
"""
import json, glob, os, re, sys
from datetime import date

src, out = sys.argv[1], sys.argv[2]
days = sorted(f for f in glob.glob(os.path.join(src, '20*.json')))
seen = {}
for f in days:
    d = json.load(open(f))
    day = d.get('date') or os.path.basename(f)[:10]
    for p in d.get('products', []):
        r = seen.setdefault(p['productId'], {'days': {}, 'p': p})
        # a product can appear on both lists the same day; keep its best position
        pts = 31 - int(p.get('listRank') or 30)
        prev = r['days'].get(day)
        if not prev or pts > prev[0]:
            r['days'][day] = (pts, p.get('list'))
        r['p'] = p

def num(s):
    m = re.search(r'[\d.]+', str(s or '').replace(',', ''))
    return float(m.group()) if m else None

latest = days[-1] and os.path.basename(days[-1])[:10]
rows = []
for pid, r in seen.items():
    p, ds = r['p'], sorted(r['days'].items())
    hist = [[d, v[0]] for d, v in ds]
    rising = sum(1 for _, v in ds if v[1] == 'rising_now')
    best = sum(1 for _, v in ds if v[1] != 'rising_now')
    rows.append({
        'id': pid, 'region': 'GB', 'currency': 'GBP', 'title': p['product'].strip(),
        'category': '', 'topCategory': '', 'price': num(p.get('priceHint')), 'priceText': p.get('priceHint') or '',
        'units': None, 'gmv': None, 'growth': None, 'creators': None, 'totalCreators': None, 'videos': None, 'lives': None,
        'commission': num(p.get('commission')), 'launched': '', 'totalUnits': None, 'shop': '',
        'url': p.get('productUrl', ''), 'asOf': ds[-1][0], 'hist': hist,
        'img': f'img/{pid}.jpg' if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(out)), 'img', f'{pid}.jpg')) else '',
        'uk': {'daysOn': len(ds), 'rising': rising, 'best': best, 'firstSeen': ds[0][0], 'lastSeen': ds[-1][0],
               'latestPts': ds[-1][1][0], 'onToday': ds[-1][0] == latest, 'listToday': ds[-1][1][1] if ds[-1][0] == latest else None},
    })

picks_path = os.path.join(os.path.dirname(os.path.abspath(out)), 'picks.json')
if os.path.exists(picks_path):
    pk = {p['id']: {'rank': p['rank'], 'why': p['why']} for p in json.load(open(picks_path))['picks']}
    for r in rows:
        if r['id'] in pk: r['pick'] = pk[r['id']]
base = [x for x in json.load(open(out)) if x.get('region') != 'GB']
allrows = base + rows
open(out, 'w').write('[\n' + ',\n'.join(json.dumps(x, separators=(',', ':'), ensure_ascii=False) for x in allrows) + '\n]\n')
print(f'UK products: {len(rows)} from {len(days)} days ({os.path.basename(days[0])[:10]} to {latest}); total {len(allrows)}')
