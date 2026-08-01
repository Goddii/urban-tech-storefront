"""Data access layer for the product catalog (simple JSON source)."""
import json
import os

DATA_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(DATA_DIR, "products.json")

CATEGORIES = [
    {"slug": "men", "label": "Men"},
    {"slug": "women", "label": "Women"},
    {"slug": "accessories", "label": "Accessories"},
]

TYPES = ["Hoodies", "Outerwear", "Tees", "Pants", "Shoes", "Hats", "Eyewear", "Bags"]


def _load():
    with open(DATA_FILE, "r", encoding="utf-8") as fh:
        return json.load(fh)["products"]


def all_products():
    return _load()


def get_product(slug):
    for p in _load():
        if p["slug"] == slug:
            return p
    return None


def get_featured(limit=8):
    products = [p for p in _load() if p.get("featured")]
    return products[:limit]


def related(product, limit=4):
    """Same type first, then same category, never the product itself."""
    pool = [p for p in _load() if p["slug"] != product["slug"]]
    same_type = [p for p in pool if p.get("type") == product.get("type")]
    same_cat = [p for p in pool if p.get("category") == product.get("category") and p not in same_type]
    rest = [p for p in pool if p not in same_type and p not in same_cat]
    return (same_type + same_cat + rest)[:limit]


def filter_products(category=None, tag=None, sale=None, q=None, sort="newest"):
    """Filter the catalog; `sort` in {newest, price-asc, price-desc}."""
    products = _load()

    if category:
        products = [p for p in products if p.get("category") == category]
    if tag:
        products = [p for p in products if tag in p.get("tags", [])]
    if sale:
        products = [p for p in products if p.get("compare_at")]

    if q:
        ql = q.strip().lower()
        products = [
            p for p in products
            if ql in p.get("name", "").lower()
            or ql in p.get("type", "").lower()
            or ql in p.get("category", "").lower()
            or ql in p.get("blurb", "").lower()
        ]

    # Ordering. The catalog is authored newest-drop-first, so "newest" keeps
    # file order (featured pieces are listed first in products.json).
    if sort == "price-asc":
        products = sorted(products, key=lambda p: p.get("price", 0))
    elif sort == "price-desc":
        products = sorted(products, key=lambda p: p.get("price", 0), reverse=True)

    return products


def on_sale(product):
    return bool(product.get("compare_at"))


def tag_new(product):
    return "new" in product.get("tags", [])
