"""Daily refresh for Gem Finder.

Pulls the newest TikTok Shop UK lists from the TokMetrics repo, rebuilds products.json,
downloads photos for any new products, and reports what changed so the artifact can be
republished. Safe to run repeatedly; it only adds, never removes your picks.

Usage: python3 -I refresh.py
"""
import json, os, subprocess, base64, glob
from datetime import date

HERE = os.path.dirname(os.path.abspath(__file__))
TOK = '/home/user/ext/tok'
PRODUCTS = os.path.join(HERE, 'products.json')
IMGDIR = os.path.join(HERE, 'img')


def run(cmd, cwd=None):
    return subprocess.run(cmd, cwd=cwd, capture_output=True, text=True)


def before_ids():
    try:
        return {p['id'] for p in json.load(open(PRODUCTS)) if p.get('region') == 'GB'}
    except Exception:
        return set()


def latest_day():
    days = sorted(glob.glob(os.path.join(TOK, 'products', '20*.json')))
    return os.path.basename(days[-1])[:10] if days else None


def main():
    # 1. get the newest lists
    if not os.path.isdir(os.path.join(TOK, '.git')):
        run(['git', 'clone', '--depth', '30', 'https://github.com/Tokmetrics/Tokmetrics_slideshowproducts', TOK])
    run(['git', 'fetch', '--depth', '30', 'origin'], cwd=TOK)
    run(['git', 'reset', '--hard', 'origin/HEAD'], cwd=TOK)
    day = latest_day()

    old = before_ids()

    # 2. rebuild products.json (UK only)
    r = run(['python3', '-I', os.path.join(HERE, 'build_uk.py'), os.path.join(TOK, 'products'), PRODUCTS])
    if r.returncode != 0:
        print('BUILD FAILED\n' + r.stderr); return 1
    rows = json.load(open(PRODUCTS))
    rows = [p for p in rows if p.get('region') == 'GB']
    json.dump(rows, open(PRODUCTS, 'w'), ensure_ascii=False)
    open(PRODUCTS, 'w').write('[\n' + ',\n'.join(json.dumps(x, separators=(',', ':'), ensure_ascii=False) for x in rows) + '\n]\n')

    new = [p for p in rows if p['id'] not in old]

    # 3. download photos for products we don't have yet
    os.makedirs(IMGDIR, exist_ok=True)
    added_imgs = []
    try:
        from PIL import Image
        import io
        imgs = {}
        for f in sorted(glob.glob(os.path.join(TOK, 'products', '20*.json'))):
            for p in json.load(open(f)).get('products', []):
                if p.get('image'):
                    imgs[p['productId']] = p['image']
        for pid, url in imgs.items():
            dst = os.path.join(IMGDIR, f'{pid}.jpg')
            if os.path.exists(dst):
                continue
            tmp = os.path.join(IMGDIR, f'{pid}.webp')
            if run(['curl', '-s', '-m', '20', '-o', tmp, url]).returncode == 0 and os.path.exists(tmp):
                try:
                    im = Image.open(tmp).convert('RGB'); im.thumbnail((360, 360))
                    im.save(dst, quality=82); added_imgs.append(pid)
                except Exception:
                    pass
                finally:
                    os.path.exists(tmp) and os.remove(tmp)
    except ImportError:
        pass

    # 4. point new records at their photo
    changed = False
    for p in rows:
        want = f'img/{p["id"]}.jpg'
        if os.path.exists(os.path.join(HERE, want)) and p.get('img') != want:
            p['img'] = want; changed = True
    if changed:
        open(PRODUCTS, 'w').write('[\n' + ',\n'.join(json.dumps(x, separators=(',', ':'), ensure_ascii=False) for x in rows) + '\n]\n')

    print(f'Refreshed to {day}. {len(rows)} UK products, {len(new)} new, {len(added_imgs)} new photos.')
    if new:
        print('New products:')
        for p in sorted(new, key=lambda p: p['uk']['latestPts'], reverse=True)[:15]:
            u = p['uk']
            tag = ('Rising #' if u['listToday'] == 'rising_now' else 'Best #') + str(31 - u['latestPts']) if u['onToday'] else 'listed'
            print(f"  {tag:>10} | {p['priceText']:>8} | {p['title'][:70]}")
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
