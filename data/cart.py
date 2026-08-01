"""Session-backed cart helpers.

Cart shape in the Flask session:
    session["cart"] = { "<slug>|<size>": {"slug": ..., "size": ..., "qty": n} }
Prices are always read fresh from the catalog at render time, never stored.
"""
from flask import session

from data.store import get_product

FREE_SHIPPING_THRESHOLD = 75.00
SHIPPING_FLAT = 7.00


def _cart():
    return session.setdefault("cart", {})


def _key(slug, size):
    return f"{slug}|{size}"


def cart_count():
    return sum(item.get("qty", 0) for item in _cart().values())


def get_cart():
    """Return a list of line dicts enriched with catalog data."""
    lines = []
    for key, item in _cart().items():
        product = get_product(item.get("slug"))
        if product is None:
            continue
        size = item.get("size") or "One Size"
        lines.append(
            {
                "key": key,
                "slug": product["slug"],
                "name": product["name"],
                "size": size,
                "qty": int(item.get("qty", 1)),
                "price": float(product["price"]),
                "compare_at": product.get("compare_at"),
                "image": product["image"],
            }
        )
    return lines


def add_item(slug, size, qty=1):
    product = get_product(slug)
    if product is None:
        return None
    size = (size or "One Size").strip() or "One Size"
    key = _key(slug, size)
    entry = _cart().setdefault(key, {"slug": slug, "size": size, "qty": 0})
    entry["qty"] += max(1, int(qty))
    session.modified = True
    return entry


def update_item(key, qty):
    cart = _cart()
    if key not in cart:
        return None
    if int(qty) <= 0:
        del cart[key]
    else:
        cart[key]["qty"] = int(qty)
    session.modified = True
    return cart.get(key)


def remove_item(key):
    cart = _cart()
    removed = cart.pop(key, None)
    session.modified = True
    return removed


def clear():
    session.pop("cart", None)
    session.modified = True


def subtotal():
    return round(sum(line["price"] * line["qty"] for line in get_cart()), 2)


def shipping():
    if not get_cart():
        return 0.0
    return 0.0 if subtotal() >= FREE_SHIPPING_THRESHOLD else SHIPPING_FLAT


def total():
    return round(subtotal() + shipping(), 2)
